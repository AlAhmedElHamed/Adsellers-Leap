import { api } from "encore.dev/api";
import { Query } from "encore.dev/api";
import { automationDB } from "./db";
import { campaignsDB } from "../campaigns/db";
import { campaigns } from "~encore/clients";
import type { AutomationRule, AutomationCondition, AutomationAction, ExecutionResult } from "./types";
import type { Campaign } from "../campaigns/types";

export interface ExecuteRulesResponse {
  rulesExecuted: number;
  actionsPerformed: number;
  results: ExecutionResult[];
}

// Executes all enabled automation rules and performs actions based on conditions.
export const executeRules = api<void, ExecuteRulesResponse>(
  { expose: true, method: "POST", path: "/automation/execute" },
  async () => {
    const rules = await automationDB.queryAll<AutomationRule>`
      SELECT id, name, description, campaign_id as "campaignId", rule_type as "ruleType", 
             conditions, actions, enabled, last_executed as "lastExecuted", 
             created_at as "createdAt", updated_at as "updatedAt"
      FROM automation_rules 
      WHERE enabled = true
      ORDER BY created_at ASC
    `;
    
    const results: ExecutionResult[] = [];
    let actionsPerformed = 0;
    
    for (const rule of rules) {
      try {
        const result = await executeRule(rule);
        results.push(result);
        actionsPerformed += result.actionsExecuted;
        
        // Update last executed timestamp
        await automationDB.exec`
          UPDATE automation_rules 
          SET last_executed = NOW()
          WHERE id = ${rule.id}
        `;
      } catch (error) {
        console.error(`Failed to execute rule ${rule.id}:`, error);
        results.push({
          ruleId: rule.id,
          ruleName: rule.name,
          success: false,
          error: error instanceof Error ? error.message : "Unknown error",
          actionsExecuted: 0,
          executedAt: new Date()
        });
      }
    }
    
    return {
      rulesExecuted: rules.length,
      actionsPerformed,
      results
    };
  }
);

async function executeRule(rule: AutomationRule): Promise<ExecutionResult> {
  const result: ExecutionResult = {
    ruleId: rule.id,
    ruleName: rule.name,
    success: false,
    actionsExecuted: 0,
    executedAt: new Date()
  };
  
  try {
    // Get campaigns to evaluate
    let campaignsToEvaluate: Campaign[] = [];
    
    if (rule.campaignId) {
      // Rule applies to specific campaign
      const campaign = await campaignsDB.queryRow<Campaign>`
        SELECT id, name, platform, status, budget, spent, start_date as "startDate", end_date as "endDate", 
               target_audience as "targetAudience", created_at as "createdAt", updated_at as "updatedAt"
        FROM campaigns 
        WHERE id = ${rule.campaignId}
      `;
      if (campaign) {
        campaignsToEvaluate = [campaign];
      }
    } else {
      // Rule applies to all active campaigns
      campaignsToEvaluate = await campaignsDB.queryAll<Campaign>`
        SELECT id, name, platform, status, budget, spent, start_date as "startDate", end_date as "endDate", 
               target_audience as "targetAudience", created_at as "createdAt", updated_at as "updatedAt"
        FROM campaigns 
        WHERE status = 'active'
      `;
    }
    
    for (const campaign of campaignsToEvaluate) {
      // Get campaign metrics for evaluation
      const metrics = await campaignsDB.queryRow<{
        impressions: number;
        clicks: number;
        conversions: number;
        cost: number;
        ctr: number;
        cpc: number;
        cpm: number;
      }>`
        SELECT 
          COALESCE(SUM(impressions), 0)::BIGINT as impressions,
          COALESCE(SUM(clicks), 0)::BIGINT as clicks,
          COALESCE(SUM(conversions), 0)::BIGINT as conversions,
          COALESCE(SUM(cost), 0)::DOUBLE PRECISION as cost,
          COALESCE(AVG(NULLIF(ctr, 0)), 0)::DOUBLE PRECISION as ctr,
          COALESCE(AVG(NULLIF(cpc, 0)), 0)::DOUBLE PRECISION as cpc,
          COALESCE(AVG(NULLIF(cpm, 0)), 0)::DOUBLE PRECISION as cpm
        FROM campaign_metrics
        WHERE campaign_id = ${campaign.id}
          AND recorded_at >= NOW() - INTERVAL '24 hours'
      `;
      
      if (!metrics) continue;
      
      // Evaluate conditions
      const conditionsMet = evaluateConditions(rule.conditions, campaign, metrics);
      
      if (conditionsMet) {
        // Execute actions
        for (const action of rule.actions) {
          await executeAction(action, campaign, metrics);
          result.actionsExecuted++;
        }
      }
    }
    
    result.success = true;
  } catch (error) {
    result.error = error instanceof Error ? error.message : "Unknown error";
  }
  
  return result;
}

