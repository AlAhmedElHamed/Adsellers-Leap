export type CampaignPlatform = "facebook" | "google" | "tiktok" | "snapchat" | "linkedin";
export type CampaignStatus = "draft" | "active" | "paused" | "completed" | "cancelled";

export interface Campaign {
  id: number;
  name: string;
  platform: CampaignPlatform;
  status: CampaignStatus;
  budget: number;
  spent: number;
  startDate: Date;
  endDate?: Date;
  targetAudience?: any;
  projectId?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CampaignMetrics {
  id: number;
  campaignId: number;
  impressions: number;
  clicks: number;
  conversions: number;
  cost: number;
  ctr: number;
  cpc: number;
  cpm: number;
  recordedAt: Date;
}
