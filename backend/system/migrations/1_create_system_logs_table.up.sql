CREATE TABLE error_logs (
  id BIGSERIAL PRIMARY KEY,
  service_name VARCHAR(100) NOT NULL,
  message TEXT NOT NULL,
  stack_trace TEXT,
  details JSONB,
  timestamp TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_error_logs_service_name ON error_logs(service_name);
CREATE INDEX idx_error_logs_timestamp ON error_logs(timestamp);
