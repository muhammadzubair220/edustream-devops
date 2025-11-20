variable "domain_name" {
  description = "Primary domain name for the application"
  type        = string
  default     = "edustream.example.com"
}

variable "us_alb_dns" {
  description = "DNS name of the US region ALB"
  type        = string
}

variable "saudi_alb_dns" {
  description = "DNS name of the Saudi Arabia region ALB"
  type        = string
}

variable "environment" {
  description = "Environment name"
  type        = string
  default     = "production"
}
