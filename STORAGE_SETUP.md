# Supabase Storage Setup Guide

This guide will help you set up Supabase Storage for file attachments in your NotesApp.

## Step 1: Create Storage Bucket

1. Go to your **Supabase Dashboard**: https://supabase.com/dashboard
2. Select your NotesApp project
3. Click on **Storage** in the left sidebar
4. Click **"New bucket"** button
5. Enter bucket details:
   - **Name**: `note-attachments`
   - **Public bucket**: ✅ **Check this** (allows public access to files)
   - Click **"Create bucket"**

## Step 2: Set Up Storage Policies

After creating the bucket, you need to set up Row Level Security (RLS) policies:

1. In the **Storage** section, click on `note-attachments` bucket
2. Click on **"Policies"** tab
3. Click **"New Policy"**

### Policy 1: Allow Authenticated Users to Upload

```sql
CREATE POLICY "Authenticated users can upload files"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'note-attachments' AND
  auth.uid()::text = (storage.foldername(name))[1]
);
```

### Policy 2: Allow Users to Read Their Own Files

```sql
CREATE POLICY "Users can view their own files"
ON storage.objects FOR SELECT
TO authenticated, anon
USING (bucket_id = 'note-attachments');
```

### Policy 3: Allow Users to Delete Their Own Files

```sql
CREATE POLICY "Users can delete their own files"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'note-attachments' AND
  auth.uid()::text = (storage.foldername(name))[1]
);
```

## Step 3: Run Database Migration

Run the `migration-add-files.sql` script in your Supabase SQL Editor:

1. Go to **SQL Editor** in Supabase
2. Click **"New Query"**
3. Copy and paste the contents of `migration-add-files.sql`
4. Click **"Run"** or press `Ctrl/Cmd + Enter`

This will create the `attachments` table with proper RLS policies.

## Step 4: Configure File Upload Limits (Optional)

By default, Supabase allows files up to 50MB. To change this:

1. Go to **Settings** → **Storage**
2. Adjust **"Upload file size limit"** as needed
3. Save changes

## Step 5: Test the Setup

1. Install dependencies: `npm install`
2. Start your server: `npm start`
3. Create a note
4. Click the "📤 Upload" button
5. Select a file (image, PDF, video, etc.)
6. File should upload and appear in the attachments section

## Supported File Types

The app supports:
- **Images**: JPG, PNG, GIF, WebP, etc.
- **Videos**: MP4, AVI, MOV, WebM, etc.
- **Audio**: MP3, WAV, OGG, etc.
- **Documents**: PDF, DOC, DOCX, TXT
- **Archives**: ZIP, RAR
- **Maximum file size**: 50MB (configurable)

## File Organization

Files are organized in Supabase Storage as:
```
note-attachments/
  └── {user_id}/
      └── {note_id}/
          └── {timestamp}_{random}_{filename}
```

This structure ensures:
- Files are organized by user
- Files are grouped by note
- Unique filenames prevent conflicts
- Easy cleanup when notes are deleted

## Troubleshooting

### Error: "Failed to upload file"

**Possible causes:**
1. Storage bucket not created → Create `note-attachments` bucket
2. Bucket is not public → Make sure "Public bucket" is checked
3. Missing RLS policies → Add all 3 policies from Step 2
4. File size too large → Check file size limit

### Error: "Failed to load attachments"

**Possible causes:**
1. `attachments` table not created → Run `migration-add-files.sql`
2. RLS policies not set up → Check table policies in Supabase
3. Authentication token expired → App should auto-refresh

### Images not displaying

**Possible causes:**
1. Bucket not set to public → Go to bucket settings and make it public
2. CORS not configured → Usually not needed for same-domain requests
3. Invalid file URL → Check browser console for errors

## Free Tier Limits

Supabase Free Tier includes:
- **Storage**: 1GB
- **Bandwidth**: 2GB/month
- **File uploads**: Unlimited (within storage limit)

## Advanced: Private Buckets

If you want files to be private (not publicly accessible):

1. Create bucket with **"Public bucket"** unchecked
2. Use signed URLs instead of public URLs (requires code changes)
3. Files will only be accessible with temporary signed URLs

## Security Best Practices

✅ **Do:**
- Always validate file types on backend
- Set appropriate file size limits
- Use RLS policies to restrict access
- Sanitize file names
- Scan uploads for malware (if handling sensitive data)

❌ **Don't:**
- Allow unlimited file sizes
- Store sensitive data without encryption
- Skip file type validation
- Use user-provided file names directly

## Next Steps

Once storage is set up:
1. Test file uploads with different file types
2. Verify attachments display correctly
3. Test file deletion
4. Deploy to Render with environment variables configured

## Resources

- [Supabase Storage Documentation](https://supabase.com/docs/guides/storage)
- [Storage RLS Policies](https://supabase.com/docs/guides/storage/security/access-control)
- [File Upload Best Practices](https://supabase.com/docs/guides/storage/uploads)

