#!/usr/bin/env python3
"""
Run all team scripts sequentially to populate the TokenPulse dashboard
"""

import subprocess
import sys

def run_team(script_name):
    """Run a team script"""
    print(f"\n{'='*70}")
    print(f"🎯 Running {script_name}")
    print(f"{'='*70}\n")

    try:
        result = subprocess.run(
            [sys.executable, script_name],
            check=True,
            capture_output=False
        )
        print(f"\n✅ {script_name} completed successfully")
        return True
    except subprocess.CalledProcessError as e:
        print(f"\n❌ {script_name} failed with error code {e.returncode}")
        return False

def main():
    print("""
╔════════════════════════════════════════════════════════════════╗
║                      TokenPulse Demo                           ║
║            Running All Teams at Acme AI                        ║
╚════════════════════════════════════════════════════════════════╝
    """)

    print("📌 Make sure the frontend is running at http://localhost:3000")
    input("Press ENTER to start...")

    teams = [
        "productteam.py",
        "marketingteam.py",
        "engineeringteam.py"
    ]

    results = {}
    for team in teams:
        results[team] = run_team(team)

    # Summary
    print(f"\n{'='*70}")
    print("📊 SUMMARY")
    print(f"{'='*70}")
    for team, success in results.items():
        status = "✅ Success" if success else "❌ Failed"
        print(f"  {team:25s} {status}")

    total = len(results)
    successful = sum(results.values())
    print(f"\n  Total: {successful}/{total} teams completed successfully")
    print(f"\n🌐 View dashboard at: http://localhost:3000")
    print("="*70)

if __name__ == "__main__":
    main()
