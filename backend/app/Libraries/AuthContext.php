<?php

namespace App\Libraries;

/**
 * Holds the authenticated admin for the current request.
 *
 * Replaces the dynamic `$request->user` property, which is deprecated in
 * PHP 8.2+ and will be an error in PHP 9.
 */
final class AuthContext
{
    private ?object $user = null;

    public function setUser(?object $user): void
    {
        $this->user = $user;
    }

    public function user(): ?object
    {
        return $this->user;
    }
}
