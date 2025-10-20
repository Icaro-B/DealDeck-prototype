import {
  type Deal,
  type InsertDeal,
  type Contact,
  type InsertContact,
  type BuyingParty,
  type InsertBuyingParty,
  type DealBuyerMatch,
  type InsertDealBuyerMatch,
  type Activity,
  type InsertActivity,
  type Document,
  type InsertDocument,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Deals
  getDeals(): Promise<Deal[]>;
  getDeal(id: string): Promise<Deal | undefined>;
  createDeal(deal: InsertDeal): Promise<Deal>;
  updateDeal(id: string, deal: Partial<InsertDeal>): Promise<Deal | undefined>;
  deleteDeal(id: string): Promise<boolean>;

  // Contacts
  getContacts(): Promise<Contact[]>;
  getContactsByEntity(entityId: string, entityType: string): Promise<Contact[]>;
  createContact(contact: InsertContact): Promise<Contact>;
  deleteContact(id: string): Promise<boolean>;

  // Buying Parties
  getBuyingParties(): Promise<BuyingParty[]>;
  getBuyingParty(id: string): Promise<BuyingParty | undefined>;
  createBuyingParty(party: InsertBuyingParty): Promise<BuyingParty>;
  updateBuyingParty(
    id: string,
    party: Partial<InsertBuyingParty>,
  ): Promise<BuyingParty | undefined>;
  deleteBuyingParty(id: string): Promise<boolean>;

  // Deal-Buyer Matches
  getDealBuyerMatches(dealId: string): Promise<DealBuyerMatch[]>;
  createDealBuyerMatch(match: InsertDealBuyerMatch): Promise<DealBuyerMatch>;
  deleteDealBuyerMatch(id: string): Promise<boolean>;

  // Activities
  getActivities(): Promise<Activity[]>;
  getActivitiesByEntity(entityId: string): Promise<Activity[]>;
  createActivity(activity: InsertActivity): Promise<Activity>;
  updateActivity(
    id: string,
    activity: Partial<InsertActivity>,
  ): Promise<Activity | undefined>;
  deleteActivity(id: string): Promise<boolean>;

  // Documents
  getDocuments(): Promise<Document[]>;
  getDocumentsByEntity(entityId: string): Promise<Document[]>;
  createDocument(document: InsertDocument): Promise<Document>;
  deleteDocument(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private deals: Map<string, Deal>;
  private contacts: Map<string, Contact>;
  private buyingParties: Map<string, BuyingParty>;
  private dealBuyerMatches: Map<string, DealBuyerMatch>;
  private activities: Map<string, Activity>;
  private documents: Map<string, Document>;

  constructor() {
    this.deals = new Map();
    this.contacts = new Map();
    this.buyingParties = new Map();
    this.dealBuyerMatches = new Map();
    this.activities = new Map();
    this.documents = new Map();

    this.seedData();
  }

  private seedData() {
    // Seed sample deals
    const sampleDeals: InsertDeal[] = [
      {
        companyName: "TechFlow Industries",
        revenue: "2800000",
        sde: "950000",
        valuationMin: "8500000",
        valuationMax: "12000000",
        sdeMultiple: "10.5",
        revenueMultiple: "3.8",
        commission: "3.5",
        stage: "valuation",
        priority: "high",
        description: "B2B payment processing with AI fraud detection",
        notes: "Strong team, recurring revenue model",
        nextStepDays: 3,
        touches: 12,
        ageInStage: 14,
        healthScore: 55,
        owner: "Jennifer Walsh",
      },
      {
        companyName: "CloudPay Systems",
        revenue: "5400000",
        sde: "1800000",
        valuationMin: "18000000",
        valuationMax: "24000000",
        sdeMultiple: "11.0",
        revenueMultiple: "4.1",
        commission: "3.5",
        stage: "buyer_matching",
        priority: "high",
        description: "Enterprise payment solutions for e-commerce",
        notes: "Multiple buyer interests",
        nextStepDays: 5,
        touches: 8,
        ageInStage: 7,
        healthScore: 92,
        owner: "Michael Chen",
      },
      {
        companyName: "DataVault Corp",
        revenue: "950000",
        sde: "320000",
        valuationMin: "3200000",
        valuationMax: "4500000",
        sdeMultiple: "10.0",
        revenueMultiple: "3.6",
        commission: "3.5",
        stage: "onboarding",
        priority: "medium",
        description: "Enterprise data security and compliance platform",
        notes: "Initial screening complete",
        nextStepDays: 7,
        touches: 5,
        ageInStage: 3,
        healthScore: 78,
        owner: "Sarah Martinez",
      },
      {
        companyName: "EduPlatform Pro",
        revenue: "6200000",
        sde: "2100000",
        valuationMin: "21000000",
        valuationMax: "28000000",
        sdeMultiple: "11.5",
        revenueMultiple: "4.2",
        commission: "3.5",
        stage: "due_diligence",
        priority: "high",
        description: "AI-powered learning management for corporate training",
        notes: "Due diligence in progress, strong financials",
        nextStepDays: 2,
        touches: 24,
        ageInStage: 21,
        healthScore: 88,
        owner: "David Park",
      },
      {
        companyName: "LogiTrans Networks",
        revenue: "12500000",
        sde: "4200000",
        valuationMin: "42000000",
        valuationMax: "56000000",
        sdeMultiple: "11.8",
        revenueMultiple: "4.3",
        commission: "3.5",
        stage: "sold",
        priority: "high",
        description: "Real-time visibility platform for logistics operators",
        notes: "Deal closed successfully",
        nextStepDays: 0,
        touches: 45,
        ageInStage: 2,
        healthScore: 100,
        owner: "Emily Rodriguez",
      },
    ];

    sampleDeals.forEach((deal) => {
      const id = randomUUID();
      const dealWithDefaults: Deal = {
        ...deal,
        id,
        sde: deal.sde || null,
        valuationMin: deal.valuationMin || null,
        valuationMax: deal.valuationMax || null,
        sdeMultiple: deal.sdeMultiple || null,
        revenueMultiple: deal.revenueMultiple || null,
        commission: deal.commission || null,
        description: deal.description || null,
        notes: deal.notes || null,
        nextStepDays: deal.nextStepDays || null,
        touches: deal.touches || 0,
        ageInStage: deal.ageInStage || 0,
        healthScore: deal.healthScore || 85,
        createdAt: new Date(),
      };
      this.deals.set(id, dealWithDefaults);

      // Add contacts for each deal
      const contacts = [
        {
          name: "John Mitchell",
          role: "Owner",
          email: "john@company.com",
          phone: "555-0101",
          entityId: id,
          entityType: "deal",
        },
        {
          name: "Sarah Johnson",
          role: "CFO",
          email: "sarah@company.com",
          phone: "555-0102",
          entityId: id,
          entityType: "deal",
        },
        {
          name: "Robert Legal",
          role: "Counsel",
          email: "robert@company.com",
          phone: "555-0103",
          entityId: id,
          entityType: "deal",
        },
      ];
      contacts.forEach((contact) => {
        const contactId = randomUUID();
        this.contacts.set(contactId, { ...contact, id: contactId });
      });

      // Add activities
      const activities = [
        {
          dealId: id,
          type: "task" as const,
          title: "Follow-up on financial questions",
          description:
            "Send email to CFO requesting clarification on Q4 numbers",
          status: "completed",
          assignedTo: "Jennifer Walsh",
        },
        {
          dealId: id,
          type: "meeting" as const,
          title: "Management presentation",
          description:
            "Video call with full leadership team to present company overview",
          status: "completed",
          assignedTo: "Jennifer Walsh",
        },
        {
          dealId: id,
          type: "document" as const,
          title: "Financial statements uploaded",
          description: "Received and processed 3-year financial statements",
          status: "completed",
          assignedTo: "System",
        },
        {
          dealId: id,
          type: "task" as const,
          title: "Prepare buyer list",
          description:
            "Research and compile list of strategic and financial buyers",
          status: "upcoming",
          assignedTo: "Jennifer Walsh",
        },
      ];
      activities.forEach((activity, idx) => {
        const activityId = randomUUID();
        this.activities.set(activityId, {
          ...activity,
          id: activityId,
          buyingPartyId: null,
          dueDate: null,
          completedAt:
            activity.status === "completed"
              ? new Date(Date.now() - (idx + 1) * 24 * 60 * 60 * 1000)
              : null,
          createdAt: new Date(Date.now() - (idx + 2) * 24 * 60 * 60 * 1000),
        });
      });

      // Add documents
      const docs = [
        {
          dealId: id,
          name: "Financial Statements 2023",
          status: "signed" as const,
        },
        {
          dealId: id,
          name: "Management Presentation",
          status: "sent" as const,
        },
        { dealId: id, name: "NDA Template", status: "draft" as const },
      ];
      docs.forEach((doc, idx) => {
        const docId = randomUUID();
        this.documents.set(docId, {
          ...doc,
          id: docId,
          buyingPartyId: null,
          url: null,
          createdAt: new Date(Date.now() - (idx + 1) * 24 * 60 * 60 * 1000),
        });
      });
    });

    // Seed buying parties
    const sampleParties: InsertBuyingParty[] = [
      {
        name: "TechCorp Industries",
        targetAcquisitionMin: 60,
        targetAcquisitionMax: 80,
        budgetMin: "5000000",
        budgetMax: "15000000",
        timeline: "Q2 2024",
        status: "evaluating",
        notes: "Strategic buyer looking for technology acquisitions",
      },
      {
        name: "Growth Capital Partners",
        targetAcquisitionMin: 75,
        targetAcquisitionMax: 100,
        budgetMin: "10000000",
        budgetMax: "50000000",
        timeline: "6-9 months",
        status: "interested",
        notes: "Private equity firm focused on software companies",
      },
      {
        name: "Strategic Ventures",
        targetAcquisitionMin: 51,
        targetAcquisitionMax: 100,
        budgetMin: "7000000",
        budgetMax: "30000000",
        timeline: "Q3 2024",
        status: "negotiating",
        notes: "Looking for complementary businesses in fintech",
      },
    ];

    sampleParties.forEach((party) => {
      const id = randomUUID();
      const partyWithDefaults: BuyingParty = {
        ...party,
        id,
        targetAcquisitionMin: party.targetAcquisitionMin || null,
        targetAcquisitionMax: party.targetAcquisitionMax || null,
        budgetMin: party.budgetMin || null,
        budgetMax: party.budgetMax || null,
        timeline: party.timeline || null,
        notes: party.notes || null,
        createdAt: new Date(),
      };
      this.buyingParties.set(id, partyWithDefaults);

      // Add contacts for each party
      const contacts = [
        {
          name: "Michael Chen",
          role: "M&A Director",
          email: "michael@buyer.com",
          phone: "555-0201",
          entityId: id,
          entityType: "buying_party",
        },
        {
          name: "Lisa Anderson",
          role: "Investment Principal",
          email: "lisa@buyer.com",
          phone: "555-0202",
          entityId: id,
          entityType: "buying_party",
        },
      ];
      contacts.forEach((contact) => {
        const contactId = randomUUID();
        this.contacts.set(contactId, { ...contact, id: contactId });
      });
    });

    // Create some deal-buyer matches
    const firstDeal = Array.from(this.deals.values())[0];
    const parties = Array.from(this.buyingParties.values());
    if (firstDeal && parties.length > 0) {
      parties.forEach((party, index) => {
        const matchId = randomUUID();
        const match: DealBuyerMatch = {
          id: matchId,
          dealId: firstDeal.id,
          buyingPartyId: party.id,
          targetAcquisition: 70 + index * 10,
          budget: (8000000 + index * 2000000).toString(),
          status: index === 0 ? "interested" : "evaluating",
          createdAt: new Date(),
        };
        this.dealBuyerMatches.set(matchId, match);
      });
    }
  }

  // Deals
  async getDeals(): Promise<Deal[]> {
    return Array.from(this.deals.values());
  }

  async getDeal(id: string): Promise<Deal | undefined> {
    return this.deals.get(id);
  }

  async createDeal(insertDeal: InsertDeal): Promise<Deal> {
    const id = randomUUID();
    const deal: Deal = {
      ...insertDeal,
      id,
      sde: insertDeal.sde || null,
      valuationMin: insertDeal.valuationMin || null,
      valuationMax: insertDeal.valuationMax || null,
      sdeMultiple: insertDeal.sdeMultiple || null,
      revenueMultiple: insertDeal.revenueMultiple || null,
      commission: insertDeal.commission || null,
      description: insertDeal.description || null,
      notes: insertDeal.notes || null,
      nextStepDays: insertDeal.nextStepDays || null,
      touches: insertDeal.touches || 0,
      ageInStage: insertDeal.ageInStage || 0,
      healthScore: insertDeal.healthScore || 85,
      createdAt: new Date(),
    };
    this.deals.set(id, deal);
    return deal;
  }

  async updateDeal(
    id: string,
    updates: Partial<InsertDeal>,
  ): Promise<Deal | undefined> {
    const deal = this.deals.get(id);
    if (!deal) return undefined;
    const updated: Deal = {
      ...deal,
      ...updates,
      sde: updates.sde !== undefined ? updates.sde || null : deal.sde,
      valuationMin:
        updates.valuationMin !== undefined
          ? updates.valuationMin || null
          : deal.valuationMin,
      valuationMax:
        updates.valuationMax !== undefined
          ? updates.valuationMax || null
          : deal.valuationMax,
      sdeMultiple:
        updates.sdeMultiple !== undefined
          ? updates.sdeMultiple || null
          : deal.sdeMultiple,
      revenueMultiple:
        updates.revenueMultiple !== undefined
          ? updates.revenueMultiple || null
          : deal.revenueMultiple,
      commission:
        updates.commission !== undefined
          ? updates.commission || null
          : deal.commission,
      description:
        updates.description !== undefined
          ? updates.description || null
          : deal.description,
      notes: updates.notes !== undefined ? updates.notes || null : deal.notes,
      nextStepDays:
        updates.nextStepDays !== undefined
          ? updates.nextStepDays || null
          : deal.nextStepDays,
    };
    this.deals.set(id, updated);
    return updated;
  }

  async deleteDeal(id: string): Promise<boolean> {
    return this.deals.delete(id);
  }

  // Contacts
  async getContacts(): Promise<Contact[]> {
    return Array.from(this.contacts.values());
  }

  async getContactsByEntity(
    entityId: string,
    entityType: string,
  ): Promise<Contact[]> {
    return Array.from(this.contacts.values()).filter(
      (c) => c.entityId === entityId && c.entityType === entityType,
    );
  }

  async createContact(insertContact: InsertContact): Promise<Contact> {
    const id = randomUUID();
    const contact: Contact = {
      ...insertContact,
      id,
      email: insertContact.email || null,
      phone: insertContact.phone || null,
    };
    this.contacts.set(id, contact);
    return contact;
  }

  async deleteContact(id: string): Promise<boolean> {
    return this.contacts.delete(id);
  }

  // Buying Parties
  async getBuyingParties(): Promise<BuyingParty[]> {
    return Array.from(this.buyingParties.values());
  }

  async getBuyingParty(id: string): Promise<BuyingParty | undefined> {
    return this.buyingParties.get(id);
  }

  async createBuyingParty(
    insertParty: InsertBuyingParty,
  ): Promise<BuyingParty> {
    const id = randomUUID();
    const party: BuyingParty = {
      ...insertParty,
      id,
      targetAcquisitionMin: insertParty.targetAcquisitionMin || null,
      targetAcquisitionMax: insertParty.targetAcquisitionMax || null,
      budgetMin: insertParty.budgetMin || null,
      budgetMax: insertParty.budgetMax || null,
      timeline: insertParty.timeline || null,
      notes: insertParty.notes || null,
      createdAt: new Date(),
    };
    this.buyingParties.set(id, party);
    return party;
  }

  async updateBuyingParty(
    id: string,
    updates: Partial<InsertBuyingParty>,
  ): Promise<BuyingParty | undefined> {
    const party = this.buyingParties.get(id);
    if (!party) return undefined;
    const updated: BuyingParty = {
      ...party,
      ...updates,
      targetAcquisitionMin:
        updates.targetAcquisitionMin !== undefined
          ? updates.targetAcquisitionMin || null
          : party.targetAcquisitionMin,
      targetAcquisitionMax:
        updates.targetAcquisitionMax !== undefined
          ? updates.targetAcquisitionMax || null
          : party.targetAcquisitionMax,
      budgetMin:
        updates.budgetMin !== undefined
          ? updates.budgetMin || null
          : party.budgetMin,
      budgetMax:
        updates.budgetMax !== undefined
          ? updates.budgetMax || null
          : party.budgetMax,
      timeline:
        updates.timeline !== undefined
          ? updates.timeline || null
          : party.timeline,
      notes: updates.notes !== undefined ? updates.notes || null : party.notes,
    };
    this.buyingParties.set(id, updated);
    return updated;
  }

  async deleteBuyingParty(id: string): Promise<boolean> {
    return this.buyingParties.delete(id);
  }

  // Deal-Buyer Matches
  async getDealBuyerMatches(dealId: string): Promise<DealBuyerMatch[]> {
    return Array.from(this.dealBuyerMatches.values()).filter(
      (m) => m.dealId === dealId,
    );
  }

  async createDealBuyerMatch(
    insertMatch: InsertDealBuyerMatch,
  ): Promise<DealBuyerMatch> {
    const id = randomUUID();
    const match: DealBuyerMatch = {
      ...insertMatch,
      id,
      targetAcquisition: insertMatch.targetAcquisition || null,
      budget: insertMatch.budget || null,
      createdAt: new Date(),
    };
    this.dealBuyerMatches.set(id, match);
    return match;
  }

  async deleteDealBuyerMatch(id: string): Promise<boolean> {
    return this.dealBuyerMatches.delete(id);
  }

  // Activities
  async getActivities(): Promise<Activity[]> {
    return Array.from(this.activities.values());
  }

  async getActivitiesByEntity(entityId: string): Promise<Activity[]> {
    return Array.from(this.activities.values()).filter(
      (a) => a.dealId === entityId || a.buyingPartyId === entityId,
    );
  }

  async createActivity(insertActivity: InsertActivity): Promise<Activity> {
    const id = randomUUID();
    const activity: Activity = {
      ...insertActivity,
      id,
      dealId: insertActivity.dealId || null,
      buyingPartyId: insertActivity.buyingPartyId || null,
      description: insertActivity.description || null,
      assignedTo: insertActivity.assignedTo || null,
      dueDate: insertActivity.dueDate || null,
      completedAt: insertActivity.completedAt || null,
      createdAt: new Date(),
    };
    this.activities.set(id, activity);
    return activity;
  }

  async updateActivity(
    id: string,
    updates: Partial<InsertActivity>,
  ): Promise<Activity | undefined> {
    const activity = this.activities.get(id);
    if (!activity) return undefined;
    const updated: Activity = {
      ...activity,
      ...updates,
      dealId:
        updates.dealId !== undefined ? updates.dealId || null : activity.dealId,
      buyingPartyId:
        updates.buyingPartyId !== undefined
          ? updates.buyingPartyId || null
          : activity.buyingPartyId,
      description:
        updates.description !== undefined
          ? updates.description || null
          : activity.description,
      assignedTo:
        updates.assignedTo !== undefined
          ? updates.assignedTo || null
          : activity.assignedTo,
      dueDate:
        updates.dueDate !== undefined
          ? updates.dueDate || null
          : activity.dueDate,
      completedAt:
        updates.completedAt !== undefined
          ? updates.completedAt || null
          : activity.completedAt,
    };
    this.activities.set(id, updated);
    return updated;
  }

  async deleteActivity(id: string): Promise<boolean> {
    return this.activities.delete(id);
  }

  // Documents
  async getDocuments(): Promise<Document[]> {
    return Array.from(this.documents.values());
  }

  async getDocumentsByEntity(entityId: string): Promise<Document[]> {
    return Array.from(this.documents.values()).filter(
      (d) => d.dealId === entityId || d.buyingPartyId === entityId,
    );
  }

  async createDocument(insertDocument: InsertDocument): Promise<Document> {
    const id = randomUUID();
    const document: Document = {
      ...insertDocument,
      id,
      dealId: insertDocument.dealId || null,
      buyingPartyId: insertDocument.buyingPartyId || null,
      url: insertDocument.url || null,
      createdAt: new Date(),
    };
    this.documents.set(id, document);
    return document;
  }

  async deleteDocument(id: string): Promise<boolean> {
    return this.documents.delete(id);
  }
}

export const storage = new MemStorage();
