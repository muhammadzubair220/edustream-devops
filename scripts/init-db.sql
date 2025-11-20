CREATE DATABASE IF NOT EXISTS edustream;
USE edustream;

CREATE TABLE IF NOT EXISTS courses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    video_key VARCHAR(500),
    region VARCHAR(50),
    is_global BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_region (region),
    INDEX idx_is_global (is_global)
);

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255),
    region VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_region (region)
);

INSERT INTO courses (title, description, video_key, region, is_global) VALUES
('Introduction to Cloud Computing', 'Learn the basics of cloud computing', 'sample-videos/intro-cloud.mp4', 'us-east-1', TRUE),
('Advanced Kubernetes', 'Master Kubernetes orchestration', 'sample-videos/k8s-advanced.mp4', 'us-east-1', TRUE),
('AWS Solutions Architecture', 'Design scalable AWS solutions', 'sample-videos/aws-arch.mp4', 'me-south-1', TRUE);
