#!/usr/bin/env python3
"""
Setup script for Bulk Google Index Checker
Run this after installing dependencies to set up the environment
"""

import os
import subprocess
import sys
from pathlib import Path

def run_command(cmd, description):
    """Run a shell command and handle errors"""
    print(f"Running: {description}")
    try:
        result = subprocess.run(cmd, shell=True, check=True, capture_output=True, text=True)
        print(f"✓ {description} completed successfully")
        if result.stdout:
            print(result.stdout)
        return True
    except subprocess.CalledProcessError as e:
        print(f"✗ {description} failed: {e}")
        if e.stdout:
            print("STDOUT:", e.stdout)
        if e.stderr:
            print("STDERR:", e.stderr)
        return False

def create_sample_urls_file():
    """Create a sample URLs file if it doesn't exist"""
    urls_file = Path("urls.txt")
    if not urls_file.exists():
        sample_urls = """# Sample URLs for testing
# Add your URLs here (one per line)
# Comments starting with # are ignored

https://example.com
https://httpbin.org
https://github.com
"""
        urls_file.write_text(sample_urls)
        print("✓ Created sample urls.txt file")
    else:
        print("✓ urls.txt already exists")

def create_directories():
    """Create necessary directories"""
    dirs = ["uploads", "results", "logs"]
    for dir_name in dirs:
        Path(dir_name).mkdir(exist_ok=True)
        print(f"✓ Created directory: {dir_name}")

def main():
    print("🚀 Setting up Bulk Google Index Checker")
    print("=" * 50)
    
    # Create directories
    print("\n1. Creating directories...")
    create_directories()
    
    # Create sample URLs file
    print("\n2. Creating sample files...")
    create_sample_urls_file()
    
    # Install Playwright browsers
    print("\n3. Installing Playwright browsers...")
    playwright_success = run_command(
        "playwright install chromium",
        "Installing Chromium for Playwright"
    )
    
    if not playwright_success:
        print("\n⚠️  Playwright browser installation failed!")
        print("You may need to run 'playwright install chromium' manually")
        print("This is required for the index checker to work properly")
    
    # Check environment variables
    print("\n4. Checking environment configuration...")
    session_secret = os.environ.get("SESSION_SECRET")
    access_password = os.environ.get("ACCESS_PASSWORD")
    
    if not session_secret:
        print("⚠️  SESSION_SECRET environment variable not set")
        print("   Set this in Replit Secrets for production use")
    else:
        print("✓ SESSION_SECRET is configured")
    
    if access_password:
        print("✓ ACCESS_PASSWORD is configured (password protection enabled)")
    else:
        print("ℹ️  ACCESS_PASSWORD not set (no password protection)")
    
    print("\n" + "=" * 50)
    print("🎉 Setup completed!")
    print("\nNext steps:")
    print("1. Add your URLs to urls.txt (one per line)")
    print("2. Run the application: python main.py")
    print("3. Open http://localhost:5000 in your browser")
    print("\nFor Replit deployment:")
    print("1. Set SESSION_SECRET in Secrets")
    print("2. Optionally set ACCESS_PASSWORD for protection")
    print("3. Use the Run button or Deployments")

if __name__ == "__main__":
    main()
