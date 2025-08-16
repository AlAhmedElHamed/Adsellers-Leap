import { api, APIError } from "encore.dev/api";
import { campaignsDB } from "./db";
import type { Campaign } from "./types";

export interface GetCampaignRequest {
  id: number;
}

// Retrieves a specific campaign by ID.
export const get = api<GetCampaignRequest, Campaign>(
  { expose: true, method: "GET", path: "/campaigns/:id" },
  async (req) => {
    const campaign = await campaignsDB.queryRow<Campaign>`
      SELECT id, name, platform, status, budget, spent, start_date as "startDate", end_date as "endDate", 
             target_audience as "targetAudience", created_at as "createdAt", updated_at as "updatedAt",
             project_id as "projectId"
      FROM campaigns 
      WHERE id = ${req.id}
    `;
    
    if (!campaign) {
      throw APIError.notFound("campaign not found");
    }
    
    return campaign;
  }
);
