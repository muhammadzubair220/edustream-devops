terraform {
  required_version = ">= 1.5"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
  backend "s3" {
    bucket         = "edustream-terraform-state"
    key            = "regions/terraform.tfstate"
    region         = "us-east-1"
    encrypt        = true
    dynamodb_table = "terraform-state-lock"
  }
}

locals {
  regions = {
    us = {
      name = "us-east-1"
      azs  = ["us-east-1a", "us-east-1b", "us-east-1c"]
    }
    saudi = {
      name = "me-south-1"
      azs  = ["me-south-1a", "me-south-1b", "me-south-1c"]
    }
  }
}

module "us_region" {
  source = "../modules/regional-infrastructure"

  region              = local.regions.us.name
  availability_zones  = local.regions.us.azs
  vpc_cidr            = "10.0.0.0/16"
  environment         = var.environment
  cluster_name        = "edustream-us"
  db_instance_class   = "db.r6g.xlarge"
  redis_node_type     = "cache.r6g.large"
  enable_multi_az     = true
}

module "saudi_region" {
  source = "../modules/regional-infrastructure"

  region              = local.regions.saudi.name
  availability_zones  = local.regions.saudi.azs
  vpc_cidr            = "10.1.0.0/16"
  environment         = var.environment
  cluster_name        = "edustream-saudi"
  db_instance_class   = "db.r6g.xlarge"
  redis_node_type     = "cache.r6g.large"
  enable_multi_az     = true
}

output "us_eks_cluster_endpoint" {
  value = module.us_region.eks_cluster_endpoint
}

output "saudi_eks_cluster_endpoint" {
  value = module.saudi_region.eks_cluster_endpoint
}

output "us_alb_dns" {
  value = module.us_region.alb_dns_name
}

output "saudi_alb_dns" {
  value = module.saudi_region.alb_dns_name
}
