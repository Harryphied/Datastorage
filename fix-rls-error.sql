-- =====================================================
-- FIX: "new row violates row-level security policy" ERROR
-- =====================================================
-- This error means storage policies are missing
-- Run this if you get RLS errors when uploading files

-- First, check if policies already exist (optional)
-- SELECT * FROM pg_policies WHERE tablename = 'objects' AND policyname LIKE '%note-attachments%';

-- If no policies exist, run these:

-- Allow authenticated users to INSERT (upload) files
DROP POLICY IF EXISTS "Allow authenticated users to upload files" ON storage.objects;
CREATE POLICY "Allow authenticated users to upload files"
ON storage.objects 
FOR INSERT 
TO authenticated
WITH CHECK (bucket_id = 'note-attachments');

-- Allow public to SELECT (view/download) files
DROP POLICY IF EXISTS "Allow public to view files" ON storage.objects;
CREATE POLICY "Allow public to view files"
ON storage.objects 
FOR SELECT 
TO public
USING (bucket_id = 'note-attachments');

-- Allow authenticated users to DELETE files
DROP POLICY IF EXISTS "Allow authenticated users to delete files" ON storage.objects;
CREATE POLICY "Allow authenticated users to delete files"
ON storage.objects 
FOR DELETE 
TO authenticated
USING (bucket_id = 'note-attachments');

-- Allow authenticated users to UPDATE files
DROP POLICY IF EXISTS "Allow authenticated users to update files" ON storage.objects;
CREATE POLICY "Allow authenticated users to update files"
ON storage.objects 
FOR UPDATE 
TO authenticated
USING (bucket_id = 'note-attachments');

-- =====================================================
-- VERIFY POLICIES WERE CREATED
-- =====================================================
SELECT policyname, cmd, roles, qual, with_check
FROM pg_policies 
WHERE tablename = 'objects' 
  AND policyname LIKE '%note-attachments%'
ORDER BY policyname;

-- You should see 4 policies listed
-- If you see them, file uploads should work now!

