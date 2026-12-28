<?php

namespace App\Libraries;

use Firebase\JWT\JWT;
use Firebase\JWT\Key;
use RuntimeException;

/**
 * Issues and verifies the admin JWTs.
 *
 * There is deliberately no fallback secret: a missing or weak key must
 * fail loudly instead of silently signing tokens with a guessable value.
 */
final class JwtService
{
    public const MIN_SECRET_LENGTH = 32;

    private const ALGORITHM = 'HS256';

    public function __construct(
        private readonly string $secret,
        private readonly int $ttlSeconds,
        private readonly string $issuer,
    ) {
        if (strlen($secret) < self::MIN_SECRET_LENGTH) {
            throw new RuntimeException(sprintf(
                'JWT_SECRET_KEY must be set and be at least %d characters long.',
                self::MIN_SECRET_LENGTH,
            ));
        }

        if ($ttlSeconds <= 0) {
            throw new RuntimeException('JWT_TIME_TO_LIVE must be a positive number of seconds.');
        }
    }

    public static function fromEnv(): self
    {
        return new self(
            (string) env('JWT_SECRET_KEY', ''),
            (int) env('JWT_TIME_TO_LIVE', 3600),
            base_url(),
        );
    }

    public function ttl(): int
    {
        return $this->ttlSeconds;
    }

    /**
     * @param array<string, mixed> $claims Custom claims (uid, username, email...).
     */
    public function issue(array $claims): string
    {
        $issuedAt = time();

        $payload = array_merge($claims, [
            'iss' => $this->issuer,
            'aud' => $this->issuer,
            'iat' => $issuedAt,
            'exp' => $issuedAt + $this->ttlSeconds,
        ]);

        return JWT::encode($payload, $this->secret, self::ALGORITHM);
    }

    /**
     * @throws \Throwable When the token is malformed, tampered with or expired.
     */
    public function decode(string $token): object
    {
        return JWT::decode($token, new Key($this->secret, self::ALGORITHM));
    }
}
