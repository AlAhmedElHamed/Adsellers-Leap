CREATE TABLE notification_settings (
  id BIGSERIAL PRIMARY KEY,
  user_id VARCHAR(255) NOT NULL DEFAULT 'default',
  budget_warning_percentage INTEGER NOT NULL DEFAULT 80,
  budget_critical_percentage INTEGER NOT NULL DEFAULT 95,
  email_notifications BOOLEAN NOT NULL DEFAULT true,
  in_app_notifications BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX idx_notification_settings_user_id ON notification_settings(user_id);
