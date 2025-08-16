import { api, Query } from "encore.dev/api";
import { analyticsDB } from "./db";
import { projects } from "~encore/clients";

export interface DashboardRequest {
  teamId?: Query<string>;
}

export interface DashboardMetrics {
  totalCampaigns: number;
  activeCampaigns: number;
  totalSpent: number;
  totalImpressions: number;
  totalClicks: number;
  totalConversions: number;
  averageCtr: number;
  averageCpc: number;
}

export interface DashboardResponse {
  metrics: DashboardMetrics;
  platformBreakdown: Array<{
    platform: string;
    campaigns: number;
    spent: number;
  }>;
  recentActivity: Array<{
    campaignId: number;
    campaignName: string;
    platform: string;
    action: string;
    timestamp: Date;
  }>;
}

const emptyDashboardResponse: DashboardResponse = {
  metrics: {
    totalCampaigns: 0,
    activeCampaigns: 0,
    totalSpent: 0,
    totalImpressions: 0,
    totalClicks: 0,
    totalConversions: 0,
    averageCtr: 0,
    averageCpc: 0,
  },
  platformBreakdown: [],
  recentActivity: [],
};

// Retrieves dashboard analytics and metrics.
export const getDashboard = api<DashboardRequest, DashboardResponse>(
  { expose: true, method: "GET", path: "/analytics/dashboard" },
  async (req) => {
    let campaignIds: number[] | undefined;

    if (req.teamId) {
      const projectData = await projects.list({ teamId: req.teamId, limit: 1000 });
      const projectIds = projectData.projects.map(p => p.id);

      if (projectIds.length === 0) {
        return emptyDashboardResponse;
      }
      
      const campaignsForProjects = await analyticsDB.rawQueryAll<{id: number}>(
        `SELECT id FROM campaigns WHERE project_id = ANY($1)`,
        [projectIds]
      );
      campaignIds = campaignsForProjects.map(c => c.id);

      if (campaignIds.length === 0) {
        return emptyDashboardResponse;
      }
    }

    let campaignWhereClause = "";
    const queryParams: any[] = [];
    if (campaignIds) {
      campaignWhereClause = `WHERE c.id = ANY($1)`;
      queryParams.push(campaignIds);
    }

    const metricsResult = await analyticsDB.rawQueryRow<DashboardMetrics>(`
      WITH filtered_campaigns AS (
        SELECT * FROM campaigns c ${campaignWhereClause}
      )
      SELECT
        (SELECT COUNT(*) FROM filtered_campaigns)::INTEGER as "totalCampaigns",
        (SELECT COUNT(*) FROM filtered_campaigns WHERE status = 'active')::INTEGER as "activeCampaigns",
        (SELECT COALESCE(SUM(spent), 0) FROM filtered_campaigns)::DOUBLE PRECISION as "totalSpent",
        (SELECT COALESCE(SUM(impressions), 0) FROM campaign_metrics WHERE campaign_id IN (SELECT id FROM filtered_campaigns))::BIGINT as "totalImpressions",
        (SELECT COALESCE(SUM(clicks), 0) FROM campaign_metrics WHERE campaign_id IN (SELECT id FROM filtered_campaigns))::BIGINT as "totalClicks",
        (SELECT COALESCE(SUM(conversions), 0) FROM campaign_metrics WHERE campaign_id IN (SELECT id FROM filtered_campaigns))::BIGINT as "totalConversions",
        (SELECT COALESCE(AVG(NULLIF(ctr, 0)), 0) FROM campaign_metrics WHERE campaign_id IN (SELECT id FROM filtered_campaigns))::DOUBLE PRECISION as "averageCtr",
        (SELECT COALESCE(AVG(NULLIF(cpc, 0)), 0) FROM campaign_metrics WHERE campaign_id IN (SELECT id FROM filtered_campaigns))::DOUBLE PRECISION as "averageCpc"
    `, ...queryParams);

    const platformBreakdown = await analyticsDB.rawQueryAll<{
      platform: string;
      campaigns: number;
      spent: number;
    }>(`
      SELECT 
        platform,
        COUNT(*)::INTEGER as campaigns,
        COALESCE(SUM(spent), 0)::DOUBLE PRECISION as spent
      FROM campaigns c
      ${campaignWhereClause}
      GROUP BY platform
      ORDER BY spent DESC
    `, ...queryParams);
    
    const recentActivity = await analyticsDB.rawQueryAll<{
      campaignId: number;
      campaignName: string;
      platform: string;
      action: string;
      timestamp: Date;
    }>(`
      SELECT 
        id as "campaignId",
        name as "campaignName",
        platform,
        'created' as action,
        created_at as timestamp
      FROM campaigns c
      ${campaignWhereClause}
      ORDER BY created_at DESC
      LIMIT 10
    `, ...queryParams);
    
    return {
      metrics: metricsResult || emptyDashboardResponse.metrics,
      platformBreakdown,
      recentActivity
    };
  }
);
