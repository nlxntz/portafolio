<?php

use CodeIgniter\Test\CIUnitTestCase;
use CodeIgniter\Test\DatabaseTestTrait;
use CodeIgniter\Test\FeatureTestTrait;
use CodeIgniter\Test\Mock\MockCache;
use CodeIgniter\Throttle\Throttler;
use Config\Services;

/**
 * @internal
 */
final class ContactApiTest extends CIUnitTestCase
{
    use DatabaseTestTrait;
    use FeatureTestTrait;

    protected $migrate     = true;
    protected $migrateOnce = false;
    protected $refresh     = true;
    protected $namespace   = 'App';

    protected function setUp(): void
    {
        parent::setUp();

        Services::injectMock('throttler', new Throttler(new MockCache()));
    }

    public function testMessageIsStoredWhenSmtpIsNotConfigured(): void
    {
        $result = $this->withBodyFormat('json')->post('api/contact', [
            'name'    => 'Ada Lovelace',
            'email'   => 'ada@example.com',
            'subject' => 'Hola',
            'message' => 'Me gustó tu portafolio.',
        ]);

        $result->assertStatus(201);
        $this->seeInDatabase('messages', ['email' => 'ada@example.com', 'is_read' => 0]);
    }

    public function testHoneypotSubmissionIsAcceptedButNotStored(): void
    {
        $result = $this->withBodyFormat('json')->post('api/contact', [
            'name'    => 'Bot',
            'email'   => 'bot@example.com',
            'message' => 'Compra seguidores baratos',
            'website' => 'https://spam.example',
        ]);

        $result->assertStatus(200);
        $this->dontSeeInDatabase('messages', ['email' => 'bot@example.com']);
    }

    public function testSubjectLongerThanColumnIsRejected(): void
    {
        $result = $this->withBodyFormat('json')->post('api/contact', [
            'name'    => 'Ada Lovelace',
            'email'   => 'ada@example.com',
            'subject' => str_repeat('a', 201),
            'message' => 'Mensaje válido.',
        ]);

        $result->assertStatus(400);
        $this->dontSeeInDatabase('messages', ['email' => 'ada@example.com']);
    }
}
