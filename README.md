steps in achieving the projects
ci/cd pipelines
monitoring and logging solutions


Terraform
•	Uses your credentials to provision resources.
•	Creates:
o	An S3 bucket for audio files.
o	An IAM role for Lambda.
o	The Lambda function itself.

•	The lambda Iam role  allows the Lambda service to use the role you created, so your function can run with the right permissions.
•	Policies attached to the role define what Lambda is allowed to do:
o	AmazonPollyFullAccess → synthesize speech – for generating the audio
o	AmazonS3FullAccess → upload audio files – for storing and retrieving audio files
o	AWSLambdaBasicExecutionRole → write logs to CloudWatch - for logging/debugging.

•	The api gateways
•	•  API Gateway (http)
Creates a public HTTPS API.
•	•  Integration (tts_integration)
Tells API Gateway: “When this API is hit, forward the request to my Lambda.”
•	•  Route (synthesize)
Defines the specific HTTP method + path (POST /synthesize) that maps to that Lambda integration.
•	•  Stage (default)
Publishes the API at a real URL (e.g. https://abc123.execute-api.us-east-1.amazonaws.com/).
NB: 
•  API Gateway receives the request → finds the matching route (POST /synthesize).
•  API Gateway forwards the request to the Lambda (tts_integration).
•  Lambda runs, calls Polly, saves to S3, and returns a signed URL.
•  API Gateway sends the Lambda’s response back to the client.


