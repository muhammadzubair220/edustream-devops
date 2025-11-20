<?php

require_once __DIR__ . '/../app/Database/Connection.php';

use App\Database\Connection;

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

$db = Connection::getInstance()->getPdo();

if ($uri === '/api/courses' && $method === 'GET') {
    $stmt = $db->query('SELECT * FROM courses');
    echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
} elseif ($uri === '/api/region' && $method === 'GET') {
    echo json_encode(['region' => 'us-east-1', 'aws_region' => 'us-east-1']);
} elseif (preg_match('/\/api\/courses\/(\d+)/', $uri, $matches) && $method === 'GET') {
    $stmt = $db->prepare('SELECT * FROM courses WHERE id = ?');
    $stmt->execute([$matches[1]]);
    $course = $stmt->fetch(PDO::FETCH_ASSOC);
    if ($course) {
        echo json_encode($course);
    } else {
        http_response_code(404);
        echo json_encode(['error' => 'Course not found']);
    }
} elseif ($uri === '/health') {
    echo json_encode(['status' => 'healthy', 'service' => 'backend', 'database' => 'connected']);
} else {
    http_response_code(404);
    echo json_encode(['error' => 'Not found']);
}