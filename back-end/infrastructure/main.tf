terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.9"
    }
    # Add the archive provider, which is required for data "archive_file"
    archive = {
      source  = "hashicorp/archive"
      version = "~> 2.2"
    }
  }

  backend "s3" {
    bucket = "tfstate-bucket-4833" 
    key    = "tts-app/terraform.tfstate"
    region = "us-east-1"
  }
}

provider "aws" {
  region = var.aws_region
}

# -------------------------
# S3 Bucket for audio files
# -------------------------
resource "aws_s3_bucket" "tts_files" {
  bucket = var.audio_bucket_name

  tags = {
    Name        = "tts-files-bucket"
    Environment = var.environment
  }
}

# -------------------------
# S3 Bucket for frontend hosting
# -------------------------
resource "aws_s3_bucket" "frontend" {
  bucket = "${var.project_name}-frontend-${var.environment}"

  tags = {
    Name        = "frontend-bucket"
    Environment = var.environment
  }
}

resource "aws_s3_bucket_website_configuration" "frontend" {
  bucket = aws_s3_bucket.frontend.id

  index_document {
    suffix = "index.html"
  }

  error_document {
    key = "index.html"
  }

  routing_rule {
    condition {
      http_error_code_returned_equals = "404"
    }
    redirect {
      replace_key_with = "index.html"
    }
  }
}

resource "aws_s3_bucket_public_access_block" "frontend" {
  bucket = aws_s3_bucket.frontend.id

  block_public_acls       = false
  block_public_policy     = false
  ignore_public_acls      = false
  restrict_public_buckets = false
}

resource "aws_s3_bucket_policy" "frontend" {
  bucket = aws_s3_bucket.frontend.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Sid       = "PublicReadGetObject"
        Effect    = "Allow"
        Principal = "*"
        Action    = "s3:GetObject"
        Resource  = "${aws_s3_bucket.frontend.arn}/*"
      },
    ]
  })

  depends_on = [aws_s3_bucket_public_access_block.frontend]
}

resource "aws_s3_bucket_public_access_block" "block" {
  bucket                  = aws_s3_bucket.tts_files.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_lifecycle_configuration" "tts_files_lifecycle" {
  bucket = aws_s3_bucket.tts_files.id

  rule {
    id     = "delete_audio_files"
    status = "Enabled"

    expiration {
      days = 3
    }
  }
}


# -------------------------
# IAM Role for Lambda
# -------------------------
resource "aws_iam_role" "lambda_exec" {
  name = "${var.project_name}-lambda-exec"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Action = "sts:AssumeRole"
      Effect = "Allow"
      Principal = {
        Service = "lambda.amazonaws.com"
      }
    }]
  })
}

resource "aws_iam_role_policy_attachment" "lambda_basic" {
  role       = aws_iam_role.lambda_exec.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole"
}

resource "aws_iam_role_policy_attachment" "lambda_s3" {
  role       = aws_iam_role.lambda_exec.name
  policy_arn = "arn:aws:iam::aws:policy/AmazonS3FullAccess"
}

resource "aws_iam_role_policy_attachment" "lambda_polly" {
  role       = aws_iam_role.lambda_exec.name
  policy_arn = "arn:aws:iam::aws:policy/AmazonPollyFullAccess"
}


# ----------------------------------
# S3 bucket for Lambda function code
# ----------------------------------
resource "aws_s3_bucket" "lambda_code" {
  bucket = "${var.project_name}-lambda-code-bucket" # Change this to a unique bucket name
}

# ----------------------------------
# Zipping the Lambda function code
# ----------------------------------
data "archive_file" "tts_zip" {
  type        = "zip"
  # You should now point this to a directory with ONLY app.py
  source_dir  = "${path.module}/../lambda/function_code" 
  output_path = "${path.module}/../lambda/tts.zip"
}


# Uploading the zip file to S3
resource "aws_s3_object" "lambda_zip_object" {
  bucket = aws_s3_bucket.lambda_code.id
  key    = "tts.zip"
  source = data.archive_file.tts_zip.output_path
  etag   = filemd5(data.archive_file.tts_zip.output_path)
}

# Lambda Function
resource "aws_lambda_function" "tts" {
  function_name = "${var.project_name}-function"
  handler       = "app.lambda_handler"
  runtime       = "python3.12"
  
  # Reference the S3 bucket for the code
  s3_bucket        = aws_s3_bucket.lambda_code.bucket
  s3_key           = aws_s3_object.lambda_zip_object.key

  # Use the hash from the archive file to trigger updates
  source_code_hash = data.archive_file.tts_zip.output_base64sha256

  # Attach the layer with the dependencies
  layers = [aws_lambda_layer_version.newspaper_layer.arn]

  environment {
    variables = {
      AUDIO_BUCKET = aws_s3_bucket.tts_files.bucket
      ALLOWED_ORIGIN = var.allowed_origin
    }
  }

  role = aws_iam_role.lambda_exec.arn
}

# API Gateway v2 (HTTP API)
resource "aws_apigatewayv2_api" "http" {
  name          = "${var.project_name}-api"
  protocol_type = "HTTP"

  cors_configuration {
    allow_origins = [var.allowed_origin]
    allow_methods = ["POST", "OPTIONS"]
    allow_headers = ["Content-Type"]
    max_age       = 3600
  }
}

resource "aws_apigatewayv2_integration" "tts_integration" {
  api_id                 = aws_apigatewayv2_api.http.id
  integration_type       = "AWS_PROXY"
  integration_uri        = aws_lambda_function.tts.invoke_arn
  payload_format_version = "2.0"
}

resource "aws_apigatewayv2_route" "synthesize" {
  api_id    = aws_apigatewayv2_api.http.id
  route_key = "POST /synthesize"
  target    = "integrations/${aws_apigatewayv2_integration.tts_integration.id}"
}

resource "aws_apigatewayv2_stage" "default" {
  api_id      = aws_apigatewayv2_api.http.id
  name        = "$default"
  auto_deploy = true
}

resource "aws_lambda_layer_version" "newspaper_layer" {
  layer_name = "newspaper-layer"

  filename         = "${path.module}/../lambda/newspaper_layer_minimal.zip"
  source_code_hash = filebase64sha256("${path.module}/../lambda/newspaper_layer_minimal.zip")

  compatible_runtimes = ["python3.12"]
}

# Allow API Gateway to invoke Lambda
resource "aws_lambda_permission" "api_gateway" {
  statement_id  = "AllowAPIGatewayInvoke"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.tts.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_apigatewayv2_api.http.execution_arn}/*/*"
}