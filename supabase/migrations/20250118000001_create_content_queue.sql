-- Create content_queue table for storing scheduled posts
CREATE TABLE IF NOT EXISTS content_queue (
  id TEXT PRIMARY KEY,
  platform TEXT NOT NULL,
  content TEXT NOT NULL,
  scheduled_at TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'DRAFT',
  image_url TEXT,
  bucket TEXT,
  format TEXT,
  is_auto_generated BOOLEAN DEFAULT FALSE,
  generated_at TIMESTAMPTZ,
  logs JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index for efficient querying by status and scheduled time
CREATE INDEX IF NOT EXISTS idx_content_queue_status ON content_queue(status);
CREATE INDEX IF NOT EXISTS idx_content_queue_scheduled_at ON content_queue(scheduled_at);

-- Enable Row Level Security
ALTER TABLE content_queue ENABLE ROW LEVEL SECURITY;

-- Create policy to allow authenticated access
CREATE POLICY "Allow all access to content_queue"
  ON content_queue
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- Add comment for documentation
COMMENT ON TABLE content_queue IS 'Stores scheduled social media posts for the marketing automation engine';
