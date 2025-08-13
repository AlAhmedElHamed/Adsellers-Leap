import { api } from "encore.dev/api";
import { campaignsDB } from "../campaigns/db";

export interface RealTimeDashboardMetrics {
  totalCampaigns: number;
  activeCampaigns: number;
  totalSpent: number;
  totalImpressions: number;
  totalClicks: number;
  totalConversions: number;
  averageCtr: number;
  averageCpc: number;
  averageCpm: number;
  spendVelocity: number; // Spend in last 24 hours
  conversionRate: number;
  timestamp: Date;
}

export interface CampaignRealTimeMetrics {
  campaignId: number;
  campaignName: string;
  platform: string;
  status: string;
  budget: number;
  spent: number;
  impressions: number;
  clicks: number;
  conversions: number;
  ctr: number;
  cpc: number;
  cpm: number;
  conversionRate: number;
  spendVelocity: number;
  budgetUtilization: number;
  timestamp: Date;
}

export interface RealTimeDashboardResponse {
  overview: RealTimeDashboardMetrics;
  campaigns: CampaignRealTimeMetrics[];
  trends: {
    hourlySpend: Array<{ hour: string; spend: number }>;
    hourlyConversions: Array<{ hour: string; conversions: number }>;
    platformPerformance: Array<{
      platform: string;
      spend: number;
      conversions: number;
      ctr: number;
    }>;
  };
}

// Retrieves real-time dashboard metrics with live performance data.
export const getRealTimeMetrics = api<void, RealTimeDashboardResponse>(
  { expose: true, method: "GET", path: "/realtime/dashboard" },
  async () => {
    const now = new Date();
    
    // Get overall metrics
    const overviewMetrics = await campaignsDB.queryRow<{
      totalCampaigns: number;
      activeCampaigns: number;
      totalSpent: number;
      totalImpressions: number;
      totalClicks: number;
      totalConversions: number;
      averageCtr: number;
      averageCpc: number;
      averageCpm: number;
      spendVelocity: number;
    }>`
      SELECT 
        COUNT(DISTINCT c.id)::INTEGER as "totalCampaigns",
        COUNT(DISTINCT CASE WHEN c.status = 'active' THEN c.id END)::INTEGER as "activeCampaigns",
        COALESCE(SUM(c.spent), 0)::DOUBLE PRECISION as "totalSpent",
        COALESCE(SUM(cm.impressions), 0)::BIGINT as "totalImpressions",
        COALESCE(SUM(cm.clicks), 0)::BIGINT as "totalClicks",
        COALESCE(SUM(cm.conversions), 0)::BIGINT as "totalConversions",
        COALESCE(AVG(NULLIF(cm.ctr, 0)), 0)::DOUBLE PRECISION as "averageCtr",
        COALESCE(AVG(NULLIF(cm.cpc, 0)), 0)::DOUBLE PRECISION as "averageCpc",
        COALESCE(AVG(NULLIF(cm.cpm, 0)), 0)::DOUBLE PRECISION as "averageCpm",
        COALESCE(SUM(CASE WHEN cm.recorded_at >= NOW() - INTERVAL '24 hours' THEN cm.cost ELSE 0 END), 0)::DOUBLE PRECISION as "spendVelocity"
      FROM campaigns c
      LEFT JOIN campaign_metrics cm ON c.id = cm.campaign_id
    `;
    
    const overview: RealTimeDashboardMetrics = {
      totalCampaigns: overviewMetrics?.totalCampaigns || 0,
      activeCampaigns: overviewMetrics?.activeCampaigns || 0,
      totalSpent: overviewMetrics?.totalSpent || 0,
      totalImpressions: overviewMetrics?.totalImpressions || 0,
      totalClicks: overviewMetrics?.totalClicks || 0,
      totalConversions: overviewMetrics?.totalConversions || 0,
      averageCtr: overviewMetrics?.averageCtr || 0,
      averageCpc: overviewMetrics?.averageCpc || 0,
      averageCpm: overviewMetrics?.averageCpm || 0,
      spendVelocity: overviewMetrics?.spendVelocity || 0,
      conversionRate: overviewMetrics && overviewMetrics.totalClicks > 0 
        ? (overviewMetrics.totalConversions / overviewMetrics.totalClicks) * 100 
        : 0,
      timestamp: now
    };
    
    // Get campaign-level metrics
    const campaignMetrics = await campaignsDB.queryAll<CampaignRealTimeMetrics>`
      SELECT 
        c.id as "campaignId",
        c.name as "campaignName",
        c.platform,
        c.status,
        c.budget::DOUBLE PRECISION,
        c.spent::DOUBLE PRECISION,
        COALESCE(SUM(cm.impressions), 0)::BIGINT as impressions,
        COALESCE(SUM(cm.clicks), 0)::BIGINT as clicks,
        COALESCE(SUM(cm.conversions), 0)::BIGINT as conversions,
        COALESCE(AVG(NULLIF(cm.ctr, 0)), 0)::DOUBLE PRECISION as ctr,
        COALESCE(AVG(NULLIF(cm.cpc, 0)), 0)::DOUBLE PRECISION as cpc,
        COALESCE(AVG(NULLIF(cm.cpm, 0)), 0)::DOUBLE PRECISION as cpm,
        CASE 
          WHEN SUM(cm.clicks) > 0 THEN (SUM(cm.conversions)::DOUBLE PRECISION / SUM(cm.clicks)) * 100
          ELSE 0 
        END as "conversionRate",
        COALESCE(SUM(CASE WHEN cm.recorded_at >= NOW() - INTERVAL '24 hours' THEN cm.cost ELSE 0 END), 0)::DOUBLE PRECISION as "spendVelocity",
        CASE 
          WHEN c.budget > 0 THEN (c.spent / c.budget) * 100
          ELSE 0 
        END::DOUBLE PRECISION as "budgetUtilization"
      FROM campaigns c
      LEFT JOIN campaign_metrics cm ON c.id = cm.campaign_id
      WHERE c.status = 'active'
      GROUP BY c.id, c.name, c.platform, c.status, c.budget, c.spent
      ORDER BY c.spent DESC
    `;
    
    // Add timestamp to each campaign metric
    const campaigns = campaignMetrics.map(campaign => ({
      ...campaign,
      timestamp: now
    }));
    
    // Get hourly spend trend (last 24 hours)
    const hourlySpend = await campaignsDB.queryAll<{ hour: string; spend: number }>`
      SELECT 
        TO_CHAR(DATE_TRUNC('hour', recorded_at), 'HH24:MI') as hour,
        COALESCE(SUM(cost), 0)::DOUBLE PRECISION as spend
      FROM campaign_metrics
      WHERE recorded_at >= NOW() - INTERVAL '24 hours'
      GROUP BY DATE_TRUNC('hour', recorded_at)
      ORDER BY DATE_TRUNC('hour', recorded_at)
    `;
    
    // Get hourly conversions trend (last 24 hours)
    const hourlyConversions = await campaignsDB.queryAll<{ hour: string; conversions: number }>`
      SELECT 
        TO_CHAR(DATE_TRUNC('hour', recorded_at), 'HH24:MI') as hour,
        COALESCE(SUM(conversions), 0)::BIGINT as conversions
      FROM campaign_metrics
      WHERE recorded_at >= NOW() - INTERVAL '24 hours'
      GROUP BY DATE_TRUNC('hour', recorded_at)
      ORDER BY DATE_TRUNC('hour', recorded_at)
    `;
    
    // Get platform performance
    const platformPerformance = await campaignsDB.queryAll<{
      platform: string;
      spend: number;
      conversions: number;
      ctr: number;
    }>`
      SELECT 
        c.platform,
        COALESCE(SUM(cm.cost), 0)::DOUBLE PRECISION as spend,
        COALESCE(SUM(cm.conversions), 0)::BIGINT as conversions,
        COALESCE(AVG(NULLIF(cm.ctr, 0)), 0)::DOUBLE PRECISION as ctr
      FROM campaigns c
      LEFT JOIN campaign_metrics cm ON c.id = cm.campaign_id
      WHERE cm.recorded_at >= NOW() - INTERVAL '24 hours'
      GROUP BY c.platform
      ORDER BY spend DESC
    `;
    
    return {
      overview,
      campaigns,
      trends: {
        hourlySpend,
        hourlyConversions,
        platformPerformance
      }
    };
  }
);

