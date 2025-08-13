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
        SUM(impressions)::BIGINT as impressions,
        SUM(clicks)::BIGINT as clicks,
        SUM(conversions)::BIGINT as conversions,
        SUM(cost)::DOUBLE PRECISION as cost,
        AVG(ctr)::DOUBLE PRECISION as ctr,
        AVG(cpc)::DOUBLE PRECISION as cpc,
        AVG(cpm)::DOUBLE PRECISION as cpm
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
        COALESCE(SUM(impressions), 0)::BIGINT as "totalImpressions",
        COALESCE(SUM(clicks), 0)::BIGINT as "totalClicks",
        COALESCE(SUM(conversions), 0)::BIGINT as "totalConversions",
        COALESCE(SUM(cost), 0)::DOUBLE PRECISION as "totalCost",
        COALESCE(AVG(NULLIF(ctr, 0)), 0)::DOUBLE PRECISION as "averageCtr",
        COALESCE(AVG(NULLIF(cpc, 0)), 0)::DOUBLE PRECISION as "averageCpc",
        COALESCE(AVG(NULLIF(cpm, 0)), 0)::DOUBLE PRECISION as "averageCpm"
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
