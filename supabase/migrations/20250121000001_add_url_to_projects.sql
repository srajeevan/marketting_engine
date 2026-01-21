-- Add url column to projects
ALTER TABLE projects ADD COLUMN IF NOT EXISTS url TEXT;
