-- Add pillars column to projects table
ALTER TABLE projects 
ADD COLUMN IF NOT EXISTS pillars JSONB DEFAULT '[]'::jsonb;

COMMENT ON COLUMN projects.pillars IS 'Stores the AI-generated strategy content pillars for the project';
