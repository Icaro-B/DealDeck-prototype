#!/usr/bin/env python3
"""
Test script to check what data Supabase is returning
Run this to debug the API data flow
"""

import asyncio
import os
from dotenv import load_dotenv

async def test_supabase():
    """Test Supabase connection and data retrieval"""
    load_dotenv()
    
    print("🧪 Testing Supabase API...")
    print("=" * 50)
    
    try:
        from api.simple_supabase_storage import SimpleSupabaseStorage
        storage = SimpleSupabaseStorage()
        
        print("✅ Supabase storage initialized")
        
        # Test getting deals
        print("\n📊 Fetching deals from Supabase...")
        deals = await storage.get_deals()
        
        print(f"📈 Found {len(deals)} deals")
        
        if deals:
            print("\n🔍 First deal details:")
            deal = deals[0]
            print(f"  ID: {deal.id}")
            print(f"  Company: {deal.companyName}")
            print(f"  Revenue: {deal.revenue}")
            print(f"  Stage: {deal.stage}")
            print(f"  Priority: {deal.priority}")
            print(f"  Owner: {deal.owner}")
        else:
            print("❌ No deals found in Supabase")
            print("💡 Check if you have data in your Supabase deals table")
        
        # Test API endpoint
        print("\n🌐 Testing API endpoint...")
        import httpx
        async with httpx.AsyncClient() as client:
            response = await client.get("http://localhost:8000/api/deals")
            print(f"Status: {response.status_code}")
            if response.status_code == 200:
                data = response.json()
                print(f"API returned {len(data)} deals")
                if data:
                    print(f"First deal from API: {data[0].get('companyName', 'N/A')}")
            else:
                print(f"API Error: {response.text}")
        
    except Exception as e:
        print(f"❌ Error: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(test_supabase())
