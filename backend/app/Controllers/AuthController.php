<?php

namespace App\Controllers;

use CodeIgniter\RESTful\ResourceController;
use App\Models\UserModel;
use Firebase\JWT\JWT;
use Exception;

class AuthController extends ResourceController
{
    protected $format = 'json';

    /**
     * Handle Customer registration.
     * POST /api/v1/auth/register
     */
    public function register()
    {
        $rules = [
            'email'      => 'required|valid_email|is_unique[users.email]',
            'password'   => 'required|min_length[8]',
            'first_name' => 'required|alpha_space',
            'last_name'  => 'required|alpha_space',
            'phone'      => 'required|numeric|exact_length[10]'
        ];

        if (!$this->validate($rules)) {
            return $this->respond([
                'status'  => 'error',
                'message' => 'Validation failed',
                'errors'  => $this->validator->getErrors()
            ], 422);
        }

        $db = \Config\Database::connect();
        $db->transStart();

        $userModel = new UserModel();
        
        // Insert record into users table
        $userId = $userModel->insert([
            'email'         => $this->request->getVar('email'),
            'password_hash' => password_hash($this->request->getVar('password'), PASSWORD_BCRYPT),
            'user_type'     => 'customer',
            'is_active'     => 1
        ]);

        // Insert record into customers profile table
        $db->table('customers')->insert([
            'user_id'    => $userId,
            'first_name' => $this->request->getVar('first_name'),
            'last_name'  => $this->request->getVar('last_name'),
            'phone'      => $this->request->getVar('phone')
        ]);

        $db->transComplete();

        if ($db->transStatus() === false) {
            return $this->respond([
                'status'  => 'error',
                'message' => 'Transaction failed during user registration'
            ], 500);
        }

        return $this->respondCreated([
            'status'  => 'success',
            'message' => 'Registration completed successfully',
            'data'    => [
                'user_id' => $userId,
                'email'   => $this->request->getVar('email')
            ]
        ]);
    }

    /**
     * Handle user login authentication.
     * POST /api/v1/auth/login
     */
    public function login()
    {
        $rules = [
            'email'    => 'required|valid_email',
            'password' => 'required'
        ];

        if (!$this->validate($rules)) {
            return $this->respond([
                'status'  => 'error',
                'message' => 'Validation failed',
                'errors'  => $this->validator->getErrors()
            ], 422);
        }

        $userModel = new UserModel();
        $user = $userModel->where('email', $this->request->getVar('email'))->first();

        // Check if user exists and password matches the hash
        if (!$user || !password_verify($this->request->getVar('password'), $user['password_hash'])) {
            return $this->respond([
                'status'  => 'error',
                'message' => 'Invalid email or password credentials'
            ], 401);
        }

        if ((int)$user['is_active'] !== 1) {
            return $this->respond([
                'status'  => 'error',
                'message' => 'This account has been deactivated'
            ], 403);
        }

        // Determine user role
        $role = $user['user_type'];

        // Generate JWT Token
        $key = env('JWT_SECRET_KEY');
        $iat = time();
        $exp = $iat + 3600; // Token active for 1 hour

        $payload = [
            'iat'  => $iat,
            'exp'  => $exp,
            'sub'  => (int)$user['id'],
            'role' => $role
        ];

        try {
            $token = JWT::encode($payload, $key, 'HS256');
        } catch (Exception $e) {
            return $this->respond([
                'status'  => 'error',
                'message' => 'Failed to generate access token'
            ], 500);
        }

        return $this->respond([
            'status'  => 'success',
            'message' => 'Login successful',
            'data'    => [
                'access_token' => $token,
                'user' => [
                    'id'    => (int)$user['id'],
                    'email' => $user['email'],
                    'role'  => $role
                ]
            ]
        ]);
    }
}
