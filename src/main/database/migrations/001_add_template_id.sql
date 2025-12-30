-- Migration: Add template_id column to notes table
-- Date: 2025-12-28

-- Add template_id column with default value of 'blank'
ALTER TABLE notes ADD COLUMN template_id TEXT DEFAULT 'blank';
