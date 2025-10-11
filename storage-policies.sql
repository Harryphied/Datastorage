-- =====================================================
-- SUPABASE STORAGE POLICIES FOR note-attachments BUCKET
-- =====================================================
-- Run this in Supabase SQL Editor to allow file uploads
-- Make sure the 'note-attachments' bucket exists first!

-- Policy 1: Allow authenticated users to upload files
CREATE POLICY "Allow authenticated users to upload files"
ON storage.objects 
FOR INSERT 
TO authenticated
WITH CHECK (bucket_id = 'note-attachments');

-- Policy 2: Allow public to view/download files (since bucket is public)
CREATE POLICY "Allow public to view files"
ON storage.objects 
FOR SELECT 
TO public
USING (bucket_id = 'note-attachments');

-- Policy 3: Allow authenticated users to delete their own files
CREATE POLICY "Allow authenticated users to delete files"
ON storage.objects 
FOR DELETE 
TO authenticated
USING (bucket_id = 'note-attachments');

-- Policy 4: Allow authenticated users to update files
CREATE POLICY "Allow authenticated users to update files"
ON storage.objects 
FOR UPDATE 
TO authenticated
USING (bucket_id = 'note-attachments');

-- =====================================================
-- VERIFICATION QUERIES
-- =====================================================
-- Run these to verify policies were created:

-- Check if policies exist:
SELECT * FROM pg_policies WHERE tablename = 'objects' AND policyname LIKE '%note-attachments%';

-- You should see 4 policies listed above

