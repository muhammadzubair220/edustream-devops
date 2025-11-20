# EduStream DevOps - Testing Plan

## Prerequisites Check

Before starting, ensure you have:
- ✅ Docker Desktop installed and **RUNNING**
- ✅ Node.js 18+ installed
- ✅ PHP 8.2+ installed
- ✅ Composer installed
- ✅ Git installed

## Phase 1: Local Application Testing

### Step 1: Start Docker Desktop
```bash
# Windows: Start Docker Desktop from Start Menu
# Verify Docker is running:
docker ps
```

### Step 2: Build All Services
```bash
cd h:\kubernetes\new-projects-devops
docker-compose build
```

Expected output: All services build successfully without errors

### Step 3: Start All Services
```bash
docker-compose up -d
```

### Step 4: Verify Services Are Running
```bash
docker-compose ps
```

Expected: All services should show "Up" status

### Step 5: Test Backend API
```bash
# Health check
curl http://localhost:8080/health

# Get courses
curl http://localhost:8080/api/courses

# Get region
curl http://localhost:8080/api/region
```

Expected responses:
- Health: `{"status":"healthy","service":"backend"}`
- Courses: JSON array with 3 sample courses
- Region: `{"region":"us-east-1","aws_region":"us-east-1"}`

### Step 6: Test Analytics Service
```bash
# Health check
curl http://localhost:3001/health

# Track event
curl -X POST http://localhost:3001/track \
  -H "Content-Type: application/json" \
  -d "{\"userId\":1,\"courseId\":1,\"eventType\":\"video_start\",\"region\":\"us-east-1\",\"metadata\":{}}"
```

Expected:
- Health: `{"status":"healthy","service":"analytics"}`
- Track: `{"success":true,"message":"Event tracked"}`

### Step 7: Test Frontend
```bash
# Open in browser
start http://localhost:3000
```

Expected: React app loads showing "EduStream - Global Educational Platform"

### Step 8: View Logs
```bash
# All services
docker-compose logs

# Specific service
docker-compose logs backend
docker-compose logs analytics
docker-compose logs video-service
```

### Step 9: Test Database Connections
```bash
# MySQL
docker-compose exec mysql mysql -uroot -prootpassword -e "USE edustream; SELECT * FROM courses;"

# Redis
docker-compose exec redis redis-cli -a redispassword PING

# ClickHouse
docker-compose exec clickhouse clickhouse-client --query "SHOW DATABASES"
```

## Phase 2: Git Repository Setup

### Step 1: Initialize Git
```bash
cd h:\kubernetes\new-projects-devops
git init
```

### Step 2: Add All Files
```bash
git add .
```

### Step 3: Create Initial Commit
```bash
git commit -m "Initial commit: EduStream DevOps platform with multi-regional architecture

- Frontend: React 18 SPA with TypeScript
- Backend: PHP 8.2 monolithic API with Laravel
- Analytics: Node.js microservice with ClickHouse
- Video Processing: Node.js microservice with FFmpeg
- Infrastructure: Terraform for multi-regional AWS deployment
- Kubernetes: Manifests and Helm charts for EKS
- Monitoring: Prometheus, Grafana, ELK stack configurations
- Security: WAF, encryption, RBAC policies
- CI/CD: GitHub Actions workflows
- Documentation: Architecture diagrams and runbooks"
```

### Step 4: Add Remote Repository
```bash
git remote add origin https://github.com/muhammadzubair220/edustream-devops.git
```

### Step 5: Push to GitHub
```bash
git branch -M main
git push -u origin main
```

## Phase 3: Infrastructure Deployment (After Local Testing)

### Step 1: Configure AWS Credentials
```bash
aws configure
# Enter your AWS Access Key ID
# Enter your AWS Secret Access Key
# Default region: us-east-1
```

### Step 2: Create S3 Bucket for Terraform State
```bash
aws s3 mb s3://edustream-terraform-state --region us-east-1
aws dynamodb create-table \
  --table-name terraform-state-lock \
  --attribute-definitions AttributeName=LockID,AttributeType=S \
  --key-schema AttributeName=LockID,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST \
  --region us-east-1
```

### Step 3: Deploy Regional Infrastructure
```bash
cd infrastructure/regions
terraform init
terraform plan
terraform apply
```

### Step 4: Deploy Global Infrastructure
```bash
cd ../global
terraform init
terraform plan
terraform apply
```

## Phase 4: Kubernetes Deployment

### Step 1: Configure kubectl
```bash
aws eks update-kubeconfig --name edustream-us --region us-east-1
aws eks update-kubeconfig --name edustream-saudi --region me-south-1
```

### Step 2: Deploy Applications
```bash
cd ../../kubernetes
kubectl apply -f base/
kubectl apply -f overlays/production/
```

### Step 3: Verify Deployments
```bash
kubectl get pods -n edustream
kubectl get services -n edustream
kubectl get ingress -n edustream
```

## Phase 5: Monitoring Setup

### Step 1: Deploy Prometheus Stack
```bash
cd ../monitoring/prometheus
helm install prometheus prometheus-community/kube-prometheus-stack -f values.yaml
```

### Step 2: Deploy Grafana Dashboards
```bash
cd ../grafana
kubectl apply -f dashboards/
```

### Step 3: Deploy ELK Stack
```bash
cd ../elasticsearch
kubectl apply -f .
```

## Testing Checklist

### Local Testing
- [ ] Docker Desktop is running
- [ ] All services build successfully
- [ ] All services start without errors
- [ ] Backend API responds to health checks
- [ ] Backend API returns courses data
- [ ] Analytics service tracks events
- [ ] Frontend loads in browser
- [ ] MySQL database is accessible
- [ ] Redis cache is working
- [ ] ClickHouse is accepting queries
- [ ] Video service polls SQS queue

### Git Repository
- [ ] Git repository initialized
- [ ] All files committed
- [ ] Remote repository added
- [ ] Code pushed to GitHub

### Infrastructure (After Local Testing)
- [ ] AWS credentials configured
- [ ] Terraform state bucket created
- [ ] Regional infrastructure deployed
- [ ] Global infrastructure deployed
- [ ] EKS clusters created
- [ ] RDS databases provisioned
- [ ] ElastiCache Redis clusters running

### Kubernetes (After Infrastructure)
- [ ] kubectl configured for both regions
- [ ] Applications deployed to EKS
- [ ] Pods are running
- [ ] Services are accessible
- [ ] Ingress controllers configured

### Monitoring (After Kubernetes)
- [ ] Prometheus collecting metrics
- [ ] Grafana dashboards displaying data
- [ ] ELK stack ingesting logs
- [ ] Alerts configured

## Troubleshooting

### Docker Issues
```bash
# Restart Docker Desktop
# Check Docker status
docker info

# Clean up
docker-compose down -v
docker system prune -a
```

### Build Failures
```bash
# Check logs
docker-compose logs [service-name]

# Rebuild specific service
docker-compose build --no-cache [service-name]
```

### Database Connection Issues
```bash
# Restart databases
docker-compose restart mysql redis clickhouse

# Check database logs
docker-compose logs mysql
```

### Port Conflicts
```bash
# Check what's using ports
netstat -ano | findstr :3000
netstat -ano | findstr :8080
netstat -ano | findstr :3306

# Kill process using port
taskkill /PID [process-id] /F
```

## Next Steps After Successful Testing

1. ✅ Local testing complete
2. 📤 Push code to GitHub
3. 🏗️ Deploy infrastructure with Terraform
4. ☸️ Deploy applications to Kubernetes
5. 📊 Configure monitoring and observability
6. 🔒 Implement security policies
7. 🚀 Set up CI/CD pipelines
8. 📝 Document operational procedures
