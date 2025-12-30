import { getDatabase } from '../db';
import { NoteVersion } from '../types';
import { v4 as uuidv4 } from 'uuid';
import { encryptionService } from '../../services/encryptionService';

export class NoteVersionRepository {
  private db = getDatabase();

  async createVersion(noteId: string, title: string, contentJson: string): Promise<NoteVersion> {
    const id = uuidv4();
    const now = new Date().toISOString();

    // Encrypt version data
    const encryptedTitle = await encryptionService.encryptData(title);
    const encryptedContent = await encryptionService.encryptData(contentJson);

    const stmt = this.db.prepare(`
      INSERT INTO note_versions (id, note_id, title, content_json, created_at)
      VALUES (?, ?, ?, ?, ?)
    `);

    stmt.run(id, noteId, encryptedTitle, encryptedContent, now);

    return (await this.getVersionById(id))!;
  }

  async getVersionById(id: string): Promise<NoteVersion | undefined> {
    const stmt = this.db.prepare('SELECT * FROM note_versions WHERE id = ?');
    const version = stmt.get(id) as NoteVersion | undefined;

    if (!version) return undefined;

    return this.decryptVersion(version);
  }

  async getVersionsByNoteId(noteId: string, limit: number = 10): Promise<NoteVersion[]> {
    const stmt = this.db.prepare(`
      SELECT * FROM note_versions
      WHERE note_id = ?
      ORDER BY created_at DESC
      LIMIT ?
    `);
    const versions = stmt.all(noteId, limit) as NoteVersion[];

    return Promise.all(versions.map(version => this.decryptVersion(version)));
  }

  async deleteOldVersions(noteId: string, keepCount: number = 10): Promise<number> {
    // Keep only the most recent N versions
    const stmt = this.db.prepare(`
      DELETE FROM note_versions
      WHERE note_id = ?
      AND id NOT IN (
        SELECT id FROM note_versions
        WHERE note_id = ?
        ORDER BY created_at DESC
        LIMIT ?
      )
    `);
    const result = stmt.run(noteId, noteId, keepCount);
    return result.changes;
  }

  async deleteVersionsByNoteId(noteId: string): Promise<number> {
    const stmt = this.db.prepare('DELETE FROM note_versions WHERE note_id = ?');
    const result = stmt.run(noteId);
    return result.changes;
  }

  /**
   * Decrypt a version's sensitive fields
   */
  private async decryptVersion(version: NoteVersion): Promise<NoteVersion> {
    return {
      ...version,
      title: await encryptionService.decryptData(version.title),
      content_json: await encryptionService.decryptData(version.content_json),
    };
  }
}
