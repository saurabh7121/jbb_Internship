<?php

namespace App\Filters;

use CodeIgniter\Filters\FilterInterface;
use CodeIgniter\HTTP\RequestInterface;
use CodeIgniter\HTTP\ResponseInterface;
use Config\Services;
use Exception;
use Firebase\JWT\JWT;
use Firebase\JWT\Key;
use App\Services\AuthService;

class AuthFilter implements FilterInterface
{
    public function before(RequestInterface $request, $arguments = null)
    {
        // Fetch authorization headers from the request
        $authHeader = $request->getServer('HTTP_AUTHORIZATION');
        
        if (empty($authHeader)) {
            return Services::response()
                ->setJSON(['status' => 'error', 'message' => 'Token required'])
                ->setStatusCode(401);
        }

        try {
            $parts = explode(' ', $authHeader);
            $token = $parts[1] ?? '';
            
            if (empty($token)) {
                throw new Exception('Token is malformed');
            }
            
            $key = env('JWT_SECRET_KEY');
            $decoded = JWT::decode($token, new Key($key, 'HS256'));
            
            // Store details globally inside our thread-safe registry
            AuthService::setUser($decoded);

            // If roles were specified in the route filter declaration (e.g. auth:admin)
            if (!empty($arguments)) {
                $userRole = $decoded->role;
                if (!in_array($userRole, $arguments)) {
                    return Services::response()
                        ->setJSON(['status' => 'error', 'message' => 'Access forbidden'])
                        ->setStatusCode(403);
                }
            }
        } catch (Exception $e) {
            return Services::response()
                ->setJSON(['status' => 'error', 'message' => 'Invalid or expired token'])
                ->setStatusCode(401);
        }
    }

    public function after(RequestInterface $request, ResponseInterface $response, $arguments = null)
    {
        // Post-request execution hook - no modifications needed
    }
}
