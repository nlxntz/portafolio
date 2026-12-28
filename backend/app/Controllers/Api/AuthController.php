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
            'login'    => 'required|string', // email o username
            'password' => 'required|string|min_length[6]',
        ];

        // Credentials only from the body: getVar() would also read them from the query string.
        $input = $this->request->is('json') ? $this->request->getJSON(true) : $this->request->getPost();

        if (!$this->validateData($input ?? [], $rules)) {
            return $this->failValidationErrors($this->validator->getErrors());
        }

        $login = $input['login'];
        $password = $input['password'];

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
