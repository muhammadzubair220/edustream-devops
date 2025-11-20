# EduStream DevOps - Local Setup Guide

## Prerequisites

Install the following tools:
- Docker Desktop (with Docker Compose)
- Node.js 18+
- PHP 8.2+
- Composer
- AWS CLI
- Make (optional, for using Makefile commands)

## Step-by-Step Local Setup

### 1. Clone the Repository
```bash
git clone https://github.com/muhammadzubair220/edustream-devops.git
cd edustream-devops
```

### 2. Initialize Local Environment
```bash
# Using Make
make init-local

# Or manually
docker-compose up -d localstack mysql redis clickhouse
aws --endpoint-url=http://localhost:4566 s3 mb s3://edustream-videos-local
aws --endpoint-url=http://localhost:4566 sqs create-queue --queue-name video-queue
```

### 3. Build All Services
```bash
make build
# Or
docker-compose build
```

### 4. Start All Services
```bash
make run
# Or
docker-compose up -d
```

### 5. Verify Services

Check service status:
```bash
make status
# Or
docker-compose ps
```

Access services:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8080/api/courses
- **Analytics API**: http://localhost:3001/health
- **MySQL**: localhost:3306
- **Redis**: localhost:6379
- **ClickHouse**: localhost:8123

### 6. View Logs
```bash
make logs
# Or
docker-compose logs -f [service-name]
```

### 7. Run Tests
```bash
make test
```

## Development Workflow

### Working on Frontend
```bash
cd applications/frontend
npm install
npm start  # Runs on port 3000
```

### Working on Backend
```bash
cd applications/backend-php
composer install
php -S localhost:8080 -t public
```

### Working on Analytics Service
```bash
cd applications/analytics-service
npm install
npm run dev  # Runs on port 3001
```

### Working on Video Service
```bash
cd applications/video-service
npm install
npm run dev
```

## Testing Individual Services

### Test Backend API
```bash
curl http://localhost:8080/api/courses
curl http://localhost:8080/health
```

### Test Analytics API
```bash
curl http://localhost:3001/health
curl -X POST http://localhost:3001/track \
  -H "Content-Type: application/json" \
  -d '{"userId":1,"courseId":1,"eventType":"video_start","region":"us-east-1","metadata":{}}'
```

### Test Video Processing
```bash
# Send message to SQS queue
aws --endpoint-url=http://localhost:4566 sqs send-message \
  --queue-url http://localhost:4566/000000000000/video-queue \
  --message-body '{"video_key":"test.mp4","course_id":1}'
```

## Database Access

### MySQL
```bash
docker-compose exec mysql mysql -uroot -prootpassword edustream
```

### ClickHouse
```bash
docker-compose exec clickhouse clickhouse-client
```

### Redis
```bash
docker-compose exec redis redis-cli -a redispassword
```

## Stopping Services
```bash
make stop
# Or
docker-compose down
```

## Cleaning Up
```bash
make clean  # Removes containers and volumes
```

## Troubleshooting

### Port Already in Use
If ports are already in use, modify `docker-compose.yml` to use different ports.

### Services Not Starting
```bash
docker-compose logs [service-name]
```

### Database Connection Issues
Ensure MySQL and Redis are fully started before backend:
```bash
docker-compose up -d mysql redis
sleep 10
docker-compose up -d backend
```

## Next Steps

After local testing:
1. Push code to GitHub
2. Deploy infrastructure with Terraform
3. Deploy applications to Kubernetes
4. Configure monitoring and observability

## Git Workflow

```bash
# Initialize git
git init
git add .
git commit -m "Initial commit: EduStream DevOps project"

# Add remote
git remote add origin https://github.com/muhammadzubair220/edustream-devops.git

# Push to GitHub
git branch -M main
git push -u origin main
```
