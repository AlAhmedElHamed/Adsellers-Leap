CREATE TABLE teams (
  id VARCHAR(255) PRIMARY KEY DEFAULT gen_random_uuid()::text,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  owner_id VARCHAR(255) NOT NULL,
  member_count INTEGER NOT NULL DEFAULT 1,
  plan_type VARCHAR(50) NOT NULL DEFAULT 'starter',
  plan_limits JSONB NOT NULL DEFAULT '{
    "maxTeamMembers": 5,
    "maxClients": 3,
    "maxCampaigns": 10,
    "maxMonthlySpend": 10000,
    "aiCreditsPerMonth": 100,
    "supportLevel": "basic",
    "features": ["basic_analytics", "campaign_management", "lead_tracking"]
  }'::jsonb,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_teams_owner_id ON teams(owner_id);
CREATE INDEX idx_teams_plan_type ON teams(plan_type);
CREATE INDEX idx_teams_created_at ON teams(created_at);
