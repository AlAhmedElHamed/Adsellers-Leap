import { api, APIError } from "encore.dev/api";
import { Query } from "encore.dev/api";
import { automationDB } from "./db";
import type { AutomationRule, AutomationRuleType, AutomationCondition, AutomationAction } from "./types";

export interface CreateAutomationRuleRequest {
  name: string;
  description?: string;
  campaignId?: number;
  ruleType: AutomationRuleType;
  conditions: AutomationCondition[];
  actions: AutomationAction[];
  enabled: boolean;
}

export interface ListAutomationRulesRequest {
  campaignId?: Query<number>;
  ruleType?: Query<AutomationRuleType>;
  enabled?: Query<boolean>;
  limit?: Query<number>;
  offset?: Query<number>;
}

export interface ListAutomationRulesResponse {
  rules: AutomationRule[];
  total: number;
}

export interface UpdateAutomationRuleRequest {
  id: number;
  name?: string;
  description?: string;
  conditions?: AutomationCondition[];
  actions?: AutomationAction[];
  enabled?: boolean;
}

// Creates a new automation rule.
export const createRule = api<CreateAutomationRuleRequest, AutomationRule>(
  { expose: true, method: "POST", path: "/automation/rules" },
  async (req) => {
    const rule = await automationDB.queryRow<AutomationRule>`
      INSERT INTO automation_rules (name, description, campaign_id, rule_type, conditions, actions, enabled)
      VALUES (${req.name}, ${req.description || null}, ${req.campaignId || null}, ${req.ruleType}, 
              ${JSON.stringify(req.conditions)}, ${JSON.stringify(req.actions)}, ${req.enabled})
      RETURNING id, name, description, campaign_id as "campaignId", rule_type as "ruleType", 
                conditions, actions, enabled, last_executed as "lastExecuted", 
                created_at as "createdAt", updated_at as "updatedAt"
    `;
    
    if (!rule) {
      throw APIError.internal("failed to create automation rule");
    }
    
    return rule;
  }
);

// Retrieves automation rules with optional filtering.
export const listRules = api<ListAutomationRulesRequest, ListAutomationRulesResponse>(
  { expose: true, method: "GET", path: "/automation/rules" },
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
    
    if (req.ruleType) {
      whereClause += whereClause ? ` AND rule_type = $${paramIndex}` : `WHERE rule_type = $${paramIndex}`;
      params.push(req.ruleType);
      paramIndex++;
    }
    
    if (req.enabled !== undefined) {
      whereClause += whereClause ? ` AND enabled = $${paramIndex}` : `WHERE enabled = $${paramIndex}`;
      params.push(req.enabled);
      paramIndex++;
    }
    
    const rules = await automationDB.rawQueryAll<AutomationRule>(
      `SELECT id, name, description, campaign_id as "campaignId", rule_type as "ruleType", 
              conditions, actions, enabled, last_executed as "lastExecuted", 
              created_at as "createdAt", updated_at as "updatedAt"
       FROM automation_rules ${whereClause}
       ORDER BY created_at DESC
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      ...params, limit, offset
    );
    
    const totalResult = await automationDB.rawQueryRow<{ count: number }>(
      `SELECT COUNT(*) as count FROM automation_rules ${whereClause}`,
      ...params
    );
    
    return {
      rules,
      total: totalResult?.count || 0
    };
  }
);

// Updates an existing automation rule.
export const updateRule = api<UpdateAutomationRuleRequest, AutomationRule>(
  { expose: true, method: "PUT", path: "/automation/rules/:id" },
  async (req) => {
    const updates: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;
    
    if (req.name !== undefined) {
      updates.push(`name = $${paramIndex}`);
      params.push(req.name);
      paramIndex++;
    }
    
    if (req.description !== undefined) {
      updates.push(`description = $${paramIndex}`);
      params.push(req.description);
      paramIndex++;
    }
    
    if (req.conditions !== undefined) {
      updates.push(`conditions = $${paramIndex}`);
      params.push(JSON.stringify(req.conditions));
      paramIndex++;
    }
    
    if (req.actions !== undefined) {
      updates.push(`actions = $${paramIndex}`);
      params.push(JSON.stringify(req.actions));
      paramIndex++;
    }
    
    if (req.enabled !== undefined) {
      updates.push(`enabled = $${paramIndex}`);
      params.push(req.enabled);
      paramIndex++;
    }
    
    if (updates.length === 0) {
      throw APIError.invalidArgument("no fields to update");
    }
    
    updates.push(`updated_at = NOW()`);
    
    const rule = await automationDB.rawQueryRow<AutomationRule>(
      `UPDATE automation_rules 
       SET ${updates.join(", ")}
       WHERE id = $${paramIndex}
       RETURNING id, name, description, campaign_id as "campaignId", rule_type as "ruleType", 
                 conditions, actions, enabled, last_executed as "lastExecuted", 
                 created_at as "createdAt", updated_at as "updatedAt"`,
      ...params, req.id
    );
    
    if (!rule) {
      throw APIError.notFound("automation rule not found");
    }
    
    return rule;
  }
);

export interface DeleteAutomationRuleRequest {
  id: number;
}

// Deletes an automation rule.
export const deleteRule = api<DeleteAutomationRuleRequest, void>(
  { expose: true, method: "DELETE", path: "/automation/rules/:id" },
  async (req) => {
    const result = await automationDB.queryRow<{ count: number }>`
      DELETE FROM automation_rules WHERE id = ${req.id}
      RETURNING 1 as count
    `;
    
    if (!result) {
      throw APIError.notFound("automation rule not found");
    }
  }
);
