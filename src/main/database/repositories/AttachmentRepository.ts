import { randomUUID } from 'crypto';
import { getDatabase } from '../db';
import type { Attachment } from '../types';

export class AttachmentRepository {
  private db = getDatabase();

  getAllAttachmentsForNote(noteId: string): Attachment[] {
    const stmt = this.db.prepare(`
      SELECT * FROM attachments
      WHERE note_id = ?
      ORDER BY created_at DESC
    `);

    return stmt.all(noteId) as Attachment[];
  }

  getAttachmentById(id: string): Attachment | undefined {
    const stmt = this.db.prepare('SELECT * FROM attachments WHERE id = ?');
    return stmt.get(id) as Attachment | undefined;
  }

  createAttachment(noteId: string, fileName: string, filePath: string, fileSize: number, fileType: string): Attachment {
    const id = randomUUID();
    const now = new Date().toISOString();

    const stmt = this.db.prepare(`
      INSERT INTO attachments (id, note_id, file_name, file_path, file_size, file_type, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(id, noteId, fileName, filePath, fileSize, fileType, now);

    return {
      id,
      note_id: noteId,
      file_name: fileName,
      file_path: filePath,
      file_size: fileSize,
      file_type: fileType,
      created_at: now,
    };
  }

  deleteAttachment(id: string): boolean {
    const stmt = this.db.prepare('DELETE FROM attachments WHERE id = ?');
    const result = stmt.run(id);
    return result.changes > 0;
  }
}
