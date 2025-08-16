import { api } from "encore.dev/api";
import type { CampaignPlatform } from "../campaigns/types";

export interface GenerateCampaignRequest {
  goal: string;
  audienceDescription: string;
  budget: number;
  platform: CampaignPlatform;
}

export interface GenerateCampaignResponse {
  name: string;
  targetAudience: {
    ageRange: string;
    interests: string[];
    location: string;
  };
  adCopySuggestions: {
    headline: string;
    body: string;
  }[];
}

// Generates a campaign structure using AI.
export const generateCampaign = api<GenerateCampaignRequest, GenerateCampaignResponse>(
  { expose: true, method: "POST", path: "/ai/generate-campaign" },
  async (req) => {
    // Mock AI generation
    const name = `AI Campaign for ${req.goal} on ${req.platform}`;
    const targetAudience = {
      ageRange: "25-45",
      interests: ["technology", "marketing", req.goal.toLowerCase()],
      location: "United States",
    };
    const adCopySuggestions = [
      {
        headline: `Achieve Your ${req.goal} Goals!`,
        body: `Based on your audience description: "${req.audienceDescription}", we can help you succeed.`,
      },
      {
        headline: `Unlock ${req.goal} with Our Solution`,
        body: `Tailored for audiences interested in technology and marketing.`,
      },
    ];

    return {
      name,
      targetAudience,
      adCopySuggestions,
    };
  }
);
