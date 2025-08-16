import { api } from "encore.dev/api";
import { campaignsDB } from "../campaigns/db";
import { aiDB } from "./db";
import type { Campaign } from "../campaigns/types";
import type { PerformanceAnalysis, OptimizationRecommendation } from "./types";
import { model } from "./client";

export interface AnalyzeCampaignRequest {
  campaignId: number;
}

export interface AnalyzeCampaignResponse {
  analysis: PerformanceAnalysis;
  recommendations: OptimizationRecommendation[];
}

// Analyzes campaign performance and generates AI-powered optimization recommendations.
export const analyzeCampaign = api<AnalyzeCampaignRequest, AnalyzeCampaignResponse>(
  { expose: true, method: "POST", path: "/ai/analyze/:campaignId" },
  async (req) => {
    // Get campaign data
    const campaign = await campaignsDB.queryRow<Campaign>`
      SELECT id, name, platform, status, budget, spent, start_date as "startDate", end_date as "endDate", 
             target_audience as "targetAudience", created_at as "createdAt", updated_at as "updatedAt"
      FROM campaigns 
      WHERE id = ${req.campaignId}
    `;
    
    if (!campaign) {
      throw new Error("Campaign not found");
    }
    
    // Get campaign metrics
    const metrics = await campaignsDB.queryAll<{
      impressions: number;
      clicks: number;
      conversions: number;
      cost: number;
      ctr: number;
      cpc: number;
      cpm: number;
      recordedAt: Date;
    }>`
      SELECT 
        impressions::BIGINT,
        clicks::BIGINT,
        conversions::BIGINT,
        cost::DOUBLE PRECISION,
        ctr::DOUBLE PRECISION,
        cpc::DOUBLE PRECISION,
        cpm::DOUBLE PRECISION,
        recorded_at as "recordedAt"
      FROM campaign_metrics
      WHERE campaign_id = ${req.campaignId}
      ORDER BY recorded_at DESC
      LIMIT 30
    `;
    
    // Perform AI analysis
    const analysis = await performPerformanceAnalysis(campaign, metrics);
    
    // Generate recommendations
    const recommendations = await generateRecommendations(campaign, analysis, metrics);
    
    // Store recommendations in database
    for (const rec of recommendations) {
      await aiDB.exec`
        INSERT INTO optimization_recommendations 
        (campaign_id, type, category, title, description, impact_score, confidence_score, data_points, recommendations)
        VALUES (${rec.campaignId}, ${rec.type}, ${rec.category}, ${rec.title}, ${rec.description}, 
                ${rec.impactScore}, ${rec.confidenceScore}, ${JSON.stringify(rec.dataPoints)}, 
                ${JSON.stringify(rec.recommendations)})
      `;
    }
    
    return {
      analysis,
      recommendations
    };
  }
);

