import { api } from "encore.dev/api";
import { leadsDB } from "./db";
import type { Lead, LeadSource } from "./types";

export interface CreateLeadRequest {
  campaignId?: number;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  source: LeadSource;
  qualityScore?: number;
  notes?: string;
}

// Creates a new lead.
export const create = api<CreateLeadRequest, Lead>(
  { expose: true, method: "POST", path: "/leads" },
  async (req) => {
    const lead = await leadsDB.queryRow<Lead>`
      INSERT INTO leads (campaign_id, name, email, phone, company, source, quality_score, notes)
      VALUES (${req.campaignId || null}, ${req.name}, ${req.email}, ${req.phone || null}, 
              ${req.company || null}, ${req.source}, ${req.qualityScore || 0}, ${req.notes || null})
      RETURNING id, campaign_id as "campaignId", name, email, phone, company, source, status, 
                quality_score as "qualityScore", notes, created_at as "createdAt", updated_at as "updatedAt"
    `;
    
    if (!lead) {
      throw new Error("Failed to create lead");
    }
    
    return lead;
  }
);
