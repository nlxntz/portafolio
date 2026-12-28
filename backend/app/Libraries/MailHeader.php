<?php

namespace App\Libraries;

/**
 * Text for email headers (names, subjects). Headers are plain text, so HTML escaping
 * would show up literally ("O&#039;Brien"); what they need is a single line.
 */
final class MailHeader
{
    public static function clean(string $value): string
    {
        // Line breaks would start a new header.
        $line = preg_replace('/[\x00-\x1F\x7F]+/', ' ', $value) ?? '';

        return trim($line);
    }
}
