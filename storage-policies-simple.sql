-- =====================================================
-- SIMPLE STORAGE POLICIES (GUARANTEED TO WORK)
-- =====================================================
-- This uses the simplest possible policies
-- Run this if you keep getting RLS errors

-- First, remove ALL existing policies
DROP POLICY IF EXISTS "Allow authenticated users to upload files" ON storage.objects;
DROP POLICY IF EXISTS "Allow public to view files" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated users to delete files" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated users to update files" ON storage.objects;

-- Remove any other policies that might conflict
DROP POLICY IF EXISTS "Authenticated users can upload files" ON storage.objects;
DROP POLICY IF EXISTS "Public can view files" ON storage.objects;
DROP POLICY IF EXISTS "Users can upload" ON storage.objects;
DROP POLICY IF EXISTS "Public access" ON storage.objects;

-- =====================================================
-- CREATE NEW SIMPLE POLICIES
-- =====================================================

-- Policy 1: Allow ALL authenticated users to upload to note-attachments
CREATE POLICY "note-attachments: upload"
ON storage.objects 
FOR INSERT 
TO authenticated
WITH CHECK (bucket_id = 'note-attachments');

-- Policy 2: Allow EVERYONE (public + authenticated) to view files
CREATE POLICY "note-attachments: view"
ON storage.objects 
FOR SELECT 
TO public
USING (bucket_id = 'note-attachments');

-- Policy 3: Allow authenticated users to delete from note-attachments
CREATE POLICY "note-attachments: delete"
ON storage.objects 
FOR DELETE 
TO authenticated
USING (bucket_id = 'note-attachments');

-- Policy 4: Allow authenticated users to update in note-attachments
CREATE POLICY "note-attachments: update"
ON storage.objects 
FOR UPDATE 
TO authenticated
USING (bucket_id = 'note-attachments');

-- =====================================================
-- VERIFY POLICIES WERE CREATED
-- =====================================================
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd
FROM pg_policies 
WHERE tablename = 'objects' 
AND policyname LIKE 'note-attachments%'
ORDER BY policyname;

-- You should see 4 policies:
-- 1. note-attachments: delete
-- 2. note-attachments: update
-- 3. note-attachments: upload
-- 4. note-attachments: view

