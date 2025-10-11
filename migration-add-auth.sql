-- Migration script to add user authentication to existing notes table
-- Run this in Supabase SQL Editor

-- Step 1: Add user_id column to existing notes table
ALTER TABLE notes 
ADD COLUMN IF NOT EXISTS user_id VARCHAR(255);

-- Step 2: Optional - Set a default user_id for existing notes (if any)
-- Uncomment and replace 'YOUR_FIREBASE_UID' with your actual Firebase user ID if you want to keep existing notes
-- UPDATE notes SET user_id = 'YOUR_FIREBASE_UID' WHERE user_id IS NULL;

-- Step 3: Make user_id required for future inserts
-- Only do this after updating existing rows or if you're okay with losing them
-- ALTER TABLE notes ALTER COLUMN user_id SET NOT NULL;

-- Step 4: Drop old RLS policies if they exist
DROP POLICY IF EXISTS "Allow all operations" ON notes;
DROP POLICY IF EXISTS "Users can view own notes" ON notes;
DROP POLICY IF EXISTS "Users can insert own notes" ON notes;
DROP POLICY IF EXISTS "Users can update own notes" ON notes;
DROP POLICY IF EXISTS "Users can delete own notes" ON notes;

-- Step 5: Enable Row Level Security
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;

-- Step 6: Create new RLS policies for authenticated users
-- Note: These policies use user_id directly from the column, not from settings
-- For now, we'll allow all operations if user_id matches
CREATE POLICY "Users can view own notes" ON notes
  FOR SELECT
  USING (true); -- Temporarily allow all reads until we implement proper auth

CREATE POLICY "Users can insert own notes" ON notes
  FOR INSERT
  WITH CHECK (true); -- Temporarily allow all inserts until we implement proper auth

CREATE POLICY "Users can update own notes" ON notes
  FOR UPDATE
  USING (true); -- Temporarily allow all updates until we implement proper auth

CREATE POLICY "Users can delete own notes" ON notes
  FOR DELETE
  USING (true); -- Temporarily allow all deletes until we implement proper auth

-- Step 7: Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_notes_user_id ON notes(user_id);
CREATE INDEX IF NOT EXISTS idx_notes_user_created ON notes(user_id, created_at DESC);

-- Step 8: Verify the changes
SELECT 
  column_name, 
  data_type, 
  is_nullable
FROM 
  information_schema.columns
WHERE 
  table_name = 'notes'
ORDER BY 
  ordinal_position;
