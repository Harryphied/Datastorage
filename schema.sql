-- Notes App Database Schema for Supabase with User Authentication
-- Run this in your Supabase SQL Editor

-- Create notes table with user_id
CREATE TABLE IF NOT EXISTS notes (
  id BIGSERIAL PRIMARY KEY,
  user_id VARCHAR(255) NOT NULL,
  title VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;

-- Drop old policy if exists
DROP POLICY IF EXISTS "Allow all operations" ON notes;

-- Create policy to allow users to see only their own notes
CREATE POLICY "Users can view own notes" ON notes
  FOR SELECT
  USING (user_id = current_setting('app.user_id', true));

-- Create policy to allow users to insert their own notes
CREATE POLICY "Users can insert own notes" ON notes
  FOR INSERT
  WITH CHECK (user_id = current_setting('app.user_id', true));

-- Create policy to allow users to update their own notes
CREATE POLICY "Users can update own notes" ON notes
  FOR UPDATE
  USING (user_id = current_setting('app.user_id', true));

-- Create policy to allow users to delete their own notes
CREATE POLICY "Users can delete own notes" ON notes
  FOR DELETE
  USING (user_id = current_setting('app.user_id', true));

-- Create index on user_id for faster queries
CREATE INDEX IF NOT EXISTS idx_notes_user_id ON notes(user_id);

-- Create index on created_at for faster sorting
CREATE INDEX IF NOT EXISTS idx_notes_created_at ON notes(created_at DESC);

-- Create composite index for user_id and created_at
CREATE INDEX IF NOT EXISTS idx_notes_user_created ON notes(user_id, created_at DESC);
