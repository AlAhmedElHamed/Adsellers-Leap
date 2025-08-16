import { api } from "encore.dev/api";
import type { CampaignPlatform } from "../campaigns/types";
import { model } from "./client";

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
    const prompt = `
      Generate a marketing campaign structure for the following requirements.
      Return the response as a JSON object matching this TypeScript interface:
      interface GenerateCampaignResponse {
        name: string;
        targetAudience: {
          ageRange: string; // e.g., "25-45"
          interests: string[];
          location: string;
        };
        adCopySuggestions: {
          headline: string;
          body: string;
        }[];
      }

      Campaign Details:
      - Goal: ${req.goal}
      - Audience: ${req.audienceDescription}
      - Budget: $${req.budget}
      - Platform: ${req.platform}

      Provide a creative and relevant campaign name.
      The target audience should be specific and well-defined.
      Provide at least 2 ad copy suggestions with a headline and body.
      Do not include any markdown formatting, just the raw JSON object.
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    try {
      // The model sometimes wraps the JSON in ```json ... ```, so we need to clean it.
      const cleanedText = text.replace(/```json/g, "").replace(/```/g, "").trim();
      const campaignData = JSON.parse(cleanedText);
      return campaignData;
    } catch (e) {
      console.error("Failed to parse Gemini response:", e, "Raw text:", text);
      throw new Error("Failed to generate campaign structure from AI response.");
    }
  }
);
