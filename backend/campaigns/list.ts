import { api } from "encore.dev/api";
import { Query } from "encore.dev/api";
import { campaignsDB } from "./db";
import type { Campaign, CampaignPlatform, CampaignStatus } from "./types";
import { projects } from "~encore/clients";

export interface ListCampaignsRequest {
  platform?: Query<CampaignPlatform>;
  status?: Query<CampaignStatus>;
  projectId?: Query<number>;
  teamId?: Query<string>;
  limit?: Query<number>;
  offset?: Query<number>;
}

export interface ListCampaignsResponse {
  campaigns: Campaign[];
  total: number;
}

// Retrieves all campaigns with optional filtering.
export const list = api<ListCampaignsRequest, ListCampaignsResponse>(
  { expose: true, method: "GET", path: "/campaigns" },
  async (req) => {
    const limit = req.limit || 50;
    const offset = req.offset || 0;
    
    let whereClause = "";
    const params: any[] = [];
    let paramIndex = 1;

    let projectIds: number[] | undefined;
    if (req.teamId) {
      const projectData = await projects.list({ teamId: req.teamId, limit: 1000 });
      projectIds = projectData.projects.map(p => p.id);
      if (projectIds.length === 0) {
        return { campaigns: [], total: 0 };
      }
    }
    
    if (req.platform) {
      whereClause += `WHERE platform = $${paramIndex}`;
      params.push(req.platform);
      paramIndex++;
    }
    
    if (req.status) {
      whereClause += whereClause ? ` AND status = $${paramIndex}` : `WHERE status = $${paramIndex}`;
      params.push(req.status);
      paramIndex++;
    }

    if (req.projectId) {
      whereClause += whereClause ? ` AND project_id = $${paramIndex}` : `WHERE project_id = $${paramIndex}`;
      params.push(req.projectId);
      paramIndex++;
    }

    if (projectIds) {
      whereClause += whereClause ? ` AND project_id = ANY($${paramIndex})` : `WHERE project_id = ANY($${paramIndex})`;
      params.push(projectIds);
      paramIndex++;
    }
    
    const campaigns = await campaignsDB.rawQueryAll<Campaign>(
      `SELECT id, name, platform, status, budget, spent, start_date as "startDate", end_date as "endDate", 
              target_audience as "targetAudience", created_at as "createdAt", updated_at as "updatedAt",
              project_id as "projectId"
       FROM campaigns ${whereClause}
       ORDER BY created_at DESC
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      ...params, limit, offset
    );
    
    const totalResult = await campaignsDB.rawQueryRow<{ count: string }>(
      `SELECT COUNT(*) as count FROM campaigns ${whereClause}`,
      ...params
    );
    
    return {
      campaigns,
      total: parseInt(totalResult?.count || "0", 10)
    };
  }
);
