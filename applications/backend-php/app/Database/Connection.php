<?php

namespace App\Database;

class Connection
{
    private static $instance = null;
    private $pdo;

    private function __construct()
    {
        $this->pdo = new \PDO('sqlite:' . __DIR__ . '/../../database.sqlite');
        $this->pdo->setAttribute(\PDO::ATTR_ERRMODE, \PDO::ERRMODE_EXCEPTION);
        $this->initDatabase();
    }

    public static function getInstance()
    {
        if (self::$instance === null) {
            self::$instance = new self();
        }
        return self::$instance;
    }

    public function getPdo()
    {
        return $this->pdo;
    }

    private function initDatabase()
    {
        $sql = "
        CREATE TABLE IF NOT EXISTS courses (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            description TEXT,
            video_key TEXT,
            region TEXT,
            is_global INTEGER DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        INSERT OR IGNORE INTO courses (id, title, description, video_key, region, is_global) VALUES
        (1, 'Introduction to Cloud Computing', 'Learn basics of cloud computing', 'sample-videos/intro-cloud.mp4', 'us-east-1', 1),
        (2, 'Advanced Kubernetes', 'Master Kubernetes orchestration', 'sample-videos/k8s-advanced.mp4', 'us-east-1', 1),
        (3, 'AWS Solutions Architecture', 'Design scalable AWS solutions', 'sample-videos/aws-arch.mp4', 'me-south-1', 1);
        ";
        
        $this->pdo->exec($sql);
    }
}