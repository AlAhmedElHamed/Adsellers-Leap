export type AutomationRuleType = "performance" | "budget" | "schedule" | "custom";

export type AutomationMetric = 
  | "ctr" 
  | "cpc" 
  | "cpm" 
  | "conversion_rate" 
  | "budget_utilization" 
  | "spend_velocity" 
  | "cost_per_conversion";

export type AutomationOperator = 
  | "greater_than" 
  | "less_than" 
  | "greater_than_or_equal" 
  | "less_than_or_equal" 
  | "equals";

export type AutomationActionType = 
  | "pause_campaign" 
  | "resume_campaign" 
  | "adjust_budget" 
  | "send_notification";

export interface AutomationCondition {
  metric: AutomationMetric;
  operator: AutomationOperator;
  threshold: number;
  timeframe?: string; // e.g., "24h", "7d", "30d"
}

export interface AutomationActionParameters {
  adjustment_type?: "percentage" | "fixed" | "set";
  value?: number;
  min_budget?: number;
  max_budget?: number;
  message?: string;
}

export interface AutomationAction {
  type: AutomationActionType;
  parameters: AutomationActionParameters;
}

export interface AutomationRule {
  id: number;
  name: string;
  description?: string;
  campaignId?: number;
  ruleType: AutomationRuleType;
  conditions: AutomationCondition[];
  actions: AutomationAction[];
  enabled: boolean;
  lastExecuted?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface ExecutionResult {
  ruleId: number;
  ruleName: string;
  success: boolean;
  error?: string;
  actionsExecuted: number;
  executedAt: Date;
}