async function performPerformanceAnalysis(
  campaign: Campaign, 
  metrics: any[]
): Promise<PerformanceAnalysis> {
  if (metrics.length === 0) {
    // Handle case with no metrics data
    return {
      campaignId: campaign.id,
      performanceScore: 0,
      trends: { ctr: 0, cpc: 0, conversionRate: 0, costPerConversion: 0 },
      benchmarks: { industryAvgCtr: 0, industryAvgCpc: 0, industryAvgConversionRate: 0 },
      issues: ["No performance data available"],
      opportunities: ["Start collecting performance data"]
    };
  }

  const prompt = `
    Analyze the performance of the following marketing campaign based on its data and recent metrics.
    Return the response as a JSON object matching this TypeScript interface:
    interface PerformanceAnalysis {
      campaignId: number;
      performanceScore: number; // A score from 0-100 representing overall performance.
      trends: {
        ctr: number; // Click-through rate
        cpc: number; // Cost per click
        conversionRate: number;
        costPerConversion: number;
      };
      benchmarks: {
        industryAvgCtr: number;
        industryAvgCpc: number;
        industryAvgConversionRate: number;
      };
      issues: string[]; // A list of identified problems or areas for improvement.
      opportunities: string[]; // A list of potential opportunities for growth or optimization.
    }

    Campaign Data:
    ${JSON.stringify(campaign, null, 2)}

    Recent Performance Metrics (last 30 data points):
    ${JSON.stringify(metrics, null, 2)}

    Analysis Instructions:
    1.  Calculate the key trend metrics (CTR, CPC, Conversion Rate, Cost Per Conversion) from the provided metrics data.
    2.  Provide realistic industry benchmarks for the campaign's platform (${campaign.platform}).
    3.  Based on the trends and benchmarks, calculate a performance score from 0 to 100.
    4.  Identify key issues (e.g., low CTR, high CPC) and opportunities (e.g., high-performing metric to double down on).
    5.  Ensure the output is a raw JSON object without any markdown formatting.
  `;

  const result = await model.generateContent(prompt);
  const response = await result.response;
  const text = response.text();

  try {
    const cleanedText = text.replace(/```json/g, "").replace(/```/g, "").trim();
    const analysisData = JSON.parse(cleanedText);
    // Ensure campaignId is correct
    analysisData.campaignId = campaign.id;
    return analysisData;
  } catch (e) {
    console.error("Failed to parse Gemini response for performance analysis:", e, "Raw text:", text);
    throw new Error("Failed to perform analysis from AI response.");
  }
}

async function generateRecommendations(
  campaign: Campaign,
  analysis: PerformanceAnalysis,
  metrics: any[]
): Promise<OptimizationRecommendation[]> {
  const prompt = `
    Based on the provided campaign data, performance analysis, and recent metrics, generate a list of actionable optimization recommendations.
    Return the response as a JSON array of objects, where each object matches this TypeScript interface:
    interface OptimizationRecommendation {
      id: number; // Use 0 for new recommendations
      campaignId: number;
      type: "budget" | "audience" | "creative" | "bidding" | "timing";
      category: "performance" | "cost" | "reach" | "conversion";
      title: string;
      description: string;
      impactScore: number; // Estimated impact on performance (0-100)
      confidenceScore: number; // Confidence in the recommendation (0-100)
      dataPoints: any; // JSON object with relevant data points supporting the recommendation
      recommendations: any; // JSON object with specific, actionable steps
      status: "pending" | "applied" | "dismissed" | "expired"; // Use "pending"
      createdAt: Date; // Use current date
      updatedAt: Date; // Use current date
    }

    Campaign Data:
    ${JSON.stringify(campaign, null, 2)}

    Performance Analysis:
    ${JSON.stringify(analysis, null, 2)}

    Recent Performance Metrics:
    ${JSON.stringify(metrics, null, 2)}

    Generation Instructions:
    1.  Generate 2-4 diverse and actionable recommendations based on the 'issues' and 'opportunities' in the analysis.
    2.  For each recommendation, provide a clear title, description, type, and category.
    3.  Estimate an impact and confidence score for each recommendation.
    4.  Populate 'dataPoints' with the key metrics that justify the recommendation.
    5.  Populate 'recommendations' with concrete, actionable steps. For example, for a 'budget' recommendation, suggest a new budget amount. For 'creative', suggest new headlines or images.
    6.  Set 'id' to 0, 'status' to "pending", and 'createdAt'/'updatedAt' to the current date.
    7.  Ensure the output is a raw JSON array without any markdown formatting.
  `;

  const result = await model.generateContent(prompt);
  const response = await result.response;
  const text = response.text();

  try {
    const cleanedText = text.replace(/```json/g, "").replace(/```/g, "").trim();
    const recommendationsData: OptimizationRecommendation[] = JSON.parse(cleanedText);
    
    // Post-process to ensure data integrity
    return recommendationsData.map(rec => ({
      ...rec,
      id: 0, // Ensure ID is 0 for new recommendations
      campaignId: campaign.id,
      status: "pending",
      createdAt: new Date(),
      updatedAt: new Date(),
    }));
  } catch (e) {
    console.error("Failed to parse Gemini response for recommendations:", e, "Raw text:", text);
    throw new Error("Failed to generate recommendations from AI response.");
  }
}
