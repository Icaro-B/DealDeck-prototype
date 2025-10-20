"""
Supabase storage implementation for DealDash
Replaces the in-memory storage with real database operations
"""

import os
from typing import List, Optional
from supabase import create_client, Client
from .routes import (
    Deal, Contact, BuyingParty, DealBuyerMatch, Activity, Document,
    DealCreate, DealUpdate, NotesUpdate, ContactCreate, BuyingPartyCreate,
    BuyingPartyUpdate, ActivityCreate, ActivityUpdate, DocumentCreate, MatchCreate
)

# Initialize Supabase client
url = os.getenv("SUPABASE_URL")
key = os.getenv("SUPABASE_SERVICE_ROLE_KEY")  # Use service role for backend operations

if not url or not key:
    raise ValueError("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set in environment variables")

supabase: Client = create_client(url, key)

class SupabaseStorage:
    """Supabase-backed storage implementation"""
    
    # Deals
    async def get_deals(self) -> List[Deal]:
        response = supabase.table("deals").select("*").execute()
        return [Deal(**row) for row in response.data]
    
    async def get_deal(self, deal_id: str) -> Optional[Deal]:
        response = supabase.table("deals").select("*").eq("id", deal_id).execute()
        if response.data:
            return Deal(**response.data[0])
        return None
    
    async def create_deal(self, deal: DealCreate) -> Deal:
        response = supabase.table("deals").insert(deal.model_dump()).execute()
        return Deal(**response.data[0])
    
    async def update_deal(self, deal_id: str, updates: DealUpdate) -> Optional[Deal]:
        response = supabase.table("deals").update(updates.model_dump(exclude_unset=True)).eq("id", deal_id).execute()
        if response.data:
            return Deal(**response.data[0])
        return None
    
    async def delete_deal(self, deal_id: str) -> bool:
        response = supabase.table("deals").delete().eq("id", deal_id).execute()
        return len(response.data) > 0
    
    async def update_deal_notes(self, deal_id: str, notes: str) -> Optional[Deal]:
        response = supabase.table("deals").update({"notes": notes}).eq("id", deal_id).execute()
        if response.data:
            return Deal(**response.data[0])
        return None
    
    # Contacts
    async def get_contacts(self) -> List[Contact]:
        response = supabase.table("contacts").select("*").execute()
        return [Contact(**row) for row in response.data]
    
    async def get_contacts_by_entity(self, entity_id: str, entity_type: str) -> List[Contact]:
        response = supabase.table("contacts").select("*").eq("entity_id", entity_id).eq("entity_type", entity_type).execute()
        return [Contact(**row) for row in response.data]
    
    async def create_contact(self, contact: ContactCreate) -> Contact:
        response = supabase.table("contacts").insert(contact.model_dump()).execute()
        return Contact(**response.data[0])
    
    async def delete_contact(self, contact_id: str) -> bool:
        response = supabase.table("contacts").delete().eq("id", contact_id).execute()
        return len(response.data) > 0
    
    # Buying Parties
    async def get_buying_parties(self) -> List[BuyingParty]:
        response = supabase.table("buying_parties").select("*").execute()
        return [BuyingParty(**row) for row in response.data]
    
    async def get_buying_party(self, party_id: str) -> Optional[BuyingParty]:
        response = supabase.table("buying_parties").select("*").eq("id", party_id).execute()
        if response.data:
            return BuyingParty(**response.data[0])
        return None
    
    async def create_buying_party(self, party: BuyingPartyCreate) -> BuyingParty:
        response = supabase.table("buying_parties").insert(party.model_dump()).execute()
        return BuyingParty(**response.data[0])
    
    async def update_buying_party(self, party_id: str, updates: BuyingPartyUpdate) -> Optional[BuyingParty]:
        response = supabase.table("buying_parties").update(updates.model_dump(exclude_unset=True)).eq("id", party_id).execute()
        if response.data:
            return BuyingParty(**response.data[0])
        return None
    
    async def delete_buying_party(self, party_id: str) -> bool:
        response = supabase.table("buying_parties").delete().eq("id", party_id).execute()
        return len(response.data) > 0
    
    # Deal-Buyer Matches
    async def get_deal_buyer_matches(self, deal_id: str) -> List[DealBuyerMatch]:
        response = supabase.table("deal_buyer_matches").select("*").eq("deal_id", deal_id).execute()
        return [DealBuyerMatch(**row) for row in response.data]
    
    async def create_deal_buyer_match(self, match: MatchCreate) -> DealBuyerMatch:
        response = supabase.table("deal_buyer_matches").insert(match.model_dump()).execute()
        return DealBuyerMatch(**response.data[0])
    
    async def delete_deal_buyer_match(self, match_id: str) -> bool:
        response = supabase.table("deal_buyer_matches").delete().eq("id", match_id).execute()
        return len(response.data) > 0
    
    # Activities
    async def get_activities(self) -> List[Activity]:
        response = supabase.table("activities").select("*").execute()
        return [Activity(**row) for row in response.data]
    
    async def get_activities_by_entity(self, entity_id: str) -> List[Activity]:
        response = supabase.table("activities").select("*").or_(f"deal_id.eq.{entity_id},buying_party_id.eq.{entity_id}").execute()
        return [Activity(**row) for row in response.data]
    
    async def create_activity(self, activity: ActivityCreate) -> Activity:
        response = supabase.table("activities").insert(activity.model_dump()).execute()
        return Activity(**response.data[0])
    
    async def update_activity(self, activity_id: str, updates: ActivityUpdate) -> Optional[Activity]:
        response = supabase.table("activities").update(updates.model_dump(exclude_unset=True)).eq("id", activity_id).execute()
        if response.data:
            return Activity(**response.data[0])
        return None
    
    async def delete_activity(self, activity_id: str) -> bool:
        response = supabase.table("activities").delete().eq("id", activity_id).execute()
        return len(response.data) > 0
    
    # Documents
    async def get_documents(self) -> List[Document]:
        response = supabase.table("documents").select("*").execute()
        return [Document(**row) for row in response.data]
    
    async def get_documents_by_entity(self, entity_id: str) -> List[Document]:
        response = supabase.table("documents").select("*").or_(f"deal_id.eq.{entity_id},buying_party_id.eq.{entity_id}").execute()
        return [Document(**row) for row in response.data]
    
    async def create_document(self, document: DocumentCreate) -> Document:
        response = supabase.table("documents").insert(document.model_dump()).execute()
        return Document(**response.data[0])
    
    async def delete_document(self, document_id: str) -> bool:
        response = supabase.table("documents").delete().eq("id", document_id).execute()
        return len(response.data) > 0

# Create storage instance
storage = SupabaseStorage()