export interface CampaignRealTimeRequest {
  campaignId: number;
}

// Retrieves real-time metrics for a specific campaign.
export const getCampaignRealTimeMetrics = api<CampaignRealTimeRequest, CampaignRealTimeMetrics>(
  { expose: true, method: "GET", path: "/realtime/campaigns/:campaignId" },
  async (req) => {
    const metrics = await campaignsDB.queryRow<CampaignRealTimeMetrics>`
      SELECT 
        c.id as "campaignId",
        c.name as "campaignName",
        c.platform,
        c.status,
        c.budget::DOUBLE PRECISION,
        c.spent::DOUBLE PRECISION,
        COALESCE(SUM(cm.impressions), 0)::BIGINT as impressions,
        COALESCE(SUM(cm.clicks), 0)::BIGINT as clicks,
        COALESCE(SUM(cm.conversions), 0)::BIGINT as conversions,
        COALESCE(AVG(NULLIF(cm.ctr, 0)), 0)::DOUBLE PRECISION as ctr,
        COALESCE(AVG(NULLIF(cm.cpc, 0)), 0)::DOUBLE PRECISION as cpc,
        COALESCE(AVG(NULLIF(cm.cpm, 0)), 0)::DOUBLE PRECISION as cpm,
        CASE 
          WHEN SUM(cm.clicks) > 0 THEN (SUM(cm.conversions)::DOUBLE PRECISION / SUM(cm.clicks)) * 100
          ELSE 0 
        END as "conversionRate",
        COALESCE(SUM(CASE WHEN cm.recorded_at >= NOW() - INTERVAL '24 hours' THEN cm.cost ELSE 0 END), 0)::DOUBLE PRECISION as "spendVelocity",
        CASE 
          WHEN c.budget > 0 THEN (c.spent / c.budget) * 100
          ELSE 0 
        END::DOUBLE PRECISION as "budgetUtilization"
      FROM campaigns c
      LEFT JOIN campaign_metrics cm ON c.id = cm.campaign_id
      WHERE c.id = ${req.campaignId}
      GROUP BY c.id, c.name, c.platform, c.status, c.budget, c.spent
    `;
    
    if (!metrics) {
      throw new Error("Campaign not found");
    }
    
    return {
      ...metrics,
      timestamp: new Date()
    };
  }
);
