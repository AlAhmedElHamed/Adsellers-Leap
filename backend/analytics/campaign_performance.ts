import { api, APIError } from "encore.dev/api";
import { Query } from "encore.dev/api";
import { analyticsDB } from "./db";

export interface CampaignPerformanceRequest {
  campaignId: number;
  startDate?: Query<string>;
  endDate?: Query<string>;
}

export interface PerformanceMetric {
  date: string;
  impressions: number;
  clicks: number;
  conversions: number;
  cost: number;
  ctr: number;
  cpc: number;
  cpm: number;
}

export interface CampaignPerformanceResponse {
  campaignId: number;
  campaignName: string;
  platform: string;
  metrics: PerformanceMetric[];
  summary: {
    totalImpressions: number;
    totalClicks: number;
    totalConversions: number;
    totalCost: number;
    averageCtr: number;
    averageCpc: number;
    averageCpm: number;
  };
}

// Retrieves detailed performance metrics for a specific campaign.
export const getCampaignPerformance = api<CampaignPerformanceRequest, CampaignPerformanceResponse>(
  { expose: true, method: "GET", path: "/analytics/campaigns/:campaignId/performance" },
  async (req) => {
    const campaign = await analyticsDB.queryRow<{
      id: number;
      name: string;
      platform: string;
    }>`
      SELECT id, name, platform
      FROM campaigns
      WHERE id = ${req.campaignId}
    `;
    
    if (!campaign) {
      throw APIError.notFound("campaign not found");
    }
    
    let dateFilter = "";
    const params: any[] = [req.campaignId];
    
    if (req.startDate) {
      dateFilter += " AND recorded_at >= $2";
      params.push(req.startDate);
    }
    
    if (req.endDate) {
      const endIndex = params.length + 1;
      dateFilter += ` AND recorded_at <= $${endIndex}`;
      params.push(req.endDate);
    }
    
    const metrics = await analyticsDB.rawQueryAll<PerformanceMetric>(
      `SELECT 
        DATE(recorded_at) as date,
        SUM(impressions) as impressions,
        SUM(clicks) as clicks,
        SUM(conversions) as conversions,
        SUM(cost) as cost,
        AVG(ctr) as ctr,
        AVG(cpc) as cpc,
        AVG(cpm) as cpm
      FROM campaign_metrics
      WHERE campaign_id = $1 ${dateFilter}
      GROUP BY DATE(recorded_at)
      ORDER BY date DESC`,
      ...params
    );
    
    const summary = await analyticsDB.rawQueryRow<{
      totalImpressions: number;
      totalClicks: number;
      totalConversions: number;
      totalCost: number;
      averageCtr: number;
      averageCpc: number;
      averageCpm: number;
    }>(
      `SELECT 
        COALESCE(SUM(impressions), 0) as "totalImpressions",
        COALESCE(SUM(clicks), 0) as "totalClicks",
        COALESCE(SUM(conversions), 0) as "totalConversions",
        COALESCE(SUM(cost), 0) as "totalCost",
        COALESCE(AVG(ctr), 0) as "averageCtr",
        COALESCE(AVG(cpc), 0) as "averageCpc",
        COALESCE(AVG(cpm), 0) as "averageCpm"
      FROM campaign_metrics
      WHERE campaign_id = $1 ${dateFilter}`,
      ...params
    );
    
    return {
      campaignId: campaign.id,
      campaignName: campaign.name,
      platform: campaign.platform,
      metrics,
      summary: summary || {
        totalImpressions: 0,
        totalClicks: 0,
        totalConversions: 0,
        totalCost: 0,
        averageCtr: 0,
        averageCpc: 0,
        averageCpm: 0
      }
    };
  }
);
