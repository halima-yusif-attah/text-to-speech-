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
ALLOWED_ORIGIN = "*"  # Allow all origins for simplicity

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

        # Handle missing input
        if not input_text and not input_url:
            return {
                "statusCode": 400,
                "headers": {
                    "Content-Type": "application/json",
                    "Access-Control-Allow-Origin": "*",
                    "Access-Control-Allow-Methods": "OPTIONS,POST,GET"
                },
                "body": json.dumps({"error": "No text or URL provided"})
            }

        # If action is to list available voices
        # if action == "listVoices":
        #     if language_code:
        #         response = polly.describe_voices(LanguageCode=language_code)
        #     else:
        #         response = polly.describe_voices()

        #     voices = response["Voices"]
        #     return {
        #         "statusCode": 200,
        #         "headers": {
        #             "Content-Type": "application/json",
        #             "Access-Control-Allow-Origin": "*",
        #             "Access-Control-Allow-Methods": "OPTIONS,POST,GET"
        #         },
        #         "body": json.dumps({"voices": voices})
        #     }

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
                    "Access-Control-Allow-Origin": "*",
                    "Access-Control-Allow-Methods": "OPTIONS,POST,GET"
                },
                "body": json.dumps({"voices": voices})
            }

        elif action == "fetchOnly":
            fetched_text = fetch_text_from_url(input_url)
            return {
                "statusCode": 200,
                "headers": {
                    "Content-Type": "application/json",
                    "Access-Control-Allow-Origin": "*",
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

        # Generate audio with Polly
        response = polly.synthesize_speech(
            Text=text,
            OutputFormat="mp3",
            VoiceId=voice_id
        )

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
                "Access-Control-Allow-Origin": "*",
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
                "Access-Control-Allow-Origin": "*"
            },
            "body": json.dumps({"error": str(e)})
        }




# def lambda_handler(event, context):
#     try:
#         # Event may come in as stringified JSON from API Gateway
#         if isinstance(event, str):
#             event = json.loads(event)
#         elif "body" in event:
#             event = json.loads(event["body"])

#         text = event.get("text", "Hello from Polly")
#         voice = event.get("voice", "Joanna")

#         # Generate audio
#         response = polly.synthesize_speech(
#             Text=text,
#             OutputFormat="mp3",
#             VoiceId=voice
#         )

#         file_name = f"{uuid.uuid4()}.mp3"
#         file_path = f"/tmp/{file_name}"

#         with open(file_path, "wb") as f:
#             f.write(response["AudioStream"].read())

#         # Upload to S3
#         s3.upload_file(file_path, AUDIO_BUCKET, file_name)

#         # Pre-signed URL
#         url = s3.generate_presigned_url(
#             "get_object",
#             Params={"Bucket": AUDIO_BUCKET, "Key": file_name},
#             ExpiresIn=3600
#         )

#         return {
#             "statusCode": 200,
#             'headers': {
#             "Content-Type": "application/json",
#             'Access-Control-Allow-Headers': 'Content-Type',
#             'Access-Control-Allow-Origin': 'http://localhost:5173/',
#             'Access-Control-Allow-Methods': 'OPTIONS,POST,GET'
#         },
#             "body": json.dumps({
#                 "message": "Audio generated successfully",
#                 "file": file_name,
#                 "url": url
#             })
#         }

#     except Exception as e:
#         return {
#             "statusCode": 500,
#             "headers": { "Content-Type": "application/json" },
#             "body": json.dumps({"error": str(e)})
#         }


        
        # If action is only to fetch and return the text
        # if action == "fetchOnly":
        #     if not input_url:
        #         return {
        #             "statusCode": 400,
        #             "headers": {
        #                 "Content-Type": "application/json"
        #             },
        #             "body": json.dumps({"error": "No URL provided for fetchOnly action"})
        #         }
