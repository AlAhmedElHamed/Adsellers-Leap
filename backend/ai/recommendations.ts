import { api } from "encore.dev/api";
import { Query } from "encore.dev/api";
import { aiDB } from "./db";
import type { OptimizationRecommendation, OptimizationType, OptimizationStatus } from "./types";

export interface ListRecommendationsRequest {
  campaignId?: Query<number>;
  type?: Query<OptimizationType>;
  status?: Query<OptimizationStatus>;
  limit?: Query<number>;
  offset?: Query<number>;
}

export interface ListRecommendationsResponse {
  recommendations: OptimizationRecommendation[];
  total: number;
}

export interface UpdateRecommendationRequest {
  id: number;
  status: OptimizationStatus;
}

// Retrieves optimization recommendations with optional filtering.
export const listRecommendations = api<ListRecommendationsRequest, ListRecommendationsResponse>(
  { expose: true, method: "GET", path: "/ai/recommendations" },
  async (req) => {
    const limit = req.limit || 50;
    const offset = req.offset || 0;
    
    let whereClause = "";
    const params: any[] = [];
    let paramIndex = 1;
    
    if (req.campaignId) {
      whereClause += `WHERE campaign_id = $${paramIndex}`;
      params.push(req.campaignId);
      paramIndex++;
    }
    
    if (req.type) {
      whereClause += whereClause ? ` AND type = $${paramIndex}` : `WHERE type = $${paramIndex}`;
      params.push(req.type);
      paramIndex++;
    }
    
    if (req.status) {
      whereClause += whereClause ? ` AND status = $${paramIndex}` : `WHERE status = $${paramIndex}`;
      params.push(req.status);
      paramIndex++;
    }
    
    const recommendations = await aiDB.rawQueryAll<OptimizationRecommendation>(
      `SELECT id, campaign_id as "campaignId", type, category, title, description, 
              impact_score as "impactScore", confidence_score as "confidenceScore", 
              data_points as "dataPoints", recommendations, status, 
              created_at as "createdAt", updated_at as "updatedAt"
       FROM optimization_recommendations ${whereClause}
       ORDER BY impact_score DESC, created_at DESC
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      ...params, limit, offset
    );
    
    const totalResult = await aiDB.rawQueryRow<{ count: number }>(
      `SELECT COUNT(*) as count FROM optimization_recommendations ${whereClause}`,
      ...params
    );
    
    return {
      recommendations,
      total: totalResult?.count || 0
    };
  }
);

// Updates the status of an optimization recommendation.
export const updateRecommendation = api<UpdateRecommendationRequest, OptimizationRecommendation>(
  { expose: true, method: "PUT", path: "/ai/recommendations/:id" },
  async (req) => {
    const recommendation = await aiDB.rawQueryRow<OptimizationRecommendation>(
      `UPDATE optimization_recommendations 
       SET status = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING id, campaign_id as "campaignId", type, category, title, description, 
                 impact_score as "impactScore", confidence_score as "confidenceScore", 
                 data_points as "dataPoints", recommendations, status, 
                 created_at as "createdAt", updated_at as "updatedAt"`,
      req.status, req.id
    );
    
    if (!recommendation) {
      throw new Error("Recommendation not found");
    }
    
    return recommendation;
  }
);

export interface GetRecommendationRequest {
  id: number;
}

// Retrieves a specific optimization recommendation by ID.
export const getRecommendation = api<GetRecommendationRequest, OptimizationRecommendation>(
  { expose: true, method: "GET", path: "/ai/recommendations/:id" },
  async (req) => {
    const recommendation = await aiDB.queryRow<OptimizationRecommendation>`
      SELECT id, campaign_id as "campaignId", type, category, title, description, 
             impact_score as "impactScore", confidence_score as "confidenceScore", 
             data_points as "dataPoints", recommendations, status, 
             created_at as "createdAt", updated_at as "updatedAt"
      FROM optimization_recommendations
      WHERE id = ${req.id}
    `;
    
    if (!recommendation) {
      throw new Error("Recommendation not found");
    }
    
    return recommendation;
  }
);
