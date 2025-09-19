# Text-to-Speech App

A serverless web application that converts text to speech using AWS Polly, with URL text extraction capabilities.

## Features

- **Text-to-Speech**: Convert any text to high-quality audio using AWS Polly
- **URL Text Extraction**: Extract and convert text from web pages
- **Multiple Voices**: Support for various AWS Polly voices and languages
- **Audio Download**: Generated audio files with presigned S3 URLs
- **Responsive UI**: Modern React frontend with Tailwind CSS

## Architecture

### Backend (AWS)
- **Lambda Function**: Handles text processing and Polly integration
- **API Gateway**: RESTful API endpoint (`POST /synthesize`)
- **S3 Buckets**: Audio file storage and frontend hosting
- **AWS Polly**: Text-to-speech synthesis
- **IAM Roles**: Secure service permissions

### Frontend
- **React + Vite**: Modern frontend framework
- **Tailwind CSS**: Utility-first styling
- **Context API**: State management
- **Environment Variables**: API configuration

##  Project Structure

```
text-to-speech-/
├── back-end/
│   ├── infrastructure/          # Terraform IaC
│   │   ├── main.tf             # Main infrastructure
│   │   ├── variables.tf        # Input variables
│   │   └── outputs.tf          # Output values
│   └── lambda/
│       └── function_code/
│           └── app.py          # Lambda handler
├── front-end/
│   ├── src/
│   │   ├── components/         # React components
│   │   └── context/           # Context providers
│   ├── .env                   # Development config
│   └── .env.production        # Production config
└── .github/workflows/
    └── deploy.yml             # CI/CD pipeline
```

## Architecture
![Architecture diagram](./diagram/image.png)

## Setup & Deployment

### Prerequisites
- AWS Account with CLI configured
- Terraform installed
- Node.js 18+
- GitHub repository

### Local Development

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd text-to-speech-
   ```

2. **Install frontend dependencies**
   ```bash
   cd front-end
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

### AWS Deployment

1. **Configure AWS credentials**
   ```bash
   aws configure
   ```

2. **Deploy infrastructure**
   ```bash
   cd back-end/infrastructure
   terraform init
   terraform plan
   terraform apply
   ```

3. **Get deployment URLs**
   ```bash
   terraform output
   ```

##  CI/CD Pipeline

Automated deployment via GitHub Actions:

### Triggers
- Push to `main` branch

### Pipeline Steps
1. **Backend Deployment**
   - Terraform infrastructure provisioning
   - Lambda function deployment

2. **Frontend Deployment**
   - React app build
   - S3 static website deployment

### Required Secrets
Add these to GitHub Repository Secrets:
- `AWS_ACCESS_KEY_ID`
- `AWS_SECRET_ACCESS_KEY`

##  Configuration

### Environment Variables

**Development** (`.env`):
```
VITE_API_URL=https://your-api-gateway-url
```

**Production** (`.env.production`):
```
VITE_API_URL=https://your-api-gateway-url
```

## API Endpoints

### POST /synthesize

**Text-to-Speech**:
```json
{
  "text": "Hello world",
  "voiceId": "Joanna",
  "languageCode": "en-US"
}
```

**URL Text Extraction**:
```json
{
  "url": "https://example.com",
  "action": "fetchOnly"
}
```

**List Voices**:
```json
{
  "action": "listVoices",
  "languageCode": "en-US"
}
```

## Security

- **CORS**: Configured for localhost and S3 website
- **IAM Roles**: Least privilege access
- **Presigned URLs**: Temporary S3 access
- **Environment Variables**: Secure configuration

## Usage

1. **Enter text** or **paste a URL**
2. **Select voice** and language (optional)
3. **Click "Generate Audio"**
4. **Download** the generated audio file

##  Technologies

- **Frontend**: React, Vite, Tailwind CSS
- **Backend**: AWS Lambda, Python
- **Infrastructure**: Terraform
- **Services**: AWS Polly, S3, API Gateway
- **CI/CD**: GitHub Actions

## License

MIT License - see LICENSE file for details