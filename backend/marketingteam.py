#!/usr/bin/env python3
"""
Marketing Team - Content Generator
Makes real Gemini API calls, tracks with Nivara, sends to TokenPulse dashboard
"""

import os
import time
from datetime import datetime, timezone
from dotenv import load_dotenv
import google.generativeai as genai
import nivara as nv
import requests
from nanoid import generate as nanoid

# Load environment variables
load_dotenv()

# Configure Gemini (using different models for variety)
genai.configure(api_key=os.getenv('GOOGLE_API_KEY'))

# Configure Nivara
nv.configure(
    api_key=os.getenv('NIVARA_API_KEY'),
    mode='background',
    retries=2,
    timeout=2.0
)

# Configuration
TEAM_NAME = "Marketing Team"
PROJECT = "Content Generator"
USERS = ["john@acme.ai", "sarah@acme.ai", "mike@acme.ai"]
FRONTEND_URL = "http://localhost:5001/api/ingest"

# Model configurations
MODELS = {
    "gemini-2.5-flash": {"input": 0.075, "output": 0.30}
}

def calculate_cost(model_name: str, input_tokens: int, output_tokens: int) -> float:
    """Calculate cost based on token usage and model"""
    pricing = MODELS[model_name]
    input_cost = (input_tokens * pricing["input"]) / 1_000_000
    output_cost = (output_tokens * pricing["output"]) / 1_000_000
    return input_cost + output_cost

def generate_content(user: str, prompt: str, model_name: str = "gemini-2.5-flash"):
    """Generate marketing content using Gemini"""
    print(f"\n[{TEAM_NAME}] {user} generating: {prompt[:50]}...")
    print(f"  Model: {model_name}")

    try:
        # Select model
        model = genai.GenerativeModel(model_name)

        # Make REAL Gemini API call
        response = model.generate_content(prompt)

        # Extract usage data
        usage = response.usage_metadata
        input_tokens = usage.prompt_token_count
        output_tokens = usage.candidates_token_count

        # Calculate cost
        cost = calculate_cost(model_name, input_tokens, output_tokens)

        # Prepare metric data
        metric_data = {
            "metric": "llm.request",
            "input_tokens": input_tokens,
            "output_tokens": output_tokens,
            "user_identifier": user
        }

        # 1. Send to Nivara
        nv_result = nv.emit(**metric_data)
        print(f"  ✓ Nivara: {nv_result.get('status')}")

        # 2. Send to TokenPulse dashboard
        dashboard_data = {
            "id": nanoid(),
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "project": PROJECT,
            "user": user,
            "model": model_name,
            "metric": "llm.request",
            "inputTokens": input_tokens,
            "outputTokens": output_tokens,
            "cost": cost,
            "prompt": prompt,
            "response": response.text
        }

        dashboard_response = requests.post(FRONTEND_URL, json=dashboard_data)
        print(f"  ✓ Dashboard: {dashboard_response.status_code}")
        print(f"  💰 Cost: ${cost:.6f} | Tokens: {input_tokens + output_tokens}")
        print(f"  📝 Generated {len(response.text)} characters")

        return response.text

    except Exception as e:
        print(f"  ✗ Error: {e}")
        return None

def main():
    """Simulate Marketing Team using Content Generator"""
    print(f"🚀 Starting {TEAM_NAME} - {PROJECT}")
    print(f"👥 Team members: {', '.join(USERS)}")
    print("=" * 60)

    # Simulate content generation tasks (all using gemini-2.5-flash)
    tasks = [
        ("Write a catchy headline for our new AI product", "gemini-2.5-flash", "john@acme.ai"),
        ("Create a 100-word blog post about innovation", "gemini-2.5-flash", "sarah@acme.ai"),
        ("Generate 5 social media captions for product launch", "gemini-2.5-flash", "mike@acme.ai"),
    ]

    for i, (prompt, model_name, user) in enumerate(tasks, 1):
        print(f"\n[Request {i}/{len(tasks)}]")
        generate_content(user, prompt, model_name)

        # Wait between requests
        if i < len(tasks):
            print("\n⏱️  Waiting 2 seconds...")
            time.sleep(2)

    # Flush Nivara queue
    print("\n" + "=" * 60)
    print("🔄 Flushing Nivara queue...")
    nv.flush(timeout=5.0)
    print("✅ Marketing Team session complete!")

    # Show stats
    stats = nv.stats()
    print(f"\n📊 Nivara Stats:")
    print(f"  Sent: {stats.get('sent', 0)}")
    print(f"  Failed: {stats.get('failed', 0)}")
    print(f"  Queue depth: {stats.get('queue_depth', 0)}")

if __name__ == "__main__":
    main()
