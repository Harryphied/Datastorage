-- Migration: Add file attachments support to notes
-- This allows users to attach images, videos, PDFs, and other files to their notes

-- Create attachments table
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

-- Create index for faster queries
CREATE INDEX idx_attachments_note_id ON attachments(note_id);
CREATE INDEX idx_attachments_user_id ON attachments(user_id);

-- Enable Row Level Security
ALTER TABLE attachments ENABLE ROW LEVEL SECURITY;

-- Create policy: Users can only see their own attachments
CREATE POLICY "Users can view their own attachments"
    ON attachments FOR SELECT
    USING (auth.uid()::text = user_id);

-- Create policy: Users can only insert their own attachments
CREATE POLICY "Users can insert their own attachments"
    ON attachments FOR INSERT
    WITH CHECK (auth.uid()::text = user_id);

-- Create policy: Users can only delete their own attachments
CREATE POLICY "Users can delete their own attachments"
    ON attachments FOR DELETE
    USING (auth.uid()::text = user_id);

-- Grant necessary permissions
GRANT ALL ON attachments TO postgres;
GRANT ALL ON attachments TO authenticated;
GRANT ALL ON attachments TO service_role;

