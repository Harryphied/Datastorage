-- =====================================================
-- ULTRA-PERMISSIVE STORAGE POLICIES (FOR TESTING ONLY!)
-- =====================================================
-- ⚠️ WARNING: This allows ANYONE to upload/delete files
-- Use this ONLY to test if your code works
-- Replace with proper policies after testing!
-- =====================================================

-- Remove all existing policies
DROP POLICY IF EXISTS "Allow authenticated users to upload files" ON storage.objects;
DROP POLICY IF EXISTS "Allow public to view files" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated users to delete files" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated users to update files" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload files" ON storage.objects;
DROP POLICY IF EXISTS "Public can view files" ON storage.objects;
DROP POLICY IF EXISTS "note-attachments: upload" ON storage.objects;
DROP POLICY IF EXISTS "note-attachments: view" ON storage.objects;
DROP POLICY IF EXISTS "note-attachments: delete" ON storage.objects;
DROP POLICY IF EXISTS "note-attachments: update" ON storage.objects;

-- Ultra-permissive policy: Allow EVERYONE to do EVERYTHING
CREATE POLICY "note-attachments: allow all"
ON storage.objects 
FOR ALL 
TO public
USING (bucket_id = 'note-attachments')
WITH CHECK (bucket_id = 'note-attachments');

-- =====================================================
-- VERIFY POLICY WAS CREATED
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
AND policyname LIKE 'note-attachments%';

-- =====================================================
-- ⚠️ AFTER TESTING - REPLACE WITH PROPER POLICIES
-- =====================================================
-- Once uploads work with this, replace with:
-- storage-policies-simple.sql (from the other file)
-- =====================================================

