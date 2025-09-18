variable "aws_region" {
  description = "AWS region to deploy resources"
  type        = string
  default     = "us-east-1"
}

variable "audio_bucket_name" {
  description = "S3 bucket name for storing audio files"
  type        = string
  default     = "tts-audio-files-text-to-speech-app-dev"
}

variable "project_name" {
  description = "Project name prefix for resources"
  type        = string
  default     = "text-to-speech-app"
}

variable "environment" {
  description = "Deployment environment (e.g., dev, staging, prod)"
  type        = string
  default     = "dev"
}
