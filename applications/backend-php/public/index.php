<?php

require_once __DIR__ . '/../vendor/autoload.php';

use App\Http\Controllers\CourseController;

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

$uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$method = $_SERVER['REQUEST_METHOD'];

$controller = new CourseController();

if ($uri === '/api/courses' && $method === 'GET') {
    echo json_encode($controller->index());
} elseif ($uri === '/api/region' && $method === 'GET') {
    echo json_encode(['region' => 'us-east-1', 'aws_region' => 'us-east-1']);
} elseif (preg_match('/\/api\/courses\/(\d+)/', $uri, $matches) && $method === 'GET') {
    echo json_encode($controller->show($matches[1]));
} elseif ($uri === '/api/courses' && $method === 'POST') {
    echo json_encode($controller->store());
} elseif ($uri === '/health') {
    echo json_encode(['status' => 'healthy', 'service' => 'backend']);
} else {
    http_response_code(404);
    echo json_encode(['error' => 'Not found']);
}
