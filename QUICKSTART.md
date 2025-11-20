# EduStream DevOps - Quick Start Guide

## Step 1: Verify Prerequisites

```bash
docker --version
docker-compose --version
node --version
php --version
```

## Step 2: Clone and Setup

```bash
git clone https://github.com/muhammadzubair220/edustream-devops.git
cd edustream-devops
```

## Step 3: Build and Run Locally

```bash
# Build all services
docker-compose build

# Start all services
docker-compose up -d

# Check status
docker-compose ps
```

## Step 4: Test Services

### Test Backend API
```bash
curl http://localhost:8080/health
curl http://localhost:8080/api/courses
```

### Test Analytics Service
```bash
curl http://localhost:3001/health
```

### Test Frontend
Open browser: http://localhost:3000

## Step 5: View Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f analytics
```

## Step 6: Initialize Git and Push

```bash
# Initialize git repository
git init
git add .
git commit -m "Initial commit: EduStream DevOps platform"

# Add remote repository
git remote add origin https://github.com/muhammadzubair220/edustream-devops.git

# Push to GitHub
git branch -M main
git push -u origin main
```

## Step 7: Stop Services

```bash
docker-compose down
```

## Next Steps

1. ✅ Local development and testing complete
2. 📦 Deploy infrastructure with Terraform
3. ☸️ Deploy applications to Kubernetes
4. 📊 Configure monitoring and observability
5. 🔒 Implement security policies

## Troubleshooting

### Ports already in use
```bash
# Stop conflicting services
docker-compose down
netstat -ano | findstr :3000
netstat -ano | findstr :8080
```

### Database connection issues
```bash
# Restart database services
docker-compose restart mysql redis clickhouse
```

### View service logs
```bash
docker-compose logs backend
docker-compose logs mysql
```

## Development Workflow

1. Make code changes in `applications/` directory
2. Rebuild specific service: `docker-compose build [service-name]`
3. Restart service: `docker-compose restart [service-name]`
4. Test changes
5. Commit and push to GitHub

## Useful Commands

```bash
# Rebuild and restart all services
docker-compose up -d --build

# Remove all containers and volumes
docker-compose down -v

# Execute command in running container
docker-compose exec backend sh
docker-compose exec mysql mysql -uroot -prootpassword edustream

# View resource usage
docker stats
```
