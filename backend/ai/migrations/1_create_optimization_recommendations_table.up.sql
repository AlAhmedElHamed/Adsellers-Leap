CREATE TABLE optimization_recommendations (
  id BIGSERIAL PRIMARY KEY,
  campaign_id BIGINT NOT NULL,
  type VARCHAR(50) NOT NULL,
  category VARCHAR(50) NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  impact_score INTEGER NOT NULL DEFAULT 0,
  confidence_score INTEGER NOT NULL DEFAULT 0,
  data_points JSONB,
  recommendations JSONB,
  status VARCHAR(20) NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_optimization_recommendations_campaign_id ON optimization_recommendations(campaign_id);
CREATE INDEX idx_optimization_recommendations_type ON optimization_recommendations(type);
CREATE INDEX idx_optimization_recommendations_status ON optimization_recommendations(status);
CREATE INDEX idx_optimization_recommendations_created_at ON optimization_recommendations(created_at);
