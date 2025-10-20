#!/usr/bin/env python3
"""
Debug script to check environment variables and .env file loading
Run this in Replit to diagnose environment issues
"""

import os
from pathlib import Path
from dotenv import load_dotenv

def main():
    print("🔍 Environment Variable Debug")
    print("=" * 50)
    
    # Check if .env file exists
    env_file = Path(".env")
    if env_file.exists():
        print("✅ .env file found")
        print(f"📁 Location: {env_file.absolute()}")
        
        # Read and display .env content (without sensitive values)
        try:
            with open(env_file, 'r') as f:
                lines = f.readlines()
            print(f"📄 .env file has {len(lines)} lines")
            for i, line in enumerate(lines, 1):
                line = line.strip()
                if line and not line.startswith('#'):
                    key = line.split('=')[0] if '=' in line else line
                    print(f"   Line {i}: {key}=***")
        except Exception as e:
            print(f"❌ Error reading .env: {e}")
    else:
        print("❌ .env file not found")
        print("💡 Create a .env file with your Supabase credentials")
    
    print("\n🔧 Loading environment variables...")
    load_dotenv()
    
    print("\n📋 Environment Variables Status:")
    env_vars = [
        "SUPABASE_URL",
        "SUPABASE_ANON_KEY", 
        "SUPABASE_SERVICE_ROLE_KEY",
        "DATABASE_URL"
    ]
    
    for var in env_vars:
        value = os.getenv(var)
        if value:
            # Show first 20 chars for verification
            display_value = value[:20] + "..." if len(value) > 20 else value
            print(f"✅ {var}: {display_value}")
        else:
            print(f"❌ {var}: Not set")
    
    print("\n🧪 Testing Supabase Connection...")
    try:
        from api.simple_supabase_storage import SimpleSupabaseStorage
        storage = SimpleSupabaseStorage()
        print("✅ Supabase storage initialized successfully")
    except Exception as e:
        print(f"❌ Supabase storage failed: {e}")
    
    print("\n💡 Next Steps:")
    if not env_file.exists():
        print("1. Create a .env file with your Supabase credentials")
    elif not all(os.getenv(var) for var in ["SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY"]):
        print("1. Check your .env file format (no spaces around =)")
        print("2. Verify your Supabase credentials are correct")
    else:
        print("1. Environment looks good! Try running: python main.py")

if __name__ == "__main__":
    main()
