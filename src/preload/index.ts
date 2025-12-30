import electron from 'electron'
const { contextBridge, ipcRenderer } = electron
import type {
  Note,
  NoteVersion,
  Folder,
  Attachment,
  CreateNoteInput,
  UpdateNoteInput,
  CreateFolderInput
} from '../main/database/types';

export interface ElectronAPI {
  // Folder operations
  folders: {
    getAll: () => Promise<APIResponse<Folder[]>>;
    create: (input: CreateFolderInput) => Promise<APIResponse<Folder>>;
    update: (id: string, name: string) => Promise<APIResponse<Folder>>;
    delete: (id: string) => Promise<APIResponse<boolean>>;
  };

  // Note operations
  notes: {
    getAll: () => Promise<APIResponse<Note[]>>;
    getByFolder: (folderId: string | null) => Promise<APIResponse<Note[]>>;
    getById: (id: string) => Promise<APIResponse<Note | undefined>>;
    save: (note: CreateNoteInput & Partial<UpdateNoteInput>) => Promise<APIResponse<Note>>;
    update: (id: string, updates: Partial<UpdateNoteInput>) => Promise<APIResponse<Note>>;
    delete: (id: string) => Promise<APIResponse<boolean>>;
    search: (query: string, filters?: SearchFilters) => Promise<APIResponse<Note[]>>;
    getVersions: (noteId: string, limit?: number) => Promise<APIResponse<NoteVersion[]>>;
    restoreVersion: (noteId: string, versionId: string) => Promise<APIResponse<Note>>;
  };

  // Audio operations
  audio: {
    startRecording: () => Promise<RecordingResponse>;
    stopRecording: (whisperModel?: string) => Promise<RecordingResponse & { transcription?: TranscriptionResult }>;
    isRecording: () => Promise<boolean>;
    saveAudioData: (audioBase64: string, mimeType: string, whisperModel?: string) => Promise<RecordingResponse & { transcription?: TranscriptionResult }>;
    deleteFile: (filePath: string) => Promise<{ success: boolean; error?: string }>;
    getAudioSources: () => Promise<{ id: string; name: string; }[]>;
  };

  // AI operations
  ai: {
    transcribe: (audioPath: string, modelName?: string) => Promise<TranscriptionResult>;
    enhance: (noteContent: string, transcript?: string, model?: string, templateStructure?: string) => Promise<EnhancementResult>;
    status: () => Promise<AIStatus>;
    listModels: () => Promise<{ success: boolean; models?: string[]; error?: string }>;
    listWhisperModels: () => Promise<{ success: boolean; models?: string[]; error?: string }>;
  };

  // Attachment operations
  attachments: {
    getForNote: (noteId: string) => Promise<APIResponse<Attachment[]>>;
    upload: (noteId: string) => Promise<APIResponse<Attachment[]>>;
    delete: (id: string) => Promise<APIResponse<boolean>>;
    open: (id: string) => Promise<APIResponse<boolean>>;
  };
}

interface APIResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

interface RecordingResponse {
  success: boolean;
  path?: string;
  error?: string;
}

interface TranscriptionResult {
  success: boolean;
  transcript?: string;
  error?: string;
}

interface EnhancementResult {
  success: boolean;
  enhancedContent?: string;
  error?: string;
}

interface AIStatus {
  whisper: boolean;
  ollama: boolean;
}

interface SearchFilters {
  dateRange?: 'today' | 'week' | 'month' | 'all';
  folderId?: string;
  templateId?: string;
}

const electronAPI: ElectronAPI = {
  folders: {
    getAll: () => ipcRenderer.invoke('folders:getAll'),
    create: (input) => ipcRenderer.invoke('folders:create', input),
    update: (id, name) => ipcRenderer.invoke('folders:update', id, name),
    delete: (id) => ipcRenderer.invoke('folders:delete', id),
  },

  notes: {
    getAll: () => ipcRenderer.invoke('notes:getAll'),
    getByFolder: (folderId) => ipcRenderer.invoke('notes:getByFolder', folderId),
    getById: (id) => ipcRenderer.invoke('notes:getById', id),
    save: (note) => ipcRenderer.invoke('notes:save', note),
    update: (id, updates) => ipcRenderer.invoke('notes:update', id, updates),
    delete: (id) => ipcRenderer.invoke('notes:delete', id),
    search: (query, filters) => ipcRenderer.invoke('notes:search', query, filters),
    getVersions: (noteId, limit) => ipcRenderer.invoke('notes:getVersions', noteId, limit),
    restoreVersion: (noteId, versionId) => ipcRenderer.invoke('notes:restoreVersion', noteId, versionId),
  },

  audio: {
    startRecording: () => ipcRenderer.invoke('audio:startRecording'),
    stopRecording: (whisperModel) => ipcRenderer.invoke('audio:stopRecording', whisperModel),
    isRecording: () => ipcRenderer.invoke('audio:isRecording'),
    saveAudioData: (audioBase64, mimeType, whisperModel) => ipcRenderer.invoke('audio:saveAudioData', audioBase64, mimeType, whisperModel),
    deleteFile: (filePath) => ipcRenderer.invoke('audio:deleteFile', filePath),
    getAudioSources: async () => {
      const sources = await electron.desktopCapturer.getSources({
        types: ['screen', 'window'],
        fetchWindowIcons: false
      });
      return sources.map(source => ({ id: source.id, name: source.name }));
    },
  },

  ai: {
    transcribe: (audioPath, modelName) => ipcRenderer.invoke('ai:transcribe', audioPath, modelName),
    enhance: (noteContent, transcript, model, templateStructure) => ipcRenderer.invoke('ai:enhance', noteContent, transcript, model, templateStructure),
    status: () => ipcRenderer.invoke('ai:status'),
    listModels: () => ipcRenderer.invoke('ai:listModels'),
    listWhisperModels: () => ipcRenderer.invoke('ai:listWhisperModels'),
  },

  attachments: {
    getForNote: (noteId) => ipcRenderer.invoke('attachments:getForNote', noteId),
    upload: (noteId) => ipcRenderer.invoke('attachments:upload', noteId),
    delete: (id) => ipcRenderer.invoke('attachments:delete', id),
    open: (id) => ipcRenderer.invoke('attachments:open', id),
  },
};

contextBridge.exposeInMainWorld('electronAPI', electronAPI);

// Type declaration for window object
declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}
