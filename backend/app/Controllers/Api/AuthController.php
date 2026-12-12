<?php

namespace App\Controllers\Api;

use CodeIgniter\RESTful\ResourceController;
use App\Models\UserModel;

class AuthController extends ResourceController
{
    protected $format = 'json';

    public function login()
    {
        $rules = [
            'login'    => 'required', // email o username
            'password' => 'required|min_length[6]',
        ];

        if (!$this->validate($rules)) {
            return $this->failValidationErrors($this->validator->getErrors());
        }

        $login = $this->request->getVar('login');
        $password = $this->request->getVar('password');

        $userModel = new UserModel();
        $user = $userModel->groupStart()
                          ->where('email', $login)
                          ->orWhere('username', $login)
                          ->groupEnd()
                          ->first();

        if (!$user) {
            return $this->failUnauthorized('Credenciales incorrectas.');
        }

        if (!password_verify($password, $user['password_hash'])) {
            return $this->failUnauthorized('Credenciales incorrectas.');
        }

        $jwt = service('jwt');
        $token = $jwt->issue([
            'uid'      => $user['id'],
            'username' => $user['username'],
            'email'    => $user['email'],
        ]);

        return $this->respond([
            'status'  => 'success',
            'message' => 'Autenticación exitosa',
            'token'   => $token,
            'user'    => [
                'id'       => $user['id'],
                'username' => $user['username'],
                'email'    => $user['email'],
            ],
            'expires_in' => $jwt->ttl(),
        ]);
    }

    public function me()
    {
        $userPayload = service('authContext')->user();
        if (!$userPayload) {
            return $this->failUnauthorized('No autenticado');
        }

        return $this->respond([
            'status' => 'success',
            'user'   => $userPayload,
        ]);
    }
}