function evaluateConditions(
  conditions: AutomationCondition[], 
  campaign: Campaign, 
  metrics: any
): boolean {
  if (conditions.length === 0) return false;
  
  for (const condition of conditions) {
    let value: number;
    
    switch (condition.metric) {
      case "ctr":
        value = metrics.ctr * 100; // Convert to percentage
        break;
      case "cpc":
        value = metrics.cpc;
        break;
      case "cpm":
        value = metrics.cpm;
        break;
      case "conversion_rate":
        value = metrics.clicks > 0 ? (metrics.conversions / metrics.clicks) * 100 : 0;
        break;
      case "budget_utilization":
        value = campaign.budget > 0 ? (campaign.spent / campaign.budget) * 100 : 0;
        break;
      case "spend_velocity":
        // Calculate daily spend rate
        value = metrics.cost;
        break;
      case "cost_per_conversion":
        value = metrics.conversions > 0 ? metrics.cost / metrics.conversions : 0;
        break;
      default:
        continue;
    }
    
    const conditionMet = evaluateCondition(value, condition.operator, condition.threshold);
    
    if (!conditionMet) {
      return false; // All conditions must be met (AND logic)
    }
  }
  
  return true;
}

function evaluateCondition(value: number, operator: string, threshold: number): boolean {
  switch (operator) {
    case "greater_than":
      return value > threshold;
    case "less_than":
      return value < threshold;
    case "greater_than_or_equal":
      return value >= threshold;
    case "less_than_or_equal":
      return value <= threshold;
    case "equals":
      return Math.abs(value - threshold) < 0.01; // Allow for floating point precision
    default:
      return false;
  }
}

async function executeAction(action: AutomationAction, campaign: Campaign, metrics: any): Promise<void> {
  switch (action.type) {
    case "pause_campaign":
      await campaigns.update({
        id: campaign.id,
        status: "paused"
      });
      break;
      
    case "resume_campaign":
      await campaigns.update({
        id: campaign.id,
        status: "active"
      });
      break;
      
    case "adjust_budget":
      let newBudget = campaign.budget;
      
      if (action.parameters.adjustment_type === "percentage") {
        const percentage = action.parameters.value / 100;
        newBudget = campaign.budget * (1 + percentage);
      } else if (action.parameters.adjustment_type === "fixed") {
        newBudget = campaign.budget + action.parameters.value;
      } else if (action.parameters.adjustment_type === "set") {
        newBudget = action.parameters.value;
      }
      
      // Ensure budget doesn't go below minimum or above maximum
      const minBudget = action.parameters.min_budget || 10;
      const maxBudget = action.parameters.max_budget || campaign.budget * 5;
      newBudget = Math.max(minBudget, Math.min(maxBudget, newBudget));
      
      await campaigns.update({
        id: campaign.id,
        budget: newBudget
      });
      break;
      
    case "send_notification":
      // This would integrate with the notifications service
      // For now, we'll just log the notification
      console.log(`Automation notification for campaign ${campaign.id}: ${action.parameters.message}`);
      break;
      
    default:
      console.warn(`Unknown action type: ${action.type}`);
  }
}

export interface GetExecutionHistoryRequest {
  ruleId?: Query<number>;
  limit?: Query<number>;
  offset?: Query<number>;
}

export interface GetExecutionHistoryResponse {
  executions: ExecutionResult[];
  total: number;
}

// Retrieves execution history for automation rules.
export const getExecutionHistory = api<GetExecutionHistoryRequest, GetExecutionHistoryResponse>(
  { expose: true, method: "GET", path: "/automation/executions" },
  async (req) => {
    const limit = req.limit || 50;
    const offset = req.offset || 0;
    
    let whereClause = "";
    const params: any[] = [];
    let paramIndex = 1;
    
    if (req.ruleId) {
      whereClause += `WHERE rule_id = $${paramIndex}`;
      params.push(req.ruleId);
      paramIndex++;
    }
    
    const executions = await automationDB.rawQueryAll<ExecutionResult>(
      `SELECT rule_id as "ruleId", rule_name as "ruleName", success, error, 
              actions_executed as "actionsExecuted", executed_at as "executedAt"
       FROM automation_executions ${whereClause}
       ORDER BY executed_at DESC
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      ...params, limit, offset
    );
    
    const totalResult = await automationDB.rawQueryRow<{ count: number }>(
      `SELECT COUNT(*) as count FROM automation_executions ${whereClause}`,
      ...params
    );
    
    return {
      executions,
      total: totalResult?.count || 0
    };
  }
);
