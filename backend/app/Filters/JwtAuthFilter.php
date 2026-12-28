<?php

namespace App\Filters;

use App\Filters\Concerns\RespondsWithCorsJson;
use CodeIgniter\Filters\FilterInterface;
use CodeIgniter\HTTP\RequestInterface;
use CodeIgniter\HTTP\ResponseInterface;
use Throwable;

class JwtAuthFilter implements FilterInterface
{
    use RespondsWithCorsJson;

    public function before(RequestInterface $request, $arguments = null)
    {
        // Never let a previous request's user survive into this one.
        service('authContext')->setUser(null);

        $rawHeader = $this->readAuthorizationHeader($request);

        if ($rawHeader === '') {
            return $this->unauthorized($request, 'Token de autorización no proporcionado.');
        }

        if (! preg_match('/Bearer\s+(\S+)/i', $rawHeader, $matches)) {
            return $this->unauthorized($request, 'Formato de token inválido. Se espera: Bearer <token>');
        }

        try {
            service('authContext')->setUser(service('jwt')->decode($matches[1]));
        } catch (Throwable $e) {
            // The library message tells an attacker why a forged token failed: keep it in the log only.
            log_message('notice', 'Rejected JWT: {message}', ['message' => $e->getMessage()]);

            return $this->unauthorized($request, 'Token inválido o expirado.');
        }

        return null;
    }

    public function after(RequestInterface $request, ResponseInterface $response, $arguments = null)
    {
        return null;
    }

    private function readAuthorizationHeader(RequestInterface $request): string
    {
        // Apache may strip Authorization from $_SERVER unless it is forwarded explicitly.
        if (function_exists('apache_request_headers')) {
            $headers = apache_request_headers();
            $header  = $headers['Authorization'] ?? $headers['authorization'] ?? '';
            if ($header !== '') {
                return $header;
            }
        }

        return $request->getHeaderLine('Authorization');
    }

    private function unauthorized(RequestInterface $request, string $message): ResponseInterface
    {
        return $this->corsJsonResponse($request, ResponseInterface::HTTP_UNAUTHORIZED, [
            'status'  => 'error',
            'message' => $message,
        ]);
    }
}
