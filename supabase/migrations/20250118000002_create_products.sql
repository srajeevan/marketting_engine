-- Create products table for storing product DNA
CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY DEFAULT 'global_node',
  name TEXT NOT NULL,
  dna JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- Create policy to allow authenticated access
DROP POLICY IF EXISTS "Allow all access to products" ON products;
CREATE POLICY "Allow all access to products"
  ON products
  FOR ALL
  USING (true)
  WITH CHECK (true);

COMMENT ON TABLE products IS 'Stores extracted product DNA (Briefs)';
