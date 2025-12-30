import { app, BrowserWindow, ipcMain, dialog, shell } from 'electron';
import path from 'path';
import fs from 'fs';
import { getDatabase, closeDatabase } from './database/db';
import { NoteRepository } from './database/repositories/NoteRepository';
import { FolderRepository } from './database/repositories/FolderRepository';
import { AttachmentRepository } from './database/repositories/AttachmentRepository';
import { AIService } from './services/aiService';
import { AudioService } from './services/audioService';

let mainWindow: BrowserWindow | null = null;
let noteRepository: NoteRepository;
let folderRepository: FolderRepository;
let attachmentRepository: AttachmentRepository;
let aiService: AIService;
let audioService: AudioService;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 800,
    minHeight: 600,
    titleBarStyle: 'hiddenInset',
    backgroundColor: '#ffffff',
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  // Load from dev server in development, or from file in production
  const RENDERER_URL = process.env['ELECTRON_RENDERER_URL'];

  if (RENDERER_URL) {
    mainWindow.loadURL(RENDERER_URL);
    // Uncomment to open DevTools automatically in development
    // mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// Initialize database on app ready
app.whenReady().then(() => {
  console.log('[Main] App ready, initializing encrypted database...');

  getDatabase(); // Initialize database
  console.log('[Main] Database initialized successfully');

  // Initialize services after app is ready
  noteRepository = new NoteRepository();
  folderRepository = new FolderRepository();
  attachmentRepository = new AttachmentRepository();
  aiService = new AIService();
  audioService = new AudioService();

  setupIpcHandlers();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('before-quit', () => {
  closeDatabase();
  audioService.cleanupOldRecordings();
});

// IPC Handlers
function setupIpcHandlers() {
  // Folder operations
  ipcMain.handle('folders:getAll', async () => {
    try {
      return { success: true, data: folderRepository.getAllFolders() };
    } catch (error) {
      console.error('[IPC] folders:getAll error:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  });

  ipcMain.handle('folders:create', async (_event, input) => {
    try {
      const folder = folderRepository.createFolder(input);
      return { success: true, data: folder };
    } catch (error) {
      console.error('[IPC] folders:create error:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  });

  ipcMain.handle('folders:update', async (_event, id, name) => {
    try {
      const folder = folderRepository.updateFolder(id, name);
      return { success: true, data: folder };
    } catch (error) {
      console.error('[IPC] folders:update error:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  });

  ipcMain.handle('folders:delete', async (_event, id) => {
    try {
      const result = folderRepository.deleteFolder(id);
      return { success: result };
    } catch (error) {
      console.error('[IPC] folders:delete error:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  });

  // Note operations
  ipcMain.handle('notes:getAll', async () => {
    try {
      return { success: true, data: await noteRepository.getAllNotes() };
    } catch (error) {
      console.error('[IPC] notes:getAll error:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  });

  ipcMain.handle('notes:getByFolder', async (_event, folderId) => {
    try {
      return { success: true, data: await noteRepository.getNotesByFolder(folderId) };
    } catch (error) {
      console.error('[IPC] notes:getByFolder error:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  });

  ipcMain.handle('notes:getById', async (_event, id) => {
    try {
      const note = await noteRepository.getNoteById(id);
      return { success: true, data: note };
    } catch (error) {
      console.error('[IPC] notes:getById error:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  });

  ipcMain.handle('notes:save', async (_event, note) => {
    try {
      const savedNote = await noteRepository.saveNote(note);
      return { success: true, data: savedNote };
    } catch (error) {
      console.error('[IPC] notes:save error:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  });

  ipcMain.handle('notes:update', async (_event, id, updates) => {
    try {
      const updatedNote = await noteRepository.updateNote({ id, ...updates });
      return { success: true, data: updatedNote };
    } catch (error) {
      console.error('[IPC] notes:update error:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  });

  ipcMain.handle('notes:delete', async (_event, id) => {
    try {
      const result = await noteRepository.deleteNote(id);
      return { success: result };
    } catch (error) {
      console.error('[IPC] notes:delete error:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  });

  ipcMain.handle('notes:search', async (_event, query, filters) => {
    try {
      return { success: true, data: await noteRepository.searchNotes(query, filters) };
    } catch (error) {
      console.error('[IPC] notes:search error:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  });

  // Note version history
  ipcMain.handle('notes:getVersions', async (_event, noteId, limit) => {
    try {
      return { success: true, data: await noteRepository.getVersions(noteId, limit) };
    } catch (error) {
      console.error('[IPC] notes:getVersions error:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  });

  ipcMain.handle('notes:restoreVersion', async (_event, noteId, versionId) => {
    try {
      const note = await noteRepository.restoreVersion(noteId, versionId);
      return { success: true, data: note };
    } catch (error) {
      console.error('[IPC] notes:restoreVersion error:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  });

  // Audio recording
  ipcMain.handle('audio:startRecording', async () => {
    try {
      return audioService.startRecording();
    } catch (error) {
      console.error('[IPC] audio:startRecording error:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  });

  ipcMain.handle('audio:stopRecording', async (_event, whisperModel) => {
    try {
      const result = audioService.stopRecording();
      if (result.success && result.path) {
        // Automatically transcribe the audio
        const transcription = await aiService.transcribeAudio(result.path, whisperModel);
        return { ...result, transcription };
      }
      return result;
    } catch (error) {
      console.error('[IPC] audio:stopRecording error:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  });

  ipcMain.handle('audio:isRecording', async () => {
    return audioService.isCurrentlyRecording();
  });

  ipcMain.handle('audio:saveAudioData', async (_event, audioBase64, mimeType, whisperModel) => {
    try {
      const result = audioService.saveAudioFromBase64(audioBase64, mimeType);
      if (result.success && result.path) {
        // Convert to WAV if needed (Whisper requires WAV format)
        const conversionResult = await audioService.convertToWav(result.path);

        if (conversionResult.success && conversionResult.path) {
          // Automatically transcribe the converted audio
          const transcription = await aiService.transcribeAudio(conversionResult.path, whisperModel);
          // Return the audio file path so it can be deleted after enhancement
          return { ...result, path: conversionResult.path, transcription };
        } else {
          return {
            success: false,
            error: `Audio conversion failed: ${conversionResult.error}`
          };
        }
      }
      return result;
    } catch (error) {
      console.error('[IPC] audio:saveAudioData error:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  });

  // Delete audio file after processing
  ipcMain.handle('audio:deleteFile', async (_event, filePath) => {
    try {
      return audioService.deleteAudioFile(filePath);
    } catch (error) {
      console.error('[IPC] audio:deleteFile error:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  });

  // AI operations
  ipcMain.handle('ai:transcribe', async (_event, audioPath, modelName) => {
    try {
      return await aiService.transcribeAudio(audioPath, modelName);
    } catch (error) {
      console.error('[IPC] ai:transcribe error:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  });

  ipcMain.handle('ai:enhance', async (_event, noteContent, transcript, model, templateStructure) => {
    try {
      return await aiService.enhanceNoteWithAI(noteContent, transcript, model, templateStructure);
    } catch (error) {
      console.error('[IPC] ai:enhance error:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  });

  ipcMain.handle('ai:status', async () => {
    return aiService.getStatus();
  });

  ipcMain.handle('ai:listModels', async () => {
    try {
      return await aiService.getAvailableModels();
    } catch (error) {
      console.error('[IPC] ai:listModels error:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  });

  ipcMain.handle('ai:listWhisperModels', async () => {
    try {
      return aiService.getAvailableWhisperModels();
    } catch (error) {
      console.error('[IPC] ai:listWhisperModels error:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  });

  // Attachment operations
  ipcMain.handle('attachments:getForNote', async (_event, noteId) => {
    try {
      const attachments = attachmentRepository.getAllAttachmentsForNote(noteId);
      return { success: true, data: attachments };
    } catch (error) {
      console.error('[IPC] attachments:getForNote error:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  });

  ipcMain.handle('attachments:upload', async (_event, noteId) => {
    try {
      // Show file picker dialog
      const result = await dialog.showOpenDialog(mainWindow!, {
        properties: ['openFile', 'multiSelections'],
        title: 'Attach Files',
      });

      if (result.canceled || result.filePaths.length === 0) {
        return { success: false, error: 'No file selected' };
      }

      // Create attachments directory if it doesn't exist
      const attachmentsDir = path.join(app.getPath('userData'), 'attachments');
      if (!fs.existsSync(attachmentsDir)) {
        fs.mkdirSync(attachmentsDir, { recursive: true });
      }

      const attachments = [];

      for (const filePath of result.filePaths) {
        const fileName = path.basename(filePath);
        const fileStats = fs.statSync(filePath);
        const fileSize = fileStats.size;
        const fileType = path.extname(filePath).substring(1) || 'unknown';

        // Generate unique file name to prevent conflicts
        const uniqueFileName = `${Date.now()}-${fileName}`;
        const destinationPath = path.join(attachmentsDir, uniqueFileName);

        // Copy file to attachments directory
        fs.copyFileSync(filePath, destinationPath);

        // Create attachment record in database
        const attachment = attachmentRepository.createAttachment(
          noteId,
          fileName,
          destinationPath,
          fileSize,
          fileType
        );

        attachments.push(attachment);
      }

      return { success: true, data: attachments };
    } catch (error) {
      console.error('[IPC] attachments:upload error:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  });

  ipcMain.handle('attachments:delete', async (_event, id) => {
    try {
      // Get attachment to find file path
      const attachment = attachmentRepository.getAttachmentById(id);

      if (attachment) {
        // Delete file from disk
        if (fs.existsSync(attachment.file_path)) {
          fs.unlinkSync(attachment.file_path);
        }

        // Delete from database
        const result = attachmentRepository.deleteAttachment(id);
        return { success: result };
      }

      return { success: false, error: 'Attachment not found' };
    } catch (error) {
      console.error('[IPC] attachments:delete error:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  });

  ipcMain.handle('attachments:open', async (_event, id) => {
    try {
      const attachment = attachmentRepository.getAttachmentById(id);

      if (attachment && fs.existsSync(attachment.file_path)) {
        // Open file with default application
        await shell.openPath(attachment.file_path);
        return { success: true };
      }

      return { success: false, error: 'File not found' };
    } catch (error) {
      console.error('[IPC] attachments:open error:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  });

  console.log('[Main] IPC handlers registered');
}
