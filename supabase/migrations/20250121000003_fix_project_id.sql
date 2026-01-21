-- Fix duplicate key issue by using random UUIDs for new projects
ALTER TABLE projects 
ALTER COLUMN id SET DEFAULT gen_random_uuid()::text;
