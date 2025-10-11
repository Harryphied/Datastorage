-- =====================================================
-- COMPLETE SETUP FOR FILE ATTACHMENTS FEATURE (FIXED)
-- =====================================================
-- Run this entire file in Supabase SQL Editor
-- This creates the database table AND storage policies

-- =====================================================
-- PART 1: DATABASE TABLE FOR ATTACHMENTS
-- =====================================================

-- Create attachments table (maps files to notes)
CREATE TABLE IF NOT EXISTS attachments (
    id BIGSERIAL PRIMARY KEY,
    note_id BIGINT NOT NULL REFERENCES notes(id) ON DELETE CASCADE,
    user_id VARCHAR(255) NOT NULL,
    file_name VARCHAR(500) NOT NULL,
    file_path VARCHAR(1000) NOT NULL,
    file_type VARCHAR(100) NOT NULL,
    file_size BIGINT NOT NULL,
    storage_path VARCHAR(1000) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for faster queries
CREATE INDEX IF NOT EXISTS idx_attachments_note_id ON attachments(note_id);
CREATE INDEX IF NOT EXISTS idx_attachments_user_id ON attachments(user_id);

-- Enable Row Level Security on attachments table
ALTER TABLE attachments ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist (to avoid conflicts)
DROP POLICY IF EXISTS "Users can view their own attachments" ON attachments;
DROP POLICY IF EXISTS "Users can insert their own attachments" ON attachments;
DROP POLICY IF EXISTS "Users can delete their own attachments" ON attachments;

-- Database Policy 1: Users can only see their own attachments
CREATE POLICY "Users can view their own attachments"
    ON attachments FOR SELECT
    USING (auth.uid()::text = user_id);

-- Database Policy 2: Users can only insert their own attachments
CREATE POLICY "Users can insert their own attachments"
    ON attachments FOR INSERT
    WITH CHECK (auth.uid()::text = user_id);

-- Database Policy 3: Users can only delete their own attachments
CREATE POLICY "Users can delete their own attachments"
    ON attachments FOR DELETE
    USING (auth.uid()::text = user_id);

-- Grant necessary permissions
GRANT ALL ON attachments TO postgres;
GRANT ALL ON attachments TO authenticated;
GRANT ALL ON attachments TO service_role;

-- =====================================================
-- PART 2: STORAGE POLICIES FOR note-attachments BUCKET
-- =====================================================
-- Note: Make sure the 'note-attachments' bucket exists first!

-- Drop existing storage policies if they exist (to avoid conflicts)
DROP POLICY IF EXISTS "Allow authenticated users to upload files" ON storage.objects;
DROP POLICY IF EXISTS "Allow public to view files" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated users to delete files" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated users to update files" ON storage.objects;

-- Storage Policy 1: Allow authenticated users to upload files
CREATE POLICY "Allow authenticated users to upload files"
ON storage.objects 
FOR INSERT 
TO authenticated
WITH CHECK (bucket_id = 'note-attachments');

-- Storage Policy 2: Allow public to view/download files
CREATE POLICY "Allow public to view files"
ON storage.objects 
FOR SELECT 
TO public
USING (bucket_id = 'note-attachments');

-- Storage Policy 3: Allow authenticated users to delete files
CREATE POLICY "Allow authenticated users to delete files"
ON storage.objects 
FOR DELETE 
TO authenticated
USING (bucket_id = 'note-attachments');

-- Storage Policy 4: Allow authenticated users to update files
CREATE POLICY "Allow authenticated users to update files"
ON storage.objects 
FOR UPDATE 
TO authenticated
USING (bucket_id = 'note-attachments');

-- =====================================================
-- VERIFICATION QUERIES
-- =====================================================

-- Check if attachments table was created
SELECT table_name, column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'attachments'
ORDER BY ordinal_position;

-- Check database policies on attachments table
SELECT schemaname, tablename, policyname, permissive, roles, cmd 
FROM pg_policies 
WHERE tablename = 'attachments';

-- Check storage policies for note-attachments bucket
SELECT schemaname, tablename, policyname, permissive, roles, cmd 
FROM pg_policies 
WHERE tablename = 'objects' 
AND policyname LIKE '%note-attachments%';

-- =====================================================
-- SUCCESS MESSAGE
-- =====================================================
-- If you see results from all 3 verification queries above:
-- ✅ Attachments table created
-- ✅ Database policies created  
-- ✅ Storage policies created
-- 
-- Your file upload feature is now ready to use!
-- =====================================================

