import boto3
import os
import uuid
import json
import urllib.request
import urllib.parse
import re

# AWS Clients
polly = boto3.client("polly")
s3 = boto3.client("s3")

# Environment variable
AUDIO_BUCKET = os.environ["AUDIO_BUCKET"]
ALLOWED_ORIGIN = os.environ.get("ALLOWED_ORIGIN", "*")

# Function to fetch text from a URL
def fetch_text_from_url(url):
    print(f"Fetching URL: {url}")
    try:
        req = urllib.request.Request(
            url,
            headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'}
        )
        
        with urllib.request.urlopen(req, timeout=10) as response:
            html = response.read().decode('utf-8', errors='ignore')
        
        # Basic HTML cleaning
        text = re.sub(r'<script[^>]*>.*?</script>', '', html, flags=re.DOTALL | re.IGNORECASE)
        text = re.sub(r'<style[^>]*>.*?</style>', '', text, flags=re.DOTALL | re.IGNORECASE)
        text = re.sub(r'<[^>]+>', '', text)
        text = re.sub(r'\s+', ' ', text).strip()
        
        final_text = text[:5000] if text else "No content found"
        print(f"Extracted text length: {len(final_text)}")
        return final_text
        
    except urllib.error.URLError as e:
        return f"Error: Failed to fetch URL - {str(e)}"
    except Exception as e:
        print(f"Error: {type(e).__name__}: {str(e)}")
        return f"Error fetching content: {str(e)}"


# Lambda handler function
def lambda_handler(event, context):
    try:
        # Normalize event input
        if isinstance(event, str):
            event = json.loads(event)
        elif "body" in event:
            event = json.loads(event["body"])

        # Extract inputs
        input_text = event.get("text")
        input_url = event.get("url")
        voice_id = event.get("voiceId", "Joanna")
        language_code = event.get("languageCode", "en-US")
        action = event.get("action", "speak")  # Default action is "speak"

        # Check for listVoices action first (doesn't need text/URL)
        if action == "listVoices":
            language_code = event.get("languageCode")
            engine = event.get("engine")
            include_additional = event.get("includeAdditionalLanguageCodes", False)

            describe_args = {}
            if language_code:
                describe_args["LanguageCode"] = language_code
            if engine:
                describe_args["Engine"] = engine
            if include_additional:
                describe_args["IncludeAdditionalLanguageCodes"] = True

            response = polly.describe_voices(**describe_args)
            voices = response["Voices"]
            return {
                "statusCode": 200,
                "headers": {
                    "Content-Type": "application/json",
                    "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
                    "Access-Control-Allow-Methods": "OPTIONS,POST,GET"
                },
                "body": json.dumps({"voices": voices})
            }

        # Handle missing input for other actions
        if not input_text and not input_url:
            return {
                "statusCode": 400,
                "headers": {
                    "Content-Type": "application/json",
                    "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
                    "Access-Control-Allow-Methods": "OPTIONS,POST,GET"
                },
                "body": json.dumps({"error": "No text or URL provided"})
            }

      

        if action == "fetchOnly":
            fetched_text = fetch_text_from_url(input_url)
            return {
                "statusCode": 200,
                "headers": {
                    "Content-Type": "application/json",
                    "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
                    "Access-Control-Allow-Methods": "OPTIONS,POST,GET"
                },
                "body": json.dumps({"text": fetched_text})
            }

        # Fetch text from URL or use provided text
        if input_url:
            text = fetch_text_from_url(input_url)
        elif input_text:
            text = input_text
        else:
            text = "Hello from Polly"

        # Check text length limits
        max_length = 100000 if voice_id in ['neural'] else 3000  # Simplified check
        if len(text) > max_length:
            text = text[:max_length]
            print(f"Text truncated to {max_length} characters")

        # Determine the best engine for this voice
        engine = None  # Let Polly choose by default
        try:
            voice_details = polly.describe_voices(VoiceId=voice_id)
            if voice_details['Voices']:
                supported_engines = voice_details['Voices'][0]['SupportedEngines']
                
                # Choose engine in order of preference: neural > standard > generative
                if 'neural' in supported_engines:
                    engine = 'neural'
                elif 'standard' in supported_engines:
                    engine = 'standard'
                elif 'generative' in supported_engines:
                    engine = 'generative'
                else:
                    engine = supported_engines[0]  # Use first available
                    
                print(f"Using engine: {engine} for voice: {voice_id}")
            else:
                print(f"No voice details found for {voice_id}, letting Polly choose engine")
                
        except Exception as e:
            print(f"Could not get voice details for {voice_id}: {e}, letting Polly choose engine")
            engine = None

        # Generate audio with Polly using appropriate engine
        synthesize_params = {
            "Text": text,
            "OutputFormat": "mp3",
            "VoiceId": voice_id
        }
        
        if engine:
            synthesize_params["Engine"] = engine
            
        response = polly.synthesize_speech(**synthesize_params)

        file_name = f"{uuid.uuid4()}.mp3"
        file_path = f"/tmp/{file_name}"

        # Save audio stream to /tmp
        with open(file_path, "wb") as f:
            f.write(response["AudioStream"].read())

        # Upload audio to S3
        s3.upload_file(file_path, AUDIO_BUCKET, file_name)

        # Generate a pre-signed URL
        url = s3.generate_presigned_url(
            "get_object",
            Params={"Bucket": AUDIO_BUCKET, "Key": file_name},
            ExpiresIn=3600
        )

        # Return the audio link
        return {
            "statusCode": 200,
            "headers": {
                "Content-Type": "application/json",
                "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
                "Access-Control-Allow-Methods": "OPTIONS,POST,GET"
            },
            "body": json.dumps({
                "message": "Audio generated successfully",
                "file": file_name,
                "url": url
            })
        }

    except Exception as e:
        print(f"Lambda error: {type(e).__name__}: {str(e)}")
        import traceback
        print(f"Traceback: {traceback.format_exc()}")
        return {
            "statusCode": 500,
            "headers": {
                "Content-Type": "application/json",
                "Access-Control-Allow-Origin": ALLOWED_ORIGIN
            },
            "body": json.dumps({"error": str(e)})
        }

