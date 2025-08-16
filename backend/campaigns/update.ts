import { api, APIError } from "encore.dev/api";
import { campaignsDB } from "./db";
import { notifications } from "~encore/clients";
import type { Campaign, CampaignStatus } from "./types";

export interface UpdateCampaignRequest {
  id: number;
  name?: string;
  status?: CampaignStatus;
  budget?: number;
  endDate?: Date;
  targetAudience?: any;
  projectId?: number;
}

// Updates an existing campaign.
export const update = api<UpdateCampaignRequest, Campaign>(
  { expose: true, method: "PUT", path: "/campaigns/:id" },
  async (req) => {
    const updates: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;
    
    if (req.name !== undefined) {
      updates.push(`name = $${paramIndex}`);
      params.push(req.name);
      paramIndex++;
    }
    
    if (req.status !== undefined) {
      updates.push(`status = $${paramIndex}`);
      params.push(req.status);
      paramIndex++;
    }
    
    if (req.budget !== undefined) {
      updates.push(`budget = $${paramIndex}`);
      params.push(req.budget);
      paramIndex++;
    }
    
    if (req.endDate !== undefined) {
      updates.push(`end_date = $${paramIndex}`);
      params.push(req.endDate);
      paramIndex++;
    }
    
    if (req.targetAudience !== undefined) {
      updates.push(`target_audience = $${paramIndex}`);
      params.push(JSON.stringify(req.targetAudience));
      paramIndex++;
    }

    if (req.projectId !== undefined) {
      updates.push(`project_id = $${paramIndex}`);
      params.push(req.projectId);
      paramIndex++;
    }
    
    if (updates.length === 0) {
      throw APIError.invalidArgument("no fields to update");
    }
    
    updates.push(`updated_at = NOW()`);
    
    const campaign = await campaignsDB.rawQueryRow<Campaign>(
      `UPDATE campaigns 
       SET ${updates.join(", ")}
       WHERE id = $${paramIndex}
       RETURNING id, name, platform, status, budget, spent, start_date as "startDate", end_date as "endDate", 
                 target_audience as "targetAudience", created_at as "createdAt", updated_at as "updatedAt",
                 project_id as "projectId"`,
      ...params, req.id
    );
    
    if (!campaign) {
      throw APIError.notFound("campaign not found");
    }
    
    // Check for budget alerts after updating spent amount
    if (req.budget !== undefined || campaign.spent > 0) {
      try {
        await notifications.checkBudgetAlerts();
      } catch (error) {
        // Don't fail the update if notification check fails
        console.error("Failed to check budget alerts:", error);
      }
    }
    
    return campaign;
  }
);
