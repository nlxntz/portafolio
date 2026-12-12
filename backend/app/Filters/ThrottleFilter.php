<?php

namespace App\Filters;

use App\Filters\Concerns\RespondsWithCorsJson;
use CodeIgniter\Filters\FilterInterface;
use CodeIgniter\HTTP\RequestInterface;
use CodeIgniter\HTTP\ResponseInterface;
use InvalidArgumentException;

/**
 * Per-IP, per-route rate limiting backed by CodeIgniter's token-bucket Throttler.
 *
 * Usage in routes: ['filter' => 'throttle:5,60'] allows 5 requests per 60 seconds.
 */
class ThrottleFilter implements FilterInterface
{
    use RespondsWithCorsJson;

    public function before(RequestInterface $request, $arguments = null)
    {
        [$capacity, $seconds] = $this->parseArguments($arguments);

        // Preflight requests carry no credentials or payload: do not spend tokens on them.
        if ($request->is('OPTIONS')) {
            return null;
        }

        // md5 keeps the cache key free of reserved characters (':' in IPv6, '/' in paths).
        $key = 'throttle_' . md5($request->getIPAddress() . '|' . $request->getUri()->getPath());

        $throttler = service('throttler');
        if ($throttler->check($key, $capacity, $seconds)) {
            return null;
        }

        $retryAfter = max(1, $throttler->getTokenTime());

        return $this->corsJsonResponse($request, ResponseInterface::HTTP_TOO_MANY_REQUESTS, [
            'status'  => 'error',
            'message' => 'Demasiadas solicitudes. Intenta nuevamente en unos minutos.',
        ])->setHeader('Retry-After', (string) $retryAfter);
    }

    public function after(RequestInterface $request, ResponseInterface $response, $arguments = null)
    {
        return null;
    }

    /**
     * @param list<string>|null $arguments
     *
     * @return array{int, int}
     */
    private function parseArguments(?array $arguments): array
    {
        $capacity = (int) ($arguments[0] ?? 0);
        $seconds  = (int) ($arguments[1] ?? 0);

        if ($capacity <= 0 || $seconds <= 0) {
            throw new InvalidArgumentException('ThrottleFilter expects "throttle:<capacity>,<seconds>" with positive integers.');
        }

        return [$capacity, $seconds];
    }
}
