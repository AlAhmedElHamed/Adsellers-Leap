export type LeadStatus = "new" | "contacted" | "qualified" | "converted" | "lost";
export type LeadSource = "facebook" | "google" | "tiktok" | "snapchat" | "linkedin" | "organic" | "referral";

export interface Lead {
  id: number;
  campaignId?: number;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  source: LeadSource;
  status: LeadStatus;
  qualityScore: number;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}
