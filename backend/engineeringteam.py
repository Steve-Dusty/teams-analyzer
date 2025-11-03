#!/usr/bin/env python3
"""
Engineering Team - Code Assistant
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

# Configure Gemini
genai.configure(api_key=os.getenv('GOOGLE_API_KEY'))
model = genai.GenerativeModel('gemini-2.5-flash')

# Configure Nivara
nv.configure(
    api_key=os.getenv('NIVARA_API_KEY'),
    mode='background',
    retries=2,
    timeout=2.0
)

# Configuration
TEAM_NAME = "Engineering Team"
PROJECT = "Code Assistant"
USERS = ["dev@acme.ai", "jane@acme.ai"]
FRONTEND_URL = "http://localhost:5001/api/ingest"

# Model pricing
PRICING = {"input": 0.075, "output": 0.30}  # gemini-1.5-flash

def calculate_cost(input_tokens: int, output_tokens: int) -> float:
    """Calculate cost based on token usage"""
    input_cost = (input_tokens * PRICING["input"]) / 1_000_000
    output_cost = (output_tokens * PRICING["output"]) / 1_000_000
    return input_cost + output_cost

def get_code_help(user: str, code_query: str):
    """Get coding assistance from Gemini"""
    print(f"\n[{TEAM_NAME}] {user} asking: {code_query[:60]}...")

    try:
        # Make REAL Gemini API call with code context
        response = model.generate_content(code_query)

        # Extract usage data
        usage = response.usage_metadata
        input_tokens = usage.prompt_token_count
        output_tokens = usage.candidates_token_count

        # Calculate cost
        cost = calculate_cost(input_tokens, output_tokens)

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
            "model": "gemini-2.5-flash",
            "metric": "llm.request",
            "inputTokens": input_tokens,
            "outputTokens": output_tokens,
            "cost": cost,
            "prompt": code_query,
            "response": response.text
        }

        dashboard_response = requests.post(FRONTEND_URL, json=dashboard_data)
        print(f"  ✓ Dashboard: {dashboard_response.status_code}")
        print(f"  💰 Cost: ${cost:.6f} | Tokens: {input_tokens + output_tokens}")
        print(f"  📝 Response: {len(response.text)} characters")

        return response.text

    except Exception as e:
        print(f"  ✗ Error: {e}")
        return None

def main():
    """Simulate Engineering Team using Code Assistant"""
    print(f"🚀 Starting {TEAM_NAME} - {PROJECT}")
    print(f"👥 Team members: {', '.join(USERS)}")
    print("=" * 60)

    # Simulate code assistance queries (typically longer prompts)
    queries = [
        "Explain how async/await works in Python with an example",
        "Write a Python function to merge two sorted lists",
        "How do I implement a binary search tree in Python? Show me the Node class",
    ]

    for i, query in enumerate(queries, 1):
        user = USERS[i % len(USERS)]
        print(f"\n[Request {i}/{len(queries)}]")
        get_code_help(user, query)

        # Wait between requests
        if i < len(queries):
            print("\n⏱️  Waiting 2 seconds...")
            time.sleep(2)

    # Flush Nivara queue
    print("\n" + "=" * 60)
    print("🔄 Flushing Nivara queue...")
    nv.flush(timeout=5.0)
    print("✅ Engineering Team session complete!")

    # Show stats
    stats = nv.stats()
    print(f"\n📊 Nivara Stats:")
    print(f"  Sent: {stats.get('sent', 0)}")
    print(f"  Failed: {stats.get('failed', 0)}")
    print(f"  Queue depth: {stats.get('queue_depth', 0)}")

if __name__ == "__main__":
    main()
