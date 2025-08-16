-- Stores customer information, mapping your internal team IDs to Stripe customer IDs.
CREATE TABLE customers (
  team_id VARCHAR(255) PRIMARY KEY,
  stripe_customer_id VARCHAR(255) NOT NULL UNIQUE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Stores subscription information for each team.
CREATE TABLE subscriptions (
  id VARCHAR(255) PRIMARY KEY,
  team_id VARCHAR(255) NOT NULL REFERENCES customers(team_id),
  stripe_subscription_id VARCHAR(255) NOT NULL UNIQUE,
  plan_id VARCHAR(255) NOT NULL,
  status VARCHAR(50) NOT NULL,
  current_period_start TIMESTAMP NOT NULL,
  current_period_end TIMESTAMP NOT NULL,
  cancel_at_period_end BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_subscriptions_team_id ON subscriptions(team_id);
CREATE INDEX idx_subscriptions_status ON subscriptions(status);
