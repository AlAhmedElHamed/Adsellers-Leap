CREATE TABLE automation_executions (
  id BIGSERIAL PRIMARY KEY,
  rule_id BIGINT NOT NULL REFERENCES automation_rules(id) ON DELETE CASCADE,
  rule_name VARCHAR(255) NOT NULL,
  success BOOLEAN NOT NULL,
  error TEXT,
  actions_executed INTEGER NOT NULL DEFAULT 0,
  executed_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_automation_executions_rule_id ON automation_executions(rule_id);
CREATE INDEX idx_automation_executions_executed_at ON automation_executions(executed_at);
CREATE INDEX idx_automation_executions_success ON automation_executions(success);
