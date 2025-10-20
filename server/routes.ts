import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertDealSchema, insertContactSchema, insertBuyingPartySchema, insertActivitySchema, insertDocumentSchema, insertDealBuyerMatchSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Deals endpoints
  app.get("/api/deals", async (req, res) => {
    const deals = await storage.getDeals();
    res.json(deals);
  });

  app.get("/api/deals/:id", async (req, res) => {
    const deal = await storage.getDeal(req.params.id);
    if (!deal) {
      return res.status(404).json({ error: "Deal not found" });
    }
    res.json(deal);
  });

  app.post("/api/deals", async (req, res) => {
    try {
      const validatedData = insertDealSchema.parse(req.body);
      const deal = await storage.createDeal(validatedData);
      res.status(201).json(deal);
    } catch (error) {
      res.status(400).json({ error: "Invalid deal data" });
    }
  });

  app.patch("/api/deals/:id", async (req, res) => {
    const deal = await storage.updateDeal(req.params.id, req.body);
    if (!deal) {
      return res.status(404).json({ error: "Deal not found" });
    }
    res.json(deal);
  });

  app.delete("/api/deals/:id", async (req, res) => {
    const success = await storage.deleteDeal(req.params.id);
    if (!success) {
      return res.status(404).json({ error: "Deal not found" });
    }
    res.status(204).send();
  });

  // Deal-specific buyer matches
  app.get("/api/deals/:id/buyers", async (req, res) => {
    const matches = await storage.getDealBuyerMatches(req.params.id);
    const results = await Promise.all(
      matches.map(async (match) => {
        const party = await storage.getBuyingParty(match.buyingPartyId);
        const contacts = await storage.getContactsByEntity(match.buyingPartyId, "buying_party");
        return {
          match,
          party,
          contact: contacts[0], // Get first contact
        };
      })
    );
    res.json(results);
  });

  // Contacts endpoints
  app.get("/api/contacts", async (req, res) => {
    const { entityId, entityType } = req.query;
    if (entityId && entityType) {
      const contacts = await storage.getContactsByEntity(
        entityId as string,
        entityType as string
      );
      return res.json(contacts);
    }
    const contacts = await storage.getContacts();
    res.json(contacts);
  });

  app.post("/api/contacts", async (req, res) => {
    try {
      const validatedData = insertContactSchema.parse(req.body);
      const contact = await storage.createContact(validatedData);
      res.status(201).json(contact);
    } catch (error) {
      res.status(400).json({ error: "Invalid contact data" });
    }
  });

  app.delete("/api/contacts/:id", async (req, res) => {
    const success = await storage.deleteContact(req.params.id);
    if (!success) {
      return res.status(404).json({ error: "Contact not found" });
    }
    res.status(204).send();
  });

  // Buying Parties endpoints
  app.get("/api/buying-parties", async (req, res) => {
    const parties = await storage.getBuyingParties();
    res.json(parties);
  });

  app.get("/api/buying-parties/:id", async (req, res) => {
    const party = await storage.getBuyingParty(req.params.id);
    if (!party) {
      return res.status(404).json({ error: "Buying party not found" });
    }
    res.json(party);
  });

  app.post("/api/buying-parties", async (req, res) => {
    try {
      const validatedData = insertBuyingPartySchema.parse(req.body);
      const party = await storage.createBuyingParty(validatedData);
      res.status(201).json(party);
    } catch (error) {
      res.status(400).json({ error: "Invalid buying party data" });
    }
  });

  app.patch("/api/buying-parties/:id", async (req, res) => {
    const party = await storage.updateBuyingParty(req.params.id, req.body);
    if (!party) {
      return res.status(404).json({ error: "Buying party not found" });
    }
    res.json(party);
  });

  app.delete("/api/buying-parties/:id", async (req, res) => {
    const success = await storage.deleteBuyingParty(req.params.id);
    if (!success) {
      return res.status(404).json({ error: "Buying party not found" });
    }
    res.status(204).send();
  });

  // Activities endpoints
  app.get("/api/activities", async (req, res) => {
    const { entityId } = req.query;
    if (entityId) {
      const activities = await storage.getActivitiesByEntity(entityId as string);
      return res.json(activities);
    }
    const activities = await storage.getActivities();
    res.json(activities);
  });

  app.post("/api/activities", async (req, res) => {
    try {
      const validatedData = insertActivitySchema.parse(req.body);
      const activity = await storage.createActivity(validatedData);
      res.status(201).json(activity);
    } catch (error) {
      res.status(400).json({ error: "Invalid activity data" });
    }
  });

  app.patch("/api/activities/:id", async (req, res) => {
    const activity = await storage.updateActivity(req.params.id, req.body);
    if (!activity) {
      return res.status(404).json({ error: "Activity not found" });
    }
    res.json(activity);
  });

  app.delete("/api/activities/:id", async (req, res) => {
    const success = await storage.deleteActivity(req.params.id);
    if (!success) {
      return res.status(404).json({ error: "Activity not found" });
    }
    res.status(204).send();
  });

  // Documents endpoints
  app.get("/api/documents", async (req, res) => {
    const { entityId } = req.query;
    if (entityId) {
      const documents = await storage.getDocumentsByEntity(entityId as string);
      return res.json(documents);
    }
    const documents = await storage.getDocuments();
    res.json(documents);
  });

  app.post("/api/documents", async (req, res) => {
    try {
      const validatedData = insertDocumentSchema.parse(req.body);
      const document = await storage.createDocument(validatedData);
      res.status(201).json(document);
    } catch (error) {
      res.status(400).json({ error: "Invalid document data" });
    }
  });

  app.delete("/api/documents/:id", async (req, res) => {
    const success = await storage.deleteDocument(req.params.id);
    if (!success) {
      return res.status(404).json({ error: "Document not found" });
    }
    res.status(204).send();
  });

  // Deal-Buyer Matches endpoints
  app.post("/api/deal-buyer-matches", async (req, res) => {
    try {
      const validatedData = insertDealBuyerMatchSchema.parse(req.body);
      const match = await storage.createDealBuyerMatch(validatedData);
      res.status(201).json(match);
    } catch (error) {
      res.status(400).json({ error: "Invalid match data" });
    }
  });

  app.delete("/api/deal-buyer-matches/:id", async (req, res) => {
    const success = await storage.deleteDealBuyerMatch(req.params.id);
    if (!success) {
      return res.status(404).json({ error: "Match not found" });
    }
    res.status(204).send();
  });

  const httpServer = createServer(app);
  return httpServer;
}
