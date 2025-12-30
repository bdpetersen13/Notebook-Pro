export interface Folder {
  id: string;
  name: string;
  parent_id: string | null;
  created_at: string;
}

export interface Note {
  id: string;
  folder_id: string | null;
  title: string;
  content_json: string;
  template_id?: string;
  created_at: string;
  updated_at: string;
}

export interface Attachment {
  id: string;
  note_id: string;
  file_name: string;
  file_path: string;
  file_size: number;
  file_type: string;
  created_at: string;
}

export interface NoteVersion {
  id: string;
  note_id: string;
  title: string;
  content_json: string;
  created_at: string;
}

export interface CreateNoteInput {
  id?: string;
  folder_id?: string | null;
  title?: string;
  content_json?: string;
  template_id?: string;
}

export interface UpdateNoteInput {
  id: string;
  title?: string;
  content_json?: string;
  folder_id?: string | null;
  template_id?: string;
}

export interface CreateFolderInput {
  id?: string;
  name: string;
  parent_id?: string | null;
}
