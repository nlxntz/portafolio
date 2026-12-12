<?php

use App\Libraries\JwtService;
use CodeIgniter\Test\CIUnitTestCase;
use Firebase\JWT\ExpiredException;
use Firebase\JWT\SignatureInvalidException;

/**
 * @internal
 */
final class JwtServiceTest extends CIUnitTestCase
{
    private const SECRET = 'unit-test-secret-key-that-is-long-enough-012345';

    public function testRejectsMissingSecret(): void
    {
        $this->expectException(RuntimeException::class);

        new JwtService('', 3600, 'http://example.com/');
    }

    public function testRejectsShortSecret(): void
    {
        $this->expectException(RuntimeException::class);

        new JwtService(str_repeat('a', JwtService::MIN_SECRET_LENGTH - 1), 3600, 'http://example.com/');
    }

    public function testRejectsNonPositiveTtl(): void
    {
        $this->expectException(RuntimeException::class);

        new JwtService(self::SECRET, 0, 'http://example.com/');
    }

    public function testIssuedTokenDecodesWithClaims(): void
    {
        $jwt   = new JwtService(self::SECRET, 3600, 'http://example.com/');
        $token = $jwt->issue(['uid' => 7, 'username' => 'admin']);

        $decoded = $jwt->decode($token);

        $this->assertSame(7, $decoded->uid);
        $this->assertSame('admin', $decoded->username);
        $this->assertSame('http://example.com/', $decoded->iss);
        $this->assertSame($decoded->iat + 3600, $decoded->exp);
    }

    public function testTokenSignedWithAnotherSecretIsRejected(): void
    {
        $token = (new JwtService(self::SECRET, 3600, 'http://example.com/'))->issue(['uid' => 1]);
        $other = new JwtService(self::SECRET . '-different', 3600, 'http://example.com/');

        $this->expectException(SignatureInvalidException::class);

        $other->decode($token);
    }

    public function testCustomClaimsCannotOverrideExpiration(): void
    {
        $jwt   = new JwtService(self::SECRET, 3600, 'http://example.com/');
        $token = $jwt->issue(['uid' => 1, 'exp' => time() + 999999]);

        $this->assertLessThanOrEqual(time() + 3600, $jwt->decode($token)->exp);
    }

    public function testExpiredTokenIsRejected(): void
    {
        $jwt = new JwtService(self::SECRET, 1, 'http://example.com/');
        $token = $jwt->issue(['uid' => 1]);

        // firebase/php-jwt compares exp against JWT::$timestamp when it is set.
        \Firebase\JWT\JWT::$timestamp = time() + 120;

        try {
            $this->expectException(ExpiredException::class);
            $jwt->decode($token);
        } finally {
            \Firebase\JWT\JWT::$timestamp = null;
        }
    }
}
