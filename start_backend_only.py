#!/usr/bin/env python3
"""
Start only the FastAPI backend for testing
Use this when npm/Node.js is not available
"""

import subprocess
import threading
import time
import signal
import sys

def start_fastapi():
    """Start the FastAPI backend server"""
    print("🚀 Starting FastAPI backend on port 8000...")
    try:
        subprocess.run([
            "uvicorn", "api.main:app", 
            "--host", "0.0.0.0", 
            "--port", "8000",
            "--reload"
        ], check=True)
    except subprocess.CalledProcessError as e:
        print(f"❌ FastAPI failed to start: {e}")
    except KeyboardInterrupt:
        print("🛑 FastAPI stopped")

def signal_handler(sig, frame):
    """Handle Ctrl+C gracefully"""
    print("\n🛑 Shutting down server...")
    sys.exit(0)

def main():
    """Main entry point"""
    print("🎯 DealDash - Backend Only Mode")
    print("📋 Backend API: http://localhost:8000")
    print("📋 API Docs: http://localhost:8000/docs")
    print("📋 Test API: curl http://localhost:8000/api/deals")
    print("Press Ctrl+C to stop the server\n")
    
    # Set up signal handler for graceful shutdown
    signal.signal(signal.SIGINT, signal_handler)
    
    # Start FastAPI
    try:
        start_fastapi()
    except KeyboardInterrupt:
        print("\n🛑 Shutting down...")
        sys.exit(0)

if __name__ == "__main__":
    main()
