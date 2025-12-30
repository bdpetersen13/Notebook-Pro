import { getDatabase } from '../db';
import { Folder, CreateFolderInput } from '../types';
import { v4 as uuidv4 } from 'uuid';

export class FolderRepository {
  private db = getDatabase();

  getAllFolders(): Folder[] {
    const stmt = this.db.prepare(`
      SELECT * FROM folders
      ORDER BY created_at ASC
    `);
    return stmt.all() as Folder[];
  }

  getFolderById(id: string): Folder | undefined {
    const stmt = this.db.prepare('SELECT * FROM folders WHERE id = ?');
    return stmt.get(id) as Folder | undefined;
  }

  createFolder(input: CreateFolderInput): Folder {
    const id = input.id || uuidv4();
    const now = new Date().toISOString();

    const stmt = this.db.prepare(`
      INSERT INTO folders (id, name, parent_id, created_at)
      VALUES (?, ?, ?, ?)
    `);

    stmt.run(
      id,
      input.name,
      input.parent_id || null,
      now
    );

    return this.getFolderById(id)!;
  }

  updateFolder(id: string, name: string): Folder {
    const stmt = this.db.prepare('UPDATE folders SET name = ? WHERE id = ?');
    stmt.run(name, id);
    return this.getFolderById(id)!;
  }

  deleteFolder(id: string): boolean {
    // Prevent deleting the default folder
    if (id === 'default') {
      return false;
    }

    const stmt = this.db.prepare('DELETE FROM folders WHERE id = ?');
    const result = stmt.run(id);
    return result.changes > 0;
  }

  getFolderChildren(parentId: string | null): Folder[] {
    if (parentId === null) {
      const stmt = this.db.prepare(`
        SELECT * FROM folders
        WHERE parent_id IS NULL
        ORDER BY created_at ASC
      `);
      return stmt.all() as Folder[];
    }

    const stmt = this.db.prepare(`
      SELECT * FROM folders
      WHERE parent_id = ?
      ORDER BY created_at ASC
    `);
    return stmt.all(parentId) as Folder[];
  }
}
