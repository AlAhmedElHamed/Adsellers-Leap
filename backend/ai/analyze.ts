import { api } from "encore.dev/api";
import { campaignsDB } from "../campaigns/db";
import { aiDB } from "./db";
import type { Campaign } from "../campaigns/types";
import type { PerformanceAnalysis, OptimizationRecommendation } from "./types";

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
    return {
      campaignId: campaign.id,
      performanceScore: 0,
      trends: {
        ctr: 0,
        cpc: 0,
        conversionRate: 0,
        costPerConversion: 0
      },
      benchmarks: {
        industryAvgCtr: 0.02,
        industryAvgCpc: 1.5,
        industryAvgConversionRate: 0.03
      },
      issues: ["No performance data available"],
      opportunities: ["Start collecting performance data"]
    };
  }
  
  // Calculate trends
  const totalImpressions = metrics.reduce((sum, m) => sum + m.impressions, 0);
  const totalClicks = metrics.reduce((sum, m) => sum + m.clicks, 0);
  const totalConversions = metrics.reduce((sum, m) => sum + m.conversions, 0);
  const totalCost = metrics.reduce((sum, m) => sum + m.cost, 0);
  
  const avgCtr = totalImpressions > 0 ? totalClicks / totalImpressions : 0;
  const avgCpc = totalClicks > 0 ? totalCost / totalClicks : 0;
  const conversionRate = totalClicks > 0 ? totalConversions / totalClicks : 0;
  const costPerConversion = totalConversions > 0 ? totalCost / totalConversions : 0;
  
  // Industry benchmarks (simplified - in real implementation, these would come from external data)
  const benchmarks = {
    industryAvgCtr: getPlatformBenchmark(campaign.platform, "ctr"),
    industryAvgCpc: getPlatformBenchmark(campaign.platform, "cpc"),
    industryAvgConversionRate: getPlatformBenchmark(campaign.platform, "conversion_rate")
  };
  
  // Identify issues and opportunities
  const issues: string[] = [];
  const opportunities: string[] = [];
  
  if (avgCtr < benchmarks.industryAvgCtr * 0.8) {
    issues.push("Click-through rate is below industry average");
  }
  
  if (avgCpc > benchmarks.industryAvgCpc * 1.2) {
    issues.push("Cost per click is above industry average");
  }
  
  if (conversionRate < benchmarks.industryAvgConversionRate * 0.8) {
    issues.push("Conversion rate is below industry average");
  }
  
  if (campaign.spent / campaign.budget > 0.8) {
    issues.push("Budget utilization is high");
  }
  
  if (avgCtr > benchmarks.industryAvgCtr) {
    opportunities.push("Strong CTR performance - consider increasing budget");
  }
  
  if (conversionRate > benchmarks.industryAvgConversionRate) {
    opportunities.push("Good conversion rate - optimize for scale");
  }
  
  // Calculate performance score (0-100)
  let performanceScore = 50; // Base score
  
  if (avgCtr >= benchmarks.industryAvgCtr) performanceScore += 15;
  if (avgCpc <= benchmarks.industryAvgCpc) performanceScore += 15;
  if (conversionRate >= benchmarks.industryAvgConversionRate) performanceScore += 20;
  
  performanceScore = Math.min(100, Math.max(0, performanceScore));
  
  return {
    campaignId: campaign.id,
    performanceScore,
    trends: {
      ctr: avgCtr,
      cpc: avgCpc,
      conversionRate,
      costPerConversion
    },
    benchmarks,
    issues,
    opportunities
  };
}

