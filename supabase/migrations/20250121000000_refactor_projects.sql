-- Rename products to projects and enhance schema
ALTER TABLE products RENAME TO projects;

-- Add settings column if it doesn't exist
ALTER TABLE projects ADD COLUMN IF NOT EXISTS settings JSONB DEFAULT '{}';

-- Add project_id to content_queue
ALTER TABLE content_queue ADD COLUMN IF NOT EXISTS project_id TEXT REFERENCES projects(id);

-- Create index for project-scoped queries
CREATE INDEX IF NOT EXISTS idx_content_queue_project_id ON content_queue(project_id);

-- Update RLS policies
DROP POLICY IF EXISTS "Allow all access to products" ON projects;
CREATE POLICY "Allow all access to projects" ON projects FOR ALL USING (true) WITH CHECK (true);
