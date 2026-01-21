-- Add is_campaign column to content_queue
ALTER TABLE content_queue 
ADD COLUMN IF NOT EXISTS is_campaign BOOLEAN DEFAULT FALSE;

-- Add project_id column if it doesn't exist (it seemed to be missing in the CREATE statement but referenced in the TS code? let's double check)
-- Actually, let's check if project_id exists. The create_content_queue.sql didn't show it!
-- Wait, if project_id is missing, that's a HUGE bug. The user code in supabase.ts refers to it.
-- Let's add project_id as well just in case.

ALTER TABLE content_queue
ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id) ON DELETE CASCADE;

CREATE INDEX IF NOT EXISTS idx_content_queue_project_id ON content_queue(project_id);
