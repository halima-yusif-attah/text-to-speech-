variable "aws_region" {
  description = "AWS region"
  type        = string
  default     = "us-east-1"
}

variable "project_name" {
  description = "Name of the project"
  type        = string
  default     = "text-to-speech-app"
}

variable "environment" {
  description = "Environment (dev, staging, prod)"
  type        = string
  default     = "dev"
}

variable "audio_bucket_name" {
  description = "Name of the S3 bucket for audio files"
  type        = string
  default     = "tts-audio-files-text-to-speech-app-dev"
}

variable "allowed_origin" {
  description = "Allowed CORS origin for the frontend"
  type        = string
  default     = "http://text-to-speech-app-frontend-dev.s3-website-us-east-1.amazonaws.com"
}