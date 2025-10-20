"""
Simple Supabase storage implementation using direct HTTP requests
Avoids dependency conflicts by not using the full Supabase client
"""

import os
import httpx
from typing import List, Optional
from .models import (
    Deal, Contact, BuyingParty, DealBuyerMatch, Activity, Document,
    DealCreate, DealUpdate, NotesUpdate, ContactCreate, BuyingPartyCreate,
    BuyingPartyUpdate, ActivityCreate, ActivityUpdate, DocumentCreate, MatchCreate
)

class SimpleSupabaseStorage:
    """Simple Supabase storage using direct HTTP requests"""
    
    def __init__(self):
        self.url = os.getenv("SUPABASE_URL")
        self.key = os.getenv("SUPABASE_SERVICE_ROLE_KEY")
        
        if not self.url or not self.key:
            raise ValueError("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set")
        
        self.headers = {
            "apikey": self.key,
            "Authorization": f"Bearer {self.key}",
            "Content-Type": "application/json"
        }
        self.client = httpx.AsyncClient()
    
    async def _request(self, method: str, endpoint: str, data=None):
        """Make HTTP request to Supabase"""
        url = f"{self.url}/rest/v1/{endpoint}"
        try:
            response = await self.client.request(method, url, headers=self.headers, json=data)
            response.raise_for_status()
            return response.json()
        except Exception as e:
            print(f"Supabase request failed: {e}")
            raise
    
    # Deals
    async def get_deals(self) -> List[Deal]:
        data = await self._request("GET", "deals")
        deals = []
        for row in data:
            # Convert database field names to our model field names
            deal_data = {
                "id": row.get("id"),
                "companyName": row.get("company_name"),
                "revenue": str(row.get("revenue", "")),
                "sde": str(row.get("sde", "")) if row.get("sde") else None,
                "valuationMin": str(row.get("valuation_min", "")) if row.get("valuation_min") else None,
                "valuationMax": str(row.get("valuation_max", "")) if row.get("valuation_max") else None,
                "sdeMultiple": str(row.get("sde_multiple", "")) if row.get("sde_multiple") else None,
                "revenueMultiple": str(row.get("revenue_multiple", "")) if row.get("revenue_multiple") else None,
                "commission": str(row.get("commission", "")) if row.get("commission") else None,
                "stage": row.get("stage", ""),
                "priority": row.get("priority", "medium"),
                "description": row.get("description"),
                "notes": row.get("notes"),
                "nextStepDays": row.get("next_step_days"),
                "touches": row.get("touches", 0),
                "ageInStage": row.get("age_in_stage", 0),
                "healthScore": row.get("health_score", 85),
                "owner": row.get("owner", ""),
                "createdAt": row.get("created_at")
            }
            deals.append(Deal(**deal_data))
        return deals
    
    async def get_deal(self, deal_id: str) -> Optional[Deal]:
        data = await self._request("GET", f"deals?id=eq.{deal_id}")
        if data:
            row = data[0]
            deal_data = {
                "id": row.get("id"),
                "companyName": row.get("company_name"),
                "revenue": str(row.get("revenue", "")),
                "sde": str(row.get("sde", "")) if row.get("sde") else None,
                "valuationMin": str(row.get("valuation_min", "")) if row.get("valuation_min") else None,
                "valuationMax": str(row.get("valuation_max", "")) if row.get("valuation_max") else None,
                "sdeMultiple": str(row.get("sde_multiple", "")) if row.get("sde_multiple") else None,
                "revenueMultiple": str(row.get("revenue_multiple", "")) if row.get("revenue_multiple") else None,
                "commission": str(row.get("commission", "")) if row.get("commission") else None,
                "stage": row.get("stage", ""),
                "priority": row.get("priority", "medium"),
                "description": row.get("description"),
                "notes": row.get("notes"),
                "nextStepDays": row.get("next_step_days"),
                "touches": row.get("touches", 0),
                "ageInStage": row.get("age_in_stage", 0),
                "healthScore": row.get("health_score", 85),
                "owner": row.get("owner", ""),
                "createdAt": row.get("created_at")
            }
            return Deal(**deal_data)
        return None
    
    async def create_deal(self, deal: DealCreate) -> Deal:
        data = await self._request("POST", "deals", deal.model_dump())
        return Deal(**data[0])
    
    async def update_deal(self, deal_id: str, updates: DealUpdate) -> Optional[Deal]:
        data = await self._request("PATCH", f"deals?id=eq.{deal_id}", updates.model_dump(exclude_unset=True))
        if data:
            return Deal(**data[0])
        return None
    
    async def delete_deal(self, deal_id: str) -> bool:
        try:
            await self._request("DELETE", f"deals?id=eq.{deal_id}")
            return True
        except:
            return False
    
    async def update_deal_notes(self, deal_id: str, notes: str) -> Optional[Deal]:
        data = await self._request("PATCH", f"deals?id=eq.{deal_id}", {"notes": notes})
        if data:
            return Deal(**data[0])
        return None
    
    # Contacts
    async def get_contacts(self) -> List[Contact]:
        data = await self._request("GET", "contacts")
        return [Contact(**row) for row in data]
    
    async def get_contacts_by_entity(self, entity_id: str, entity_type: str) -> List[Contact]:
        data = await self._request("GET", f"contacts?entity_id=eq.{entity_id}&entity_type=eq.{entity_type}")
        return [Contact(**row) for row in data]
    
    async def create_contact(self, contact: ContactCreate) -> Contact:
        data = await self._request("POST", "contacts", contact.model_dump())
        return Contact(**data[0])
    
    async def delete_contact(self, contact_id: str) -> bool:
        try:
            await self._request("DELETE", f"contacts?id=eq.{contact_id}")
            return True
        except:
            return False
    
    # Buying Parties
    async def get_buying_parties(self) -> List[BuyingParty]:
        data = await self._request("GET", "buying_parties")
        return [BuyingParty(**row) for row in data]
    
    async def get_buying_party(self, party_id: str) -> Optional[BuyingParty]:
        data = await self._request("GET", f"buying_parties?id=eq.{party_id}")
        if data:
            return BuyingParty(**data[0])
        return None
    
    async def create_buying_party(self, party: BuyingPartyCreate) -> BuyingParty:
        data = await self._request("POST", "buying_parties", party.model_dump())
        return BuyingParty(**data[0])
    
    async def update_buying_party(self, party_id: str, updates: BuyingPartyUpdate) -> Optional[BuyingParty]:
        data = await self._request("PATCH", f"buying_parties?id=eq.{party_id}", updates.model_dump(exclude_unset=True))
        if data:
            return BuyingParty(**data[0])
        return None
    
    async def delete_buying_party(self, party_id: str) -> bool:
        try:
            await self._request("DELETE", f"buying_parties?id=eq.{party_id}")
            return True
        except:
            return False
    
    # Deal-Buyer Matches
    async def get_deal_buyer_matches(self, deal_id: str) -> List[DealBuyerMatch]:
        data = await self._request("GET", f"deal_buyer_matches?deal_id=eq.{deal_id}")
        return [DealBuyerMatch(**row) for row in data]
    
    async def create_deal_buyer_match(self, match: MatchCreate) -> DealBuyerMatch:
        data = await self._request("POST", "deal_buyer_matches", match.model_dump())
        return DealBuyerMatch(**data[0])
    
    async def delete_deal_buyer_match(self, match_id: str) -> bool:
        try:
            await self._request("DELETE", f"deal_buyer_matches?id=eq.{match_id}")
            return True
        except:
            return False
    
    # Activities
    async def get_activities(self) -> List[Activity]:
        data = await self._request("GET", "activities")
        return [Activity(**row) for row in data]
    
    async def get_activities_by_entity(self, entity_id: str) -> List[Activity]:
        data = await self._request("GET", f"activities?or=(deal_id.eq.{entity_id},buying_party_id.eq.{entity_id})")
        return [Activity(**row) for row in data]
    
    async def create_activity(self, activity: ActivityCreate) -> Activity:
        data = await self._request("POST", "activities", activity.model_dump())
        return Activity(**data[0])
    
    async def update_activity(self, activity_id: str, updates: ActivityUpdate) -> Optional[Activity]:
        data = await self._request("PATCH", f"activities?id=eq.{activity_id}", updates.model_dump(exclude_unset=True))
        if data:
            return Activity(**data[0])
        return None
    
    async def delete_activity(self, activity_id: str) -> bool:
        try:
            await self._request("DELETE", f"activities?id=eq.{activity_id}")
            return True
        except:
            return False
    
    # Documents
    async def get_documents(self) -> List[Document]:
        data = await self._request("GET", "documents")
        return [Document(**row) for row in data]
    
    async def get_documents_by_entity(self, entity_id: str) -> List[Document]:
        data = await self._request("GET", f"documents?or=(deal_id.eq.{entity_id},buying_party_id.eq.{entity_id})")
        return [Document(**row) for row in data]
    
    async def create_document(self, document: DocumentCreate) -> Document:
        data = await self._request("POST", "documents", document.model_dump())
        return Document(**data[0])
    
    async def delete_document(self, document_id: str) -> bool:
        try:
            await self._request("DELETE", f"documents?id=eq.{document_id}")
            return True
        except:
            return False

# Create storage instance
storage = SimpleSupabaseStorage()
