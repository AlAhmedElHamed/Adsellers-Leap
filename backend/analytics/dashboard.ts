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
        COUNT(*) as "totalCampaigns",
        COUNT(CASE WHEN status = 'active' THEN 1 END) as "activeCampaigns",
        COALESCE(SUM(spent), 0) as "totalSpent",
        COALESCE(SUM(CASE WHEN cm.impressions IS NOT NULL THEN cm.impressions ELSE 0 END), 0) as "totalImpressions",
        COALESCE(SUM(CASE WHEN cm.clicks IS NOT NULL THEN cm.clicks ELSE 0 END), 0) as "totalClicks",
        COALESCE(SUM(CASE WHEN cm.conversions IS NOT NULL THEN cm.conversions ELSE 0 END), 0) as "totalConversions",
        COALESCE(AVG(CASE WHEN cm.ctr IS NOT NULL THEN cm.ctr ELSE 0 END), 0) as "averageCtr",
        COALESCE(AVG(CASE WHEN cm.cpc IS NOT NULL THEN cm.cpc ELSE 0 END), 0) as "averageCpc"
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
        COUNT(*) as campaigns,
        COALESCE(SUM(spent), 0) as spent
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
