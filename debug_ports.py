#!/usr/bin/env python3
"""
Debug script to check and kill processes on ports 8000 and 5173
Run this in Replit if you get port conflicts
"""

import subprocess
import sys

def kill_port(port):
    """Kill any process using the specified port"""
    try:
        # Find processes using the port
        result = subprocess.run(["lsof", "-ti", f":{port}"], capture_output=True, text=True)
        if result.stdout.strip():
            pids = result.stdout.strip().split('\n')
            print(f"Found processes on port {port}: {pids}")
            for pid in pids:
                if pid:
                    print(f"Killing process {pid} on port {port}")
                    subprocess.run(["kill", "-9", pid], check=False)
            return True
        else:
            print(f"No processes found on port {port}")
            return False
    except Exception as e:
        print(f"Error checking port {port}: {e}")
        return False

def main():
    print("🔍 Checking for port conflicts...")
    
    # Check port 8000 (FastAPI)
    print("\n📡 Checking port 8000 (FastAPI)...")
    kill_port(8000)
    
    # Check port 5173 (Vite)
    print("\n🎨 Checking port 5173 (Vite)...")
    kill_port(5173)
    
    # Kill any uvicorn processes
    print("\n⚡ Killing any uvicorn processes...")
    try:
        subprocess.run(["pkill", "-f", "uvicorn"], check=False)
        print("✅ Killed uvicorn processes")
    except:
        print("ℹ️  No uvicorn processes found")
    
    print("\n✅ Port cleanup complete!")
    print("💡 Now try running: python main.py")

if __name__ == "__main__":
    main()
