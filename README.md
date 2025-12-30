# Notebook Pro

A offline desktop note-taking application with local AI capabilities for meeting transcription and intelligent note enhancement.

Built with Electron, React, TypeScript, and powered by local AI engines (Ollama & Whisper).

## ✨ Core Features

### 📝 Rich Text Editing
- **TipTap-powered editor** with comprehensive formatting options
- **Text formatting**: Bold, italic, underline, strikethrough
- **Headings**: H1, H2, H3 for document structure
- **Lists**: Bullet lists, numbered lists, and task lists with checkboxes
- **Text alignment**: Left, center, right alignment
- **Code blocks**: Syntax-highlighted code blocks with 100+ languages
- **Tables**: Insert and edit tables with context menu controls
- **Indentation**: Increase/decrease indent for nested lists
- **Auto-save**: Notes save automatically 1 second after you stop typing

### 📁 Organization & Management
- **Folders**: Create unlimited folders to organize your notes
- **Collapsible sidebar**: Minimize the folder panel for more workspace
- **Note search**: Full-text search across all notes with live results
- **Search filters**: Filter by folder, date range, or content
- **File attachments**: Attach any file type to notes (PDFs, images, documents, etc.)
- **Version history**: View and restore previous versions of any note
- **Context menu**: Right-click notes for quick actions (pin, flag, duplicate, move, delete)

### 🎤 Audio Recording & Transcription
- **One-click recording**: Record meetings, lectures, or voice notes
- **Real-time transcription**: Automatic transcription using local Whisper AI
- **Multiple Whisper models**: Choose base, small, or medium models for quality/speed balance
- **System audio capture**: Record both your microphone and meeting participants (with setup)
- **Microphone-only mode**: Works out of the box for voice notes

### ✨ AI Enhancement
- **Local AI processing**: Transform transcripts into structured summaries using Ollama
- **Intelligent formatting**: Automatically creates headings, bullet points, and action items
- **Action item detection**: Converts tasks into interactive checkboxes
- **Context awareness**: Integrates AI-generated content with existing notes
- **Model selection**: Choose from multiple Ollama models for different use cases

### 🔒 Privacy & Security
- **Complete privacy**: All data stays on your device - zero cloud dependencies
- **Local storage**: SQLite database with encryption support
- **No telemetry**: No tracking, analytics, or data collection
- **Offline-first**: Works completely offline, no internet required
- **Auto-cleanup**: Audio files automatically deleted after transcription

### 🎨 User Interface
- **Beautiful design**: Simple and clearn user interface
- **Dark mode support**: Automatic system theme detection
- **Three-column layout**: Folders | Notes list | Editor
- **Responsive**: Adapts to different window sizes
- **Keyboard shortcuts**: Common shortcuts for bold, italic, etc.

## 🚀 Quick Start

### Prerequisites

**Required:**
- Node.js v18-v20 (LTS recommended)
- npm or yarn

