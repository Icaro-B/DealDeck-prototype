#!/usr/bin/env python3
"""
DealDash - Combined FastAPI + Vite entry point for Replit deployment
This starts both the FastAPI backend and Vite frontend development server.
"""

import subprocess
import threading
import time
import os
import signal
import sys
from pathlib import Path

def start_fastapi():
    """Start the FastAPI backend server"""
    print("🚀 Starting FastAPI backend on port 8000...")
    try:
        # Try to kill any existing process on port 8000
        import subprocess
        import time
        
        # Kill any existing uvicorn processes
        try:
            subprocess.run(["pkill", "-f", "uvicorn"], check=False)
            time.sleep(2)
        except:
            pass
        
        # Try to find and kill process on port 8000
        try:
            result = subprocess.run(["lsof", "-ti:8000"], capture_output=True, text=True)
            if result.stdout.strip():
                pids = result.stdout.strip().split('\n')
                for pid in pids:
                    if pid:
                        subprocess.run(["kill", "-9", pid], check=False)
                time.sleep(1)
        except:
            pass
        
        subprocess.run([
            "uvicorn", "api.main:app", 
            "--host", "0.0.0.0", 
            "--port", "8000",
            "--reload"
        ], check=True)
    except subprocess.CalledProcessError as e:
        print(f"❌ FastAPI failed to start: {e}")
        print("💡 Try: pkill -f uvicorn && sleep 2 && python main.py")
    except KeyboardInterrupt:
        print("🛑 FastAPI stopped")

def start_vite():
    """Start the Vite frontend development server"""
    print("🎨 Starting Vite frontend on port 5173...")
    try:
        # Check if npm is available
        import shutil
        npm_path = shutil.which("npm")
        if not npm_path:
            print("❌ npm not found. Trying alternative methods...")
            
            # Try using npx directly
            try:
                subprocess.run([
                    "npx", "vite", "--host", "0.0.0.0", "--port", "5173"
                ], check=True)
            except (subprocess.CalledProcessError, FileNotFoundError):
                print("❌ npx not found either. Please install Node.js and npm")
                print("💡 In Replit, try: npm install")
                return
        else:
            # Use npm normally
            subprocess.run([
                "npm", "run", "dev"
            ], check=True)
    except subprocess.CalledProcessError as e:
        print(f"❌ Vite failed to start: {e}")
    except KeyboardInterrupt:
        print("🛑 Vite stopped")

def signal_handler(sig, frame):
    """Handle Ctrl+C gracefully"""
    print("\n🛑 Shutting down servers...")
    sys.exit(0)

def main():
    """Main entry point"""
    print("🎯 DealDash - Starting development servers...")
    print("📋 Backend API: http://localhost:8000")
    print("📋 Frontend UI: http://localhost:5173 (or next available port)")
    print("📋 API Docs: http://localhost:8000/docs")
    print("Press Ctrl+C to stop both servers\n")
    
    # Debug environment variables
    print("🔍 Checking environment variables...")
    try:
        from dotenv import load_dotenv
        load_dotenv()
        import os
        
        # Check both .env file and environment variables
        supabase_url = os.getenv('SUPABASE_URL')
        supabase_key = os.getenv('SUPABASE_SERVICE_ROLE_KEY')
        
        if supabase_url and supabase_key:
            print("✅ Supabase credentials found")
            print(f"   URL: {supabase_url[:30]}...")
            print(f"   Key: {supabase_key[:20]}...")
        else:
            print("⚠️  Supabase credentials missing - will use in-memory storage")
            print("💡 Make sure your .env file is in the root directory")
            
        # Also check if we're in Replit and suggest using Secrets
        if os.getenv('REPL_ID'):
            print("🔧 Replit detected - consider using Secrets instead of .env file")
            
    except Exception as e:
        print(f"⚠️  Environment check failed: {e}")
    
    # Set up signal handler for graceful shutdown
    signal.signal(signal.SIGINT, signal_handler)
    
    # Start FastAPI in a separate thread
    fastapi_thread = threading.Thread(target=start_fastapi, daemon=True)
    fastapi_thread.start()
    
    # Wait a moment for FastAPI to start
    time.sleep(3)
    
    # Start Vite in the main thread (so we can handle Ctrl+C properly)
    try:
        start_vite()
    except KeyboardInterrupt:
        print("\n🛑 Shutting down...")
        sys.exit(0)

if __name__ == "__main__":
    main()
