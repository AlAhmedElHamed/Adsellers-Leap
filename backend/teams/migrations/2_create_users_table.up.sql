CREATE TABLE users (
  id VARCHAR(255) PRIMARY KEY DEFAULT gen_random_uuid()::text,
  email VARCHAR(255) NOT NULL UNIQUE,
  name VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'media_buyer',
  status VARCHAR(20) NOT NULL DEFAULT 'active',
  team_id VARCHAR(255),
  client_ids JSONB DEFAULT '[]'::jsonb,
  permissions JSONB NOT NULL DEFAULT '{
    "canManageTeam": false,
    "canManageClients": false,
    "canCreateCampaigns": true,
    "canEditCampaigns": true,
    "canDeleteCampaigns": false,
    "canUseAI": true,
    "canAccessSupport": true,
    "canViewAnalytics": true,
    "canManageLeads": true,
    "canViewReports": true,
    "canManageAutomation": false
  }'::jsonb,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_team_id ON users(team_id);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_status ON users(status);
