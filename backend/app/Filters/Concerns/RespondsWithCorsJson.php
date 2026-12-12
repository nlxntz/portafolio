<?php

namespace App\Filters\Concerns;

use CodeIgniter\HTTP\Cors;
use CodeIgniter\HTTP\RequestInterface;
use CodeIgniter\HTTP\ResponseInterface;

/**
 * When a "before" filter returns a response, CodeIgniter skips the "after"
 * filters, so the CORS filter never decorates it. Without these headers the
 * browser hides the real status (401/429) from the SPA and reports status 0.
 */
trait RespondsWithCorsJson
{
    /**
     * @param array<string, mixed> $body
     */
    private function corsJsonResponse(RequestInterface $request, int $status, array $body): ResponseInterface
    {
        $response = service('response')
            ->setStatusCode($status)
            ->setJSON($body);

        return (new Cors())->addResponseHeaders($request, $response);
    }
}
