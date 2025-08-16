import { api } from "encore.dev/api";
import { campaignsDB } from "./db";
import type { Campaign, CampaignPlatform, CampaignStatus } from "./types";

export interface CreateCampaignRequest {
  name: string;
  platform: CampaignPlatform;
  budget: number;
  startDate: Date;
  endDate?: Date;
  targetAudience?: any;
  projectId?: number;
}

// Creates a new advertising campaign.
export const create = api<CreateCampaignRequest, Campaign>(
  { expose: true, method: "POST", path: "/campaigns" },
  async (req) => {
    const campaign = await campaignsDB.queryRow<Campaign>`
      INSERT INTO campaigns (name, platform, budget, start_date, end_date, target_audience, project_id)
      VALUES (${req.name}, ${req.platform}, ${req.budget}, ${req.startDate}, ${req.endDate || null}, ${JSON.stringify(req.targetAudience || {})}, ${req.projectId || null})
      RETURNING id, name, platform, status, budget, spent, start_date as "startDate", end_date as "endDate", 
                target_audience as "targetAudience", created_at as "createdAt", updated_at as "updatedAt",
                project_id as "projectId"
    `;
    
    if (!campaign) {
      throw new Error("Failed to create campaign");
    }
    
    return campaign;
  }
);
