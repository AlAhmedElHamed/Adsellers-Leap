import { api, APIError } from "encore.dev/api";
import { leadsDB } from "./db";
import type { Lead, LeadStatus } from "./types";

export interface UpdateLeadRequest {
  id: number;
  name?: string;
  email?: string;
  phone?: string;
  company?: string;
  status?: LeadStatus;
  qualityScore?: number;
  notes?: string;
}

// Updates an existing lead.
export const update = api<UpdateLeadRequest, Lead>(
  { expose: true, method: "PUT", path: "/leads/:id" },
  async (req) => {
    const updates: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;
    
    if (req.name !== undefined) {
      updates.push(`name = $${paramIndex}`);
      params.push(req.name);
      paramIndex++;
    }
    
    if (req.email !== undefined) {
      updates.push(`email = $${paramIndex}`);
      params.push(req.email);
      paramIndex++;
    }
    
    if (req.phone !== undefined) {
      updates.push(`phone = $${paramIndex}`);
      params.push(req.phone);
      paramIndex++;
    }
    
    if (req.company !== undefined) {
      updates.push(`company = $${paramIndex}`);
      params.push(req.company);
      paramIndex++;
    }
    
    if (req.status !== undefined) {
      updates.push(`status = $${paramIndex}`);
      params.push(req.status);
      paramIndex++;
    }
    
    if (req.qualityScore !== undefined) {
      updates.push(`quality_score = $${paramIndex}`);
      params.push(req.qualityScore);
      paramIndex++;
    }
    
    if (req.notes !== undefined) {
      updates.push(`notes = $${paramIndex}`);
      params.push(req.notes);
      paramIndex++;
    }
    
    if (updates.length === 0) {
      throw APIError.invalidArgument("no fields to update");
    }
    
    updates.push(`updated_at = NOW()`);
    
    const lead = await leadsDB.rawQueryRow<Lead>(
      `UPDATE leads 
       SET ${updates.join(", ")}
       WHERE id = $${paramIndex}
       RETURNING id, campaign_id as "campaignId", name, email, phone, company, source, status, 
                 quality_score as "qualityScore", notes, created_at as "createdAt", updated_at as "updatedAt"`,
      ...params, req.id
    );
    
    if (!lead) {
      throw APIError.notFound("lead not found");
    }
    
    return lead;
  }
);
