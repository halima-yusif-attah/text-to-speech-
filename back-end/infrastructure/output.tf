output "api_endpoint" {
  description = "Base URL of the API Gateway"
  value       = aws_apigatewayv2_api.http.api_endpoint
}

output "audio_bucket" {
  description = "S3 bucket name for storing audio files"
  value       = aws_s3_bucket.tts_files.bucket
}

output "lambda_function_name" {
  description = "Name of the deployed Lambda function"
  value       = aws_lambda_function.tts.function_name
}
