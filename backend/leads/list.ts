import { api } from "encore.dev/api";
import { Query } from "encore.dev/api";
import { leadsDB } from "./db";
import type { Lead, LeadStatus, LeadSource } from "./types";

export interface ListLeadsRequest {
  campaignId?: Query<number>;
  status?: Query<LeadStatus>;
  source?: Query<LeadSource>;
  limit?: Query<number>;
  offset?: Query<number>;
}

export interface ListLeadsResponse {
  leads: Lead[];
  total: number;
}

// Retrieves all leads with optional filtering.
export const list = api<ListLeadsRequest, ListLeadsResponse>(
  { expose: true, method: "GET", path: "/leads" },
  async (req) => {
    const limit = req.limit || 50;
    const offset = req.offset || 0;
    
    let whereClause = "";
    const params: any[] = [];
    let paramIndex = 1;
    
    if (req.campaignId) {
      whereClause += `WHERE campaign_id = $${paramIndex}`;
      params.push(req.campaignId);
      paramIndex++;
    }
    
    if (req.status) {
      whereClause += whereClause ? ` AND status = $${paramIndex}` : `WHERE status = $${paramIndex}`;
      params.push(req.status);
      paramIndex++;
    }
    
    if (req.source) {
      whereClause += whereClause ? ` AND source = $${paramIndex}` : `WHERE source = $${paramIndex}`;
      params.push(req.source);
      paramIndex++;
    }
    
    const leads = await leadsDB.rawQueryAll<Lead>(
      `SELECT id, campaign_id as "campaignId", name, email, phone, company, source, status, 
              quality_score as "qualityScore", notes, created_at as "createdAt", updated_at as "updatedAt"
       FROM leads ${whereClause}
       ORDER BY created_at DESC
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      ...params, limit, offset
    );
    
    const totalResult = await leadsDB.rawQueryRow<{ count: number }>(
      `SELECT COUNT(*) as count FROM leads ${whereClause}`,
      ...params
    );
    
    return {
      leads,
      total: totalResult?.count || 0
    };
  }
);
