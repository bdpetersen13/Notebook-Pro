import Database from 'better-sqlite3';
import { app } from 'electron';
import path from 'path';
import fs from 'fs';

let db: Database.Database | null = null;

export function getDatabase(): Database.Database {
  if (!db) {
    const userDataPath = app.getPath('userData');
    const dbPath = path.join(userDataPath, 'localnote.db');

    console.log('[Database] Initializing database at:', dbPath);

    db = new Database(dbPath);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');

    initializeSchema();
  }

  return db;
}

function runMigrations(): void {
  if (!db) return;

  console.log('[Database] Running migrations...');

  // Check if template_id column exists
  const notesTableInfo = db!.prepare("PRAGMA table_info(notes)").all() as any[];
  const hasTemplateId = notesTableInfo.some((col: any) => col.name === 'template_id');

  if (!hasTemplateId) {
    console.log('[Database] Adding template_id column to notes table');
    try {
      db!.exec('ALTER TABLE notes ADD COLUMN template_id TEXT DEFAULT "blank"');
      console.log('[Database] Migration 001_add_template_id.sql completed');
    } catch (error) {
      console.error('[Database] Migration failed:', error);
    }
  } else {
    console.log('[Database] template_id column already exists, skipping migration');
  }

  // Check if attachments table needs file_name and file_size columns
  const attachmentsTableInfo = db!.prepare("PRAGMA table_info(attachments)").all() as any[];
  const hasFileName = attachmentsTableInfo.some((col: any) => col.name === 'file_name');
  const hasFileSize = attachmentsTableInfo.some((col: any) => col.name === 'file_size');

  if (!hasFileName || !hasFileSize) {
    console.log('[Database] Adding file_name and file_size columns to attachments table');
    try {
      if (!hasFileName) {
        db!.exec('ALTER TABLE attachments ADD COLUMN file_name TEXT NOT NULL DEFAULT ""');
      }
      if (!hasFileSize) {
        db!.exec('ALTER TABLE attachments ADD COLUMN file_size INTEGER NOT NULL DEFAULT 0');
      }
      console.log('[Database] Migration 002_add_attachment_fields.sql completed');
    } catch (error) {
      console.error('[Database] Migration failed:', error);
    }
  } else {
    console.log('[Database] Attachment fields already exist, skipping migration');
  }
}

function initializeSchema(): void {
  if (!db) return;

  const schemaPath = path.join(__dirname, 'schema.sql');
  let schema: string;

  try {
    schema = fs.readFileSync(schemaPath, 'utf-8');
  } catch (error) {
    // Fallback schema if file not found (for production build)
    schema = `
      CREATE TABLE IF NOT EXISTS folders (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          parent_id TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (parent_id) REFERENCES folders(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS notes (
          id TEXT PRIMARY KEY,
          folder_id TEXT,
          title TEXT NOT NULL DEFAULT 'Untitled Note',
          content_json TEXT NOT NULL DEFAULT '{}',
          template_id TEXT DEFAULT 'blank',
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (folder_id) REFERENCES folders(id) ON DELETE SET NULL
      );

      CREATE TABLE IF NOT EXISTS attachments (
          id TEXT PRIMARY KEY,
          note_id TEXT NOT NULL,
          file_path TEXT NOT NULL,
          file_type TEXT NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (note_id) REFERENCES notes(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS note_versions (
          id TEXT PRIMARY KEY,
          note_id TEXT NOT NULL,
          title TEXT NOT NULL,
          content_json TEXT NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (note_id) REFERENCES notes(id) ON DELETE CASCADE
      );

      CREATE INDEX IF NOT EXISTS idx_notes_folder_id ON notes(folder_id);
      CREATE INDEX IF NOT EXISTS idx_notes_updated_at ON notes(updated_at DESC);
      CREATE INDEX IF NOT EXISTS idx_attachments_note_id ON attachments(note_id);
      CREATE INDEX IF NOT EXISTS idx_folders_parent_id ON folders(parent_id);
      CREATE INDEX IF NOT EXISTS idx_note_versions_note_id ON note_versions(note_id);
      CREATE INDEX IF NOT EXISTS idx_note_versions_created_at ON note_versions(created_at DESC);
    `;
  }

  db.exec(schema);
  console.log('[Database] Schema initialized successfully');

  // Run migrations after schema initialization
  runMigrations();
}

export function closeDatabase(): void {
  if (db) {
    db.close();
    db = null;
    console.log('[Database] Connection closed');
  }
}