async function generateRecommendations(
  campaign: Campaign,
  analysis: PerformanceAnalysis,
  metrics: any[]
): Promise<OptimizationRecommendation[]> {
  const recommendations: OptimizationRecommendation[] = [];
  
  // Budget recommendations
  if (analysis.performanceScore > 70 && campaign.spent / campaign.budget > 0.7) {
    recommendations.push({
      id: 0,
      campaignId: campaign.id,
      type: "budget",
      category: "performance",
      title: "Increase Budget for High-Performing Campaign",
      description: `This campaign is performing well with a ${analysis.performanceScore}% performance score. Consider increasing the budget to capture more opportunities.`,
      impactScore: 85,
      confidenceScore: 90,
      dataPoints: {
        currentBudget: campaign.budget,
        currentSpent: campaign.spent,
        performanceScore: analysis.performanceScore,
        utilizationRate: campaign.spent / campaign.budget
      },
      recommendations: {
        currentBudget: campaign.budget,
        recommendedBudget: campaign.budget * 1.3,
        reason: "High performance score and budget utilization",
        expectedImpact: "30% increase in conversions with maintained efficiency"
      },
      status: "pending",
      createdAt: new Date(),
      updatedAt: new Date()
    });
  }
  
  // CTR optimization
  if (analysis.trends.ctr < analysis.benchmarks.industryAvgCtr * 0.8) {
    recommendations.push({
      id: 0,
      campaignId: campaign.id,
      type: "creative",
      category: "performance",
      title: "Improve Ad Creative for Better CTR",
      description: `Your CTR of ${(analysis.trends.ctr * 100).toFixed(2)}% is below the industry average of ${(analysis.benchmarks.industryAvgCtr * 100).toFixed(2)}%. Consider testing new ad creatives.`,
      impactScore: 75,
      confidenceScore: 85,
      dataPoints: {
        currentCtr: analysis.trends.ctr,
        industryBenchmark: analysis.benchmarks.industryAvgCtr,
        gap: analysis.benchmarks.industryAvgCtr - analysis.trends.ctr
      },
      recommendations: {
        currentCreatives: {},
        recommendations: [
          {
            type: "headline",
            suggestion: "Test more compelling headlines with emotional triggers",
            reason: "Headlines drive initial attention and click decisions",
            priority: "high"
          },
          {
            type: "image",
            suggestion: "Test brighter, more contrasting images",
            reason: "Visual elements significantly impact CTR",
            priority: "high"
          },
          {
            type: "cta",
            suggestion: "Try action-oriented CTAs like 'Get Started Now' or 'Claim Your Offer'",
            reason: "Strong CTAs can improve click-through rates",
            priority: "medium"
          }
        ],
        testingSuggestions: [
          "Run A/B tests with 3-4 creative variations",
          "Test different value propositions",
          "Experiment with urgency and scarcity messaging"
        ]
      },
      status: "pending",
      createdAt: new Date(),
      updatedAt: new Date()
    });
  }
  
  // CPC optimization
  if (analysis.trends.cpc > analysis.benchmarks.industryAvgCpc * 1.2) {
    recommendations.push({
      id: 0,
      campaignId: campaign.id,
      type: "bidding",
      category: "cost",
      title: "Optimize Bidding Strategy to Reduce CPC",
      description: `Your CPC of $${analysis.trends.cpc.toFixed(2)} is above the industry average of $${analysis.benchmarks.industryAvgCpc.toFixed(2)}. Consider adjusting your bidding strategy.`,
      impactScore: 70,
      confidenceScore: 80,
      dataPoints: {
        currentCpc: analysis.trends.cpc,
        industryBenchmark: analysis.benchmarks.industryAvgCpc,
        overspend: analysis.trends.cpc - analysis.benchmarks.industryAvgCpc
      },
      recommendations: {
        biddingStrategy: "automated",
        targetCpc: analysis.benchmarks.industryAvgCpc * 1.1,
        adjustments: [
          "Switch to automated bidding with target CPA",
          "Refine audience targeting to reduce competition",
          "Adjust ad scheduling to focus on high-performing time slots"
        ]
      },
      status: "pending",
      createdAt: new Date(),
      updatedAt: new Date()
    });
  }
  
  // Audience optimization
  if (analysis.trends.conversionRate < analysis.benchmarks.industryAvgConversionRate * 0.8) {
    recommendations.push({
      id: 0,
      campaignId: campaign.id,
      type: "audience",
      category: "conversion",
      title: "Refine Audience Targeting for Better Conversions",
      description: `Your conversion rate of ${(analysis.trends.conversionRate * 100).toFixed(2)}% is below the industry average. Consider refining your audience targeting.`,
      impactScore: 80,
      confidenceScore: 75,
      dataPoints: {
        currentConversionRate: analysis.trends.conversionRate,
        industryBenchmark: analysis.benchmarks.industryAvgConversionRate,
        gap: analysis.benchmarks.industryAvgConversionRate - analysis.trends.conversionRate
      },
      recommendations: {
        currentAudience: campaign.targetAudience,
        recommendedChanges: [
          {
            type: "add",
            target: "lookalike_audiences",
            value: "1% lookalike based on converters",
            reason: "Lookalike audiences often have higher conversion rates"
          },
          {
            type: "adjust",
            target: "age_range",
            value: "narrow to highest converting age groups",
            reason: "Focus budget on most responsive demographics"
          },
          {
            type: "add",
            target: "interest_targeting",
            value: "purchase intent keywords",
            reason: "Target users showing buying signals"
          }
        ],
        expectedImpact: "15-25% improvement in conversion rate"
      },
      status: "pending",
      createdAt: new Date(),
      updatedAt: new Date()
    });
  }
  
  // Timing optimization
  if (metrics.length >= 7) {
    const dayOfWeekPerformance = analyzeDayOfWeekPerformance(metrics);
    const bestDays = dayOfWeekPerformance.filter(d => d.conversionRate > analysis.trends.conversionRate * 1.2);
    
    if (bestDays.length > 0) {
      recommendations.push({
        id: 0,
        campaignId: campaign.id,
        type: "timing",
        category: "performance",
        title: "Optimize Ad Scheduling for Peak Performance",
        description: `Analysis shows certain days perform significantly better. Consider adjusting your ad schedule to focus on high-performing time periods.`,
        impactScore: 60,
        confidenceScore: 70,
        dataPoints: {
          dayOfWeekPerformance,
          bestPerformingDays: bestDays.map(d => d.day)
        },
        recommendations: {
          schedule: "focus_on_peak_days",
          bestDays: bestDays.map(d => d.day),
          budgetReallocation: "Increase budget on high-performing days by 20-30%"
        },
        status: "pending",
        createdAt: new Date(),
        updatedAt: new Date()
      });
    }
  }
  
  return recommendations;
}

