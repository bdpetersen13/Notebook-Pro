import { getDatabase } from '../db';
import { Note, CreateNoteInput, UpdateNoteInput } from '../types';
import { v4 as uuidv4 } from 'uuid';
import { NoteVersionRepository } from './NoteVersionRepository';
import { encryptionService } from '../../services/encryptionService';

export class NoteRepository {
  private db = getDatabase();
  private versionRepository = new NoteVersionRepository();

  // Fields that should be encrypted
  private readonly ENCRYPTED_FIELDS = ['title', 'content_json'];

  async getAllNotes(): Promise<Note[]> {
    const stmt = this.db.prepare(`
      SELECT * FROM notes
      ORDER BY updated_at DESC
    `);
    const notes = stmt.all() as Note[];

    // Decrypt all notes
    return Promise.all(notes.map(note => this.decryptNote(note)));
  }

  async getNotesByFolder(folderId: string | null): Promise<Note[]> {
    let stmt;
    let notes: Note[];

    if (folderId === null) {
      stmt = this.db.prepare(`
        SELECT * FROM notes
        WHERE folder_id IS NULL
        ORDER BY updated_at DESC
      `);
      notes = stmt.all() as Note[];
    } else {
      stmt = this.db.prepare(`
        SELECT * FROM notes
        WHERE folder_id = ?
        ORDER BY updated_at DESC
      `);
      notes = stmt.all(folderId) as Note[];
    }

    // Decrypt all notes
    return Promise.all(notes.map(note => this.decryptNote(note)));
  }

  async getNoteById(id: string): Promise<Note | undefined> {
    const stmt = this.db.prepare('SELECT * FROM notes WHERE id = ?');
    const note = stmt.get(id) as Note | undefined;

    if (!note) return undefined;

    return this.decryptNote(note);
  }

  async createNote(input: CreateNoteInput): Promise<Note> {
    const id = input.id || uuidv4();
    const now = new Date().toISOString();

    // Encrypt sensitive fields
    const encryptedTitle = await encryptionService.encryptData(input.title || 'Untitled Note');
    const encryptedContent = await encryptionService.encryptData(
      input.content_json || JSON.stringify({ type: 'doc', content: [] })
    );

    const stmt = this.db.prepare(`
      INSERT INTO notes (id, folder_id, title, content_json, template_id, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      id,
      input.folder_id || 'default',
      encryptedTitle,
      encryptedContent,
      input.template_id || 'blank',
      now,
      now
    );

    return (await this.getNoteById(id))!;
  }

  async updateNote(input: UpdateNoteInput): Promise<Note> {
    // Save current version before updating
    const currentNote = await this.getNoteById(input.id);
    if (currentNote) {
      await this.versionRepository.createVersion(
        currentNote.id,
        currentNote.title,
        currentNote.content_json
      );
      // Clean up old versions, keep only last 10
      await this.versionRepository.deleteOldVersions(currentNote.id, 10);
    }

    const now = new Date().toISOString();
    const updates: string[] = [];
    const values: any[] = [];

    if (input.title !== undefined) {
      updates.push('title = ?');
      values.push(await encryptionService.encryptData(input.title));
    }

    if (input.content_json !== undefined) {
      updates.push('content_json = ?');
      values.push(await encryptionService.encryptData(input.content_json));
    }

    if (input.folder_id !== undefined) {
      updates.push('folder_id = ?');
      values.push(input.folder_id);
    }

    if (input.template_id !== undefined) {
      updates.push('template_id = ?');
      values.push(input.template_id);
    }

    updates.push('updated_at = ?');
    values.push(now);
    values.push(input.id);

    const stmt = this.db.prepare(`
      UPDATE notes
      SET ${updates.join(', ')}
      WHERE id = ?
    `);

    stmt.run(...values);
    return (await this.getNoteById(input.id))!;
  }

  async saveNote(note: CreateNoteInput & UpdateNoteInput): Promise<Note> {
    if (note.id && await this.getNoteById(note.id)) {
      return this.updateNote(note as UpdateNoteInput);
    } else {
      return this.createNote(note);
    }
  }

  async deleteNote(id: string): Promise<boolean> {
    const stmt = this.db.prepare('DELETE FROM notes WHERE id = ?');
    const result = stmt.run(id);
    return result.changes > 0;
  }

  async searchNotes(query: string, filters?: {
    dateRange?: 'today' | 'week' | 'month' | 'all';
    folderId?: string;
    templateId?: string;
  }): Promise<Note[]> {
    // Get all notes and decrypt them
    const allNotes = await this.getAllNotes();
    const lowerQuery = query.toLowerCase();

    // Filter notes based on decrypted content and filters
    return allNotes.filter(note => {
      // Text search
      const matchesQuery =
        note.title.toLowerCase().includes(lowerQuery) ||
        note.content_json.toLowerCase().includes(lowerQuery);

      if (!matchesQuery) return false;

      // Date range filter
      if (filters?.dateRange && filters.dateRange !== 'all') {
        const now = new Date();
        const noteDate = new Date(note.updated_at);

        if (filters.dateRange === 'today') {
          const todayStart = new Date(now.setHours(0, 0, 0, 0));
          if (noteDate < todayStart) return false;
        } else if (filters.dateRange === 'week') {
          const weekStart = new Date(now.setDate(now.getDate() - 7));
          if (noteDate < weekStart) return false;
        } else if (filters.dateRange === 'month') {
          const monthStart = new Date(now.setMonth(now.getMonth() - 1));
          if (noteDate < monthStart) return false;
        }
      }

      // Folder filter
      if (filters?.folderId && note.folder_id !== filters.folderId) {
        return false;
      }

      // Template filter
      if (filters?.templateId && note.template_id !== filters.templateId) {
        return false;
      }

      return true;
    });
  }

  async getVersions(noteId: string, limit: number = 10) {
    return this.versionRepository.getVersionsByNoteId(noteId, limit);
  }

  async restoreVersion(noteId: string, versionId: string): Promise<Note> {
    const version = await this.versionRepository.getVersionById(versionId);
    if (!version || version.note_id !== noteId) {
      throw new Error('Version not found or does not belong to this note');
    }

    return this.updateNote({
      id: noteId,
      title: version.title,
      content_json: version.content_json,
    });
  }

  /**
   * Decrypt a note's sensitive fields
   */
  private async decryptNote(note: Note): Promise<Note> {
    return {
      ...note,
      title: await encryptionService.decryptData(note.title),
      content_json: await encryptionService.decryptData(note.content_json),
    };
  }
}
