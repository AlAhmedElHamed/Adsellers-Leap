import { api } from "encore.dev/api";
import { analyticsDB } from "./db";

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

// Retrieves dashboard analytics and metrics.
export const getDashboard = api<void, DashboardResponse>(
  { expose: true, method: "GET", path: "/analytics/dashboard" },
  async () => {
    const metricsResult = await analyticsDB.queryRow<DashboardMetrics>`
      SELECT 
        COUNT(c.id)::INTEGER as "totalCampaigns",
        COUNT(CASE WHEN c.status = 'active' THEN 1 END)::INTEGER as "activeCampaigns",
        COALESCE(SUM(c.spent), 0)::DOUBLE PRECISION as "totalSpent",
        COALESCE(SUM(COALESCE(cm.impressions, 0)), 0)::BIGINT as "totalImpressions",
        COALESCE(SUM(COALESCE(cm.clicks, 0)), 0)::BIGINT as "totalClicks",
        COALESCE(SUM(COALESCE(cm.conversions, 0)), 0)::BIGINT as "totalConversions",
        COALESCE(AVG(NULLIF(cm.ctr, 0)), 0)::DOUBLE PRECISION as "averageCtr",
        COALESCE(AVG(NULLIF(cm.cpc, 0)), 0)::DOUBLE PRECISION as "averageCpc"
      FROM campaigns c
      LEFT JOIN campaign_metrics cm ON c.id = cm.campaign_id
    `;
    
    const platformBreakdown = await analyticsDB.queryAll<{
      platform: string;
      campaigns: number;
      spent: number;
    }>`
      SELECT 
        platform,
        COUNT(*)::INTEGER as campaigns,
        COALESCE(SUM(spent), 0)::DOUBLE PRECISION as spent
      FROM campaigns
      GROUP BY platform
      ORDER BY spent DESC
    `;
    
    const recentActivity = await analyticsDB.queryAll<{
      campaignId: number;
      campaignName: string;
      platform: string;
      action: string;
      timestamp: Date;
    }>`
      SELECT 
        id as "campaignId",
        name as "campaignName",
        platform,
        'created' as action,
        created_at as timestamp
      FROM campaigns
      ORDER BY created_at DESC
      LIMIT 10
    `;
    
    return {
      metrics: metricsResult || {
        totalCampaigns: 0,
        activeCampaigns: 0,
        totalSpent: 0,
        totalImpressions: 0,
        totalClicks: 0,
        totalConversions: 0,
        averageCtr: 0,
        averageCpc: 0
      },
      platformBreakdown,
      recentActivity
    };
  }
);