**Optional (for AI features):**
- [Ollama](https://ollama.com) - AI text generation and enhancement
- [Whisper.cpp](https://github.com/ggerganov/whisper.cpp) - Audio transcription

### Installation

```bash
# 1. Navigate to project directory
cd Notes_App

# 2. Install dependencies
npm install

# 3. Run the app
npm run dev
```

The app will launch automatically with a three-column interface.

### First Steps

1. **Create a folder**: Click **+** next to "Folders" in the left sidebar
2. **Select the folder**: Click on the folder you just created
3. **Create a note**: Click the **+** button in the notes list
4. **Start typing**: Notes auto-save 1 second after you stop typing
5. **Format text**: Use the toolbar to add headings, lists, bold, italic, etc.
6. **Attach files**: Click the paperclip icon to attach files to your note

## 🤖 Setting Up AI Features

### Install Ollama (AI Text Generation)

**macOS/Linux:**
```bash
curl -fsSL https://ollama.com/install.sh | sh
```

**Windows:**
Download the installer from [ollama.com](https://ollama.com)

**Download a model:**
```bash
# Recommended model for balanced performance
ollama pull llama3.2:3b

# Alternative: Higher quality, slower
ollama pull gemma2:9b
```

**Verify:**
```bash
ollama list
# Should show the downloaded model
```

### Install Whisper (Audio Transcription)

**macOS:**
```bash
brew install whisper-cpp
```

**Linux:**
```bash
# Ubuntu/Debian
sudo apt install whisper-cpp

# Or build from source
git clone https://github.com/ggerganov/whisper.cpp
cd whisper.cpp
make
```

**Windows:**
Download from [whisper.cpp releases](https://github.com/ggerganov/whisper.cpp/releases)

**Download better models** (optional but highly recommended):
```bash
# Create models directory
mkdir -p ~/whisper-models

# Download small model (recommended - good balance of speed/accuracy)
cd ~/whisper-models
curl -L -o ggml-small.en.bin https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-small.en.bin

# Download medium model (best accuracy)
curl -L -o ggml-medium.en.bin https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-medium.en.bin
```

**Verify:**
```bash
whisper-cli --help
# Should display help information
```

### System Audio Setup (Optional - for Meeting Recording)

To capture both your voice and meeting participants (Zoom, Teams, etc.):

**macOS:**
```bash
# 1. Install BlackHole virtual audio device
brew install blackhole-2ch

# 2. Restart Core Audio daemon
sudo killall coreaudiod

# 3. Open Audio MIDI Setup (Applications → Utilities → Audio MIDI Setup)
# 4. Click + → Create Multi-Output Device
# 5. Check both "BlackHole 2ch" and your speakers/headphones
# 6. Right-click Multi-Output Device → "Use This Device For Sound Output"
# 7. Set Multi-Output Device as system output in System Settings → Sound
```

**Windows:**
1. Install [VB-Audio Virtual Cable](https://vb-audio.com/Cable/) (free)
2. Set Virtual Cable as your default playback device
3. Configure Virtual Cable to route to your speakers

**Linux:**
Use PulseAudio or PipeWire for audio routing:
```bash
# Example with PulseAudio
pactl load-module module-null-sink sink_name=virtual_output
pactl load-module module-loopback source=virtual_output.monitor
```

**Note:** Microphone-only recording works out of the box without any setup!

## 📖 Usage Guide

### Creating & Editing Notes

1. **Create a note**: Click **+** in the notes list (select a folder first)
2. **Edit the title**: Click on "Untitled Note" to rename
3. **Format text**: Use the toolbar for:
   - Headings (H1, H2, H3)
   - Bold, Italic, Underline, Strikethrough
   - Text alignment (left, center, right)
   - Bullet lists, numbered lists, task lists
   - Code blocks with syntax highlighting
   - Tables (3x3 by default, right-click to edit)
   - Indentation (increase/decrease)
4. **Auto-save**: Notes save automatically - no save button needed

### Attaching Files

1. **Open a note** in the editor
2. **Click the paperclip icon** in the toolbar
3. **Select one or more files** from your computer
4. **Files appear below the toolbar** with name, size, and type
5. **Click a file** to open it with your default application
6. **Hover and click X** to delete an attachment

Supported file types: All file types (PDFs, images, documents, spreadsheets, etc.)

### Recording & Transcription

1. **Select a Whisper model** (dropdown next to Record button):
   - **Base**: Fast, lower accuracy (~10-15% error rate)
   - **Small** ⭐ Recommended - Good balance (~3-8% error rate)
   - **Medium**: Best accuracy, slower (~1-5% error rate)

2. **Click Record** to start capturing audio
   - Microphone-only works immediately
   - For system audio (meetings), complete the setup above first

3. **Click Stop Recording** when done
   - Recording stops and saves

4. **Transcription happens automatically**
   - Progress shows in the note editor
   - Can take 1-5 minutes depending on length and model

5. **AI Enhancement runs automatically** (if Ollama is installed)
   - Creates structured summary with headings
   - Identifies action items as checkboxes
   - Integrates with any existing note content

6. **Cancel anytime**:
   - During recording: Click "Cancel Recording"
   - During transcription: Click "Cancel" to stop
   - During AI enhancement: Click "Cancel" to skip

### Searching Notes

1. **Click the search icon** (🔍) in the top bar
2. **Type your search query** - results appear instantly
3. **Use filters** to narrow results:
   - Filter by folder
   - Filter by date range
   - Filter by content
4. **Click a result** to open the note
5. **Clear search** to return to folder view

### Version History

1. **Open a note** you want to view history for
2. **Click the history icon** (⏱️) in the editor toolbar
3. **Browse previous versions** with timestamps
4. **Click "Restore"** to revert to any version
5. **Current version is preserved** in history before restoring

### Context Menu Actions

Right-click any note in the list for quick actions:
- **Open in new window** (coming soon)
- **Pin at top**: Keep important notes at the top of the list
- **Flag note**: Mark notes for follow-up (shows red flag)
- **Duplicate note**: Create a copy with "(Copy)" suffix
- **Tag**: Organize with tags (coming soon)
- **Move to**: Move note to a different folder
- **Delete note**: Remove note (with confirmation)

### Settings

Click the settings icon (⚙️) in the sidebar footer to configure:
- **Theme**: Light, dark, or system default
- **Font size**: Small, medium, large, extra large
- **Sort order**: By date updated, date created, or title
- **Whisper model**: Default model for transcription
- **Ollama model**: Model for AI enhancement

## 🗂️ Data Storage

### Database Location

Your notes are stored in a local SQLite database:

**macOS:**
```
~/Library/Application Support/notebook-pro/localnote.db
```

**Linux:**
```
~/.config/notebook-pro/localnote.db
```

**Windows:**
```
%APPDATA%\notebook-pro\localnote.db
```

### Attachments Storage

Attached files are stored separately:

**macOS:**
```
~/Library/Application Support/notebook-pro/attachments/
```

**Linux:**
```
~/.config/notebook-pro/attachments/
```

**Windows:**
```
%APPDATA%\notebook-pro\attachments\
```

### Audio Files (Temporary)

- Audio recordings are stored temporarily during transcription
- **Automatically deleted** after transcription and enhancement complete
- Location: `~/Library/Application Support/notebook-pro/temp/audio/`

### What's Stored

✅ **Preserved:**
- Notes with full content and formatting
- File attachments (until manually deleted)
- Version history for all notes
- Folder structure and organization
- User settings and preferences

❌ **Automatically Deleted:**
- Raw audio recordings (after transcription completes)
- Temporary transcript files
- Audio files older than 7 days (cleanup on app start)

### Backup Recommendations

To backup your data:
```bash
# macOS
cp ~/Library/Application\ Support/notebook-pro/localnote.db ~/Desktop/notebook-backup.db
cp -r ~/Library/Application\ Support/notebook-pro/attachments ~/Desktop/attachments-backup

# Linux
cp ~/.config/notebook-pro/localnote.db ~/Desktop/notebook-backup.db
cp -r ~/.config/notebook-pro/attachments ~/Desktop/attachments-backup
```

## 🏗️ Architecture

### Tech Stack

- **App Shell**: Electron 28+ with context isolation and security best practices
- **Frontend**: React 18 + Vite + TypeScript
- **UI Framework**: Tailwind CSS + shadcn/ui components
- **Editor**: TipTap (ProseMirror-based headless rich text editor)
- **Syntax Highlighting**: Lowlight (highlight.js) with 100+ languages
- **Tables**: TipTap table extensions with context menu
- **Database**: better-sqlite3 (local SQLite with native bindings)
- **State Management**: TanStack Query (React Query) for server state
- **Audio Recording**: Web Audio API (MediaRecorder)
- **AI Integration**: Node.js child_process with Whisper.cpp & Ollama CLI

### Project Structure

```
notebook-pro/
├── src/
│   ├── main/                      # Electron main process
│   │   ├── index.ts               # App entry, window creation, IPC handlers
│   │   ├── database/              # SQLite data layer
│   │   │   ├── db.ts              # Database initialization & migrations
│   │   │   ├── schema.sql         # Database schema
│   │   │   ├── types.ts           # TypeScript interfaces
│   │   │   └── repositories/      # Data access layer (Repository pattern)
│   │   │       ├── NoteRepository.ts
│   │   │       ├── FolderRepository.ts
│   │   │       └── AttachmentRepository.ts
│   │   └── services/              # Background services
│   │       ├── aiService.ts       # Ollama & Whisper integration
│   │       └── audioService.ts    # Audio recording & file management
│   ├── preload/
│   │   └── index.ts               # Secure IPC bridge (contextBridge)
│   ├── renderer/                  # React app (browser process)
│   │   ├── App.tsx                # Main layout & routing
│   │   ├── components/
│   │   │   ├── layout/            # Sidebar, TitleBar, MainLayout
│   │   │   ├── notes/             # NoteList, NoteListItem
│   │   │   ├── editor/            # NoteEditor, TipTapEditor, EditorMenuBar
│   │   │   │   ├── AttachmentList.tsx
│   │   │   │   ├── TableContextMenu.tsx
│   │   │   │   └── VersionHistory.tsx
│   │   │   ├── search/            # SearchBar, SearchFilters
│   │   │   └── ui/                # shadcn/ui components (Button, Input, etc.)
│   │   ├── contexts/
│   │   │   └── SettingsContext.tsx # App settings (theme, font size, etc.)
│   │   └── lib/
│   │       └── utils.ts           # Utility functions
│   ├── shared/
│   │   └── constants.ts           # Shared constants
│   └── styles/
│       └── globals.css            # Tailwind imports & global styles
├── scripts/
│   ├── vite-plugin-fix-electron.ts  # Fixes Electron imports during build
│   └── fix-electron-imports.js      # Post-build import fixes
├── package.json
├── electron.vite.config.ts        # Electron + Vite configuration
├── tailwind.config.js             # Tailwind CSS configuration
├── tsconfig.json                  # TypeScript configuration
├── README.md                      # This file
└── GUIDES.md                      # Detailed user guides
```

### Security Model

- ✅ **Context Isolation**: Enabled (prevents renderer from accessing Node.js directly)
- ✅ **No Node Integration** in renderer process
- ✅ **Typed IPC Bridge** via contextBridge (secure communication)
- ✅ **Sandbox**: Disabled for preload (required for better-sqlite3)
- ✅ **All data local** - no external APIs or cloud services
- ✅ **No telemetry** - complete privacy, zero tracking
- ✅ **CSP headers** - Content Security Policy for XSS protection

### Database Schema

```sql
-- Folders for organization
folders (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  parent_id TEXT,  -- For nested folders (future feature)
  created_at TEXT NOT NULL
)

-- Notes with rich content
notes (
  id TEXT PRIMARY KEY,
  folder_id TEXT NOT NULL,
  title TEXT NOT NULL,
  content_json TEXT NOT NULL,  -- TipTap JSON format
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (folder_id) REFERENCES folders(id) ON DELETE CASCADE
)

-- Version history for all edits
note_versions (
  id TEXT PRIMARY KEY,
  note_id TEXT NOT NULL,
  title TEXT NOT NULL,
  content_json TEXT NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY (note_id) REFERENCES notes(id) ON DELETE CASCADE
)

-- File attachments
attachments (
  id TEXT PRIMARY KEY,
  note_id TEXT NOT NULL,
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  file_type TEXT NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY (note_id) REFERENCES notes(id) ON DELETE CASCADE
)
```

## 🚦 System Requirements

### Minimum Requirements
- **OS**: macOS 10.13+, Windows 10+, or modern Linux (Ubuntu 18.04+)
- **RAM**: 4GB
- **Disk**: 2GB for app + AI models
- **Node.js**: v18-v20 (for development)

### Recommended for AI Features
- **RAM**: 8GB+ (for larger Ollama models)
- **CPU**: Multi-core processor (for faster transcription)
- **Disk**: 5GB+ (for multiple Whisper models and Ollama models)

### Tested Platforms
- ✅ macOS 13 (Ventura) and later
- ✅ Windows 11
- ✅ Ubuntu 22.04 LTS

## 📝 License

MIT License - See LICENSE file for details

## 🙏 Acknowledgments

This project builds on excellent open-source tools:

- [Electron](https://www.electronjs.org/) - Cross-platform desktop apps
- [React](https://react.dev/) - UI framework
- [TipTap](https://tiptap.dev/) - Headless rich text editor
- [Ollama](https://ollama.com/) - Local AI models
- [Whisper.cpp](https://github.com/ggerganov/whisper.cpp) - Fast audio transcription
- [shadcn/ui](https://ui.shadcn.com/) - Beautiful UI components
- [Tailwind CSS](https://tailwindcss.com/) - Utility-first CSS framework
- [TanStack Query](https://tanstack.com/query) - Data fetching and caching

## 📞 Support

For issues, questions, or feature requests:

1. **Check this README** - Most common issues covered above
2. **Consult GUIDES.md** - Detailed setup guides for audio and AI features
3. **Check console logs** - View → Developer → Toggle Developer Tools
4. **Test with simpler setup** - Try microphone-only recording first

---

## Disclaimer

A portion of the code, README, and GUIDES was created using GenAI tools Claude and Cursor