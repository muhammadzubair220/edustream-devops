.PHONY: help build test run stop clean push

help:
	@echo "EduStream DevOps - Available Commands:"
	@echo "  make build          - Build all Docker images"
	@echo "  make test           - Run tests for all services"
	@echo "  make run            - Start all services locally"
	@echo "  make stop           - Stop all services"
	@echo "  make clean          - Clean up containers and volumes"
	@echo "  make push           - Push images to registry"
	@echo "  make init-local     - Initialize local environment"

build:
	@echo "Building all Docker images..."
	docker-compose build

test:
	@echo "Running tests..."
	@echo "Testing backend..."
	cd applications/backend-php && composer install && vendor/bin/phpunit
	@echo "Testing frontend..."
	cd applications/frontend && npm install && npm test
	@echo "Testing analytics service..."
	cd applications/analytics-service && npm install && npm test
	@echo "Testing video service..."
	cd applications/video-service && npm install && npm test

run:
	@echo "Starting all services..."
	docker-compose up -d
	@echo "Services started. Access:"
	@echo "  Frontend: http://localhost:3000"
	@echo "  Backend API: http://localhost:8080"
	@echo "  Analytics: http://localhost:3001"

stop:
	@echo "Stopping all services..."
	docker-compose down

clean:
	@echo "Cleaning up..."
	docker-compose down -v
	docker system prune -f

push:
	@echo "Pushing images to registry..."
	docker tag edustream-frontend:latest <your-registry>/edustream-frontend:latest
	docker tag edustream-backend:latest <your-registry>/edustream-backend:latest
	docker tag edustream-analytics:latest <your-registry>/edustream-analytics:latest
	docker tag edustream-video:latest <your-registry>/edustream-video:latest
	docker push <your-registry>/edustream-frontend:latest
	docker push <your-registry>/edustream-backend:latest
	docker push <your-registry>/edustream-analytics:latest
	docker push <your-registry>/edustream-video:latest

init-local:
	@echo "Initializing local environment..."
	mkdir -p scripts
	@echo "Creating LocalStack resources..."
	docker-compose up -d localstack
	sleep 5
	aws --endpoint-url=http://localhost:4566 s3 mb s3://edustream-videos-local
	aws --endpoint-url=http://localhost:4566 sqs create-queue --queue-name video-queue
	@echo "Local environment ready!"

logs:
	docker-compose logs -f

status:
	docker-compose ps