function getPlatformBenchmark(platform: string, metric: string): number {
  // Simplified benchmark data - in real implementation, this would come from industry data
  const benchmarks: Record<string, Record<string, number>> = {
    facebook: {
      ctr: 0.018,
      cpc: 1.72,
      conversion_rate: 0.032
    },
    google: {
      ctr: 0.022,
      cpc: 2.14,
      conversion_rate: 0.038
    },
    tiktok: {
      ctr: 0.025,
      cpc: 1.45,
      conversion_rate: 0.028
    },
    snapchat: {
      ctr: 0.015,
      cpc: 1.89,
      conversion_rate: 0.025
    },
    linkedin: {
      ctr: 0.012,
      cpc: 3.56,
      conversion_rate: 0.045
    }
  };
  
  return benchmarks[platform]?.[metric] || 0.02;
}

function analyzeDayOfWeekPerformance(metrics: any[]): Array<{
  day: string;
  impressions: number;
  clicks: number;
  conversions: number;
  conversionRate: number;
}> {
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const dayData: Record<string, { impressions: number; clicks: number; conversions: number }> = {};
  
  metrics.forEach(metric => {
    const day = dayNames[new Date(metric.recordedAt).getDay()];
    if (!dayData[day]) {
      dayData[day] = { impressions: 0, clicks: 0, conversions: 0 };
    }
    dayData[day].impressions += metric.impressions;
    dayData[day].clicks += metric.clicks;
    dayData[day].conversions += metric.conversions;
  });
  
  return Object.entries(dayData).map(([day, data]) => ({
    day,
    impressions: data.impressions,
    clicks: data.clicks,
    conversions: data.conversions,
    conversionRate: data.clicks > 0 ? data.conversions / data.clicks : 0
  }));
}
