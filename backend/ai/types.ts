export type OptimizationType = "budget" | "audience" | "creative" | "bidding" | "timing";
export type OptimizationCategory = "performance" | "cost" | "reach" | "conversion";
export type OptimizationStatus = "pending" | "applied" | "dismissed" | "expired";

export interface OptimizationRecommendation {
  id: number;
  campaignId: number;
  type: OptimizationType;
  category: OptimizationCategory;
  title: string;
  description: string;
  impactScore: number;
  confidenceScore: number;
  dataPoints: any;
  recommendations: any;
  status: OptimizationStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface PerformanceAnalysis {
  campaignId: number;
  performanceScore: number;
  trends: {
    ctr: number;
    cpc: number;
    conversionRate: number;
    costPerConversion: number;
  };
  benchmarks: {
    industryAvgCtr: number;
    industryAvgCpc: number;
    industryAvgConversionRate: number;
  };
  issues: string[];
  opportunities: string[];
}

export interface BudgetRecommendation {
  currentBudget: number;
  recommendedBudget: number;
  reason: string;
  expectedImpact: string;
  reallocationSuggestions?: Array<{
    from: string;
    to: string;
    amount: number;
    reason: string;
  }>;
}

export interface AudienceRecommendation {
  currentAudience: any;
  recommendedChanges: Array<{
    type: "add" | "remove" | "adjust";
    target: string;
    value: any;
    reason: string;
  }>;
  expectedImpact: string;
}

export interface CreativeRecommendation {
  currentCreatives: any;
  recommendations: Array<{
    type: "headline" | "description" | "image" | "video" | "cta";
    suggestion: string;
    reason: string;
    priority: "high" | "medium" | "low";
  }>;
  testingSuggestions: string[];
}
