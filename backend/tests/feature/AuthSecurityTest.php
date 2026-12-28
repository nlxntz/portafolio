<?php

use CodeIgniter\Test\CIUnitTestCase;
use CodeIgniter\Test\Mock\MockCache;
use CodeIgniter\Throttle\Throttler;
use Config\Services;
use CodeIgniter\Test\DatabaseTestTrait;
use CodeIgniter\Test\FeatureTestTrait;

/**
 * @internal
 */
final class AuthSecurityTest extends CIUnitTestCase
{
    use DatabaseTestTrait;
    use FeatureTestTrait;

    private const ALLOWED_ORIGIN = 'http://localhost:4200';
    private const PASSWORD       = 'correct-horse-battery-staple';

    protected $migrate     = true;
    protected $migrateOnce = false;
    protected $refresh     = true;
    protected $namespace   = 'App';

    protected function setUp(): void
    {
        parent::setUp();

        // Throttle buckets live in a cache that outlives a single test: give every
        // test its own empty cache so earlier requests do not spend its tokens.
        Services::injectMock('throttler', new Throttler(new MockCache()));

        $this->db->table('users')->insert([
            'username'      => 'admin',
            'email'         => 'admin@example.com',
            'password_hash' => password_hash(self::PASSWORD, PASSWORD_BCRYPT),
        ]);
    }

    public function testLoginReturnsTokenForValidCredentials(): void
    {
        $result = $this->post('api/auth/login', ['login' => 'admin', 'password' => self::PASSWORD]);

        $result->assertStatus(200);
        $body = json_decode($result->getJSON(), true);
        $this->assertNotEmpty($body['token']);
        $this->assertSame(3600, $body['expires_in']);
    }

    public function testLoginRejectsWrongPassword(): void
    {
        $this->post('api/auth/login', ['login' => 'admin', 'password' => 'wrong-password'])
            ->assertStatus(401);
    }

    public function testLoginAcceptsJson(): void
    {
        $this->withBodyFormat('json')->post('api/auth/login', ['login' => 'admin', 'password' => self::PASSWORD])
            ->assertStatus(200);
    }

    public function testLoginIgnoresCredentialsInTheQueryString(): void
    {
        $this->post('api/auth/login?login=admin&password=' . urlencode(self::PASSWORD))
            ->assertStatus(400);
    }

    public function testLoginIsRateLimitedAfterFiveAttempts(): void
    {
        for ($i = 0; $i < 5; $i++) {
            $this->post('api/auth/login', ['login' => 'admin', 'password' => 'wrong-password'])
                ->assertStatus(401);
        }

        $result = $this->withHeaders(['Origin' => self::ALLOWED_ORIGIN])
            ->post('api/auth/login', ['login' => 'admin', 'password' => self::PASSWORD]);

        $result->assertStatus(429);
        $result->assertHeader('Retry-After');
        // The SPA must be able to read the 429, so CORS headers are required here too.
        $result->assertHeader('Access-Control-Allow-Origin', self::ALLOWED_ORIGIN);
    }

    public function testProtectedRouteRejectsMissingTokenWithCorsHeaders(): void
    {
        $result = $this->withHeaders(['Origin' => self::ALLOWED_ORIGIN])->get('api/admin/dashboard');

        $result->assertStatus(401);
        $result->assertHeader('Access-Control-Allow-Origin', self::ALLOWED_ORIGIN);
    }

    public function testInvalidTokenErrorDoesNotLeakLibraryDetails(): void
    {
        $result = $this->withHeaders(['Authorization' => 'Bearer not.a.valid-token'])
            ->get('api/admin/dashboard');

        $result->assertStatus(401);
        $this->assertSame('Token inválido o expirado.', json_decode($result->getJSON(), true)['message']);
    }

    public function testValidTokenGrantsAccessToProtectedRoute(): void
    {
        $token = service('jwt')->issue(['uid' => 1, 'username' => 'admin', 'email' => 'admin@example.com']);

        $this->withHeaders(['Authorization' => 'Bearer ' . $token])
            ->get('api/admin/dashboard')
            ->assertStatus(200);
    }

    public function testMeReturnsTheAuthenticatedUser(): void
    {
        $token = service('jwt')->issue(['uid' => 1, 'username' => 'admin', 'email' => 'admin@example.com']);

        $result = $this->withHeaders(['Authorization' => 'Bearer ' . $token])->get('api/auth/me');

        $result->assertStatus(200);
        $this->assertSame('admin', json_decode($result->getJSON(), true)['user']['username']);
    }

    public function testPreflightFromAllowedOriginIsAccepted(): void
    {
        $result = $this->withHeaders([
            'Origin'                         => self::ALLOWED_ORIGIN,
            'Access-Control-Request-Method'  => 'POST',
            'Access-Control-Request-Headers' => 'content-type,authorization',
        ])->options('api/auth/login');

        $result->assertStatus(204);
        $result->assertHeader('Access-Control-Allow-Origin', self::ALLOWED_ORIGIN);
    }

    public function testOtherOriginsAreNeverReflected(): void
    {
        $result = $this->withHeaders(['Origin' => 'https://evil.example'])->get('api/projects');

        $result->assertStatus(200);
        // With a single configured origin CodeIgniter always answers with that origin,
        // so browsers block any other site: the requesting origin must never be echoed.
        $result->assertHeader('Access-Control-Allow-Origin', self::ALLOWED_ORIGIN);
    }
}
