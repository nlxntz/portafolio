<?php

use App\Libraries\MailHeader;
use CodeIgniter\Test\CIUnitTestCase;

/**
 * @internal
 */
final class MailHeaderTest extends CIUnitTestCase
{
    public function testKeepsNamesReadable(): void
    {
        $this->assertSame("O'Brien & Núñez", MailHeader::clean(" O'Brien & Núñez "));
    }

    public function testLineBreaksCannotAddHeaders(): void
    {
        $this->assertSame('Hola Bcc: otra@example.com', MailHeader::clean("Hola\r\nBcc: otra@example.com"));
    }
}
