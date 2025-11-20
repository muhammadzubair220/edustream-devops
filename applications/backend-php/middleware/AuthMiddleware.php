<?php

class AuthMiddleware
{
    public static function authenticate($request)
    {
        $headers = getallheaders();
        $token = $headers['Authorization'] ?? '';
        
        if (empty($token)) {
            http_response_code(401);
            echo json_encode(['error' => 'Authorization token required']);
            exit;
        }

        if (!str_starts_with($token, 'Bearer ')) {
            http_response_code(401);
            echo json_encode(['error' => 'Invalid token format']);
            exit;
        }

        return true;
    }
}