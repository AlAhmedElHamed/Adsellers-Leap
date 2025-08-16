ALTER TABLE campaigns
ADD COLUMN project_id BIGINT;

-- Optional: Add a foreign key constraint if you have a projects table
-- ALTER TABLE campaigns
-- ADD CONSTRAINT fk_project
-- FOREIGN KEY (project_id)
-- REFERENCES projects(id)
-- ON DELETE SET NULL;

CREATE INDEX idx_campaigns_project_id ON campaigns(project_id);
