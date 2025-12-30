/**
 * Application-wide constants
 * This file contains all magic numbers and strings used throughout the app
 */

// Editor Configuration
export const EDITOR_DEBOUNCE_MS = 1000; // Debounce delay for auto-saving notes
export const MAX_NOTE_TITLE_LENGTH = 500; // Maximum characters for note title
export const MAX_NOTE_CONTENT_SIZE = 10_000_000; // 10MB max content size

// Font Sizes
export const FONT_SIZES = {
  SMALL: 'small',
  MEDIUM: 'medium',
  LARGE: 'large',
} as const;

export const FONT_SIZE_CLASSES = {
  [FONT_SIZES.SMALL]: 'prose-sm',
  [FONT_SIZES.MEDIUM]: 'prose',
  [FONT_SIZES.LARGE]: 'prose-lg',
} as const;

// Theme
export const THEMES = {
  LIGHT: 'light',
  DARK: 'dark',
  SYSTEM: 'system',
} as const;

// Note Versions
export const MAX_NOTE_VERSIONS = 10; // Keep only last N versions
export const VERSION_CLEANUP_THRESHOLD = 10; // Clean up when exceeding this number

// Database
export const DB_WAL_CHECKPOINT_INTERVAL_MS = 30000; // 30 seconds
export const DB_BACKUP_RETENTION_DAYS = 30;

// Encryption
export const ENCRYPTION = {
  ALGORITHM: 'aes-256-gcm',
  KEY_LENGTH: 32, // 256 bits
  IV_LENGTH: 16,
  AUTH_TAG_LENGTH: 16,
  PBKDF2_ITERATIONS: 100_000,
  ENCRYPTED_PREFIX: 'enc:',
} as const;

// Audio Recording
export const AUDIO = {
  SAMPLE_RATE: 16000, // Whisper prefers 16kHz
  CHANNELS: 1, // Mono
  MAX_RECORDING_DURATION_MS: 3600000, // 1 hour
  CLEANUP_OLDER_THAN_DAYS: 7, // Delete recordings older than 7 days
} as const;

// AI/LLM
export const AI = {
  DEFAULT_MODEL: 'llama3.2:3b',
  DEFAULT_WHISPER_MODEL: 'ggml-small.en.bin',
  MAX_CONTEXT_LENGTH: 8192,
  TEMPERATURE: 0.7,
  MAX_RETRIES: 3,
  TIMEOUT_MS: 30000, // 30 seconds
} as const;

// UI
export const UI = {
  SIDEBAR_WIDTH: 280,
  SIDEBAR_COLLAPSED_WIDTH: 60,
  TOAST_DURATION_MS: 3000,
  MODAL_ANIMATION_MS: 200,
} as const;

// Search
export const SEARCH = {
  DEBOUNCE_MS: 300,
  MIN_QUERY_LENGTH: 2,
  MAX_RESULTS: 100,
} as const;

// Sort Orders
export const SORT_ORDERS = {
  NEWEST_FIRST: 'desc',
  OLDEST_FIRST: 'asc',
} as const;

// Templates
export const TEMPLATES = {
  BLANK: 'blank',
  MEETING_NOTES: 'meeting_notes',
  DAILY_JOURNAL: 'daily_journal',
  PROJECT_NOTES: 'project_notes',
  RESEARCH: 'research',
} as const;

// Local Storage Keys
export const STORAGE_KEYS = {
  SETTINGS: 'settings',
  LAST_NOTE_ID: 'lastNoteId',
  SIDEBAR_WIDTH: 'sidebarWidth',
  THEME: 'theme',
} as const;

// File Paths (relative to user data)
export const FILE_PATHS = {
  DATABASE: 'localnote.db',
  ENCRYPTION_KEY: '.dbkey',
  AUDIO_RECORDINGS: 'recordings',
  EXPORTS: 'exports',
  BACKUPS: 'backups',
} as const;

// Validation Rules
export const VALIDATION = {
  MIN_FOLDER_NAME_LENGTH: 1,
  MAX_FOLDER_NAME_LENGTH: 100,
  MIN_NOTE_TITLE_LENGTH: 0,
  MAX_NOTE_TITLE_LENGTH,
  ALLOWED_AUDIO_FORMATS: ['webm', 'wav', 'mp3', 'ogg'],
  MAX_FILE_SIZE_MB: 100,
} as const;

// Error Messages
export const ERROR_MESSAGES = {
  GENERIC: 'An unexpected error occurred. Please try again.',
  NETWORK: 'Network error. Please check your connection.',
  NOT_FOUND: 'The requested resource was not found.',
  UNAUTHORIZED: 'You are not authorized to perform this action.',
  ENCRYPTION_FAILED: 'Failed to encrypt/decrypt data. Your data may be corrupted.',
  DATABASE_ERROR: 'Database error occurred. Please restart the application.',
  AUDIO_PERMISSION: 'Microphone permission denied. Please enable it in system settings.',
  AI_SERVICE_ERROR: 'AI service is unavailable. Please check if Ollama is running.',
} as const;

// Success Messages
export const SUCCESS_MESSAGES = {
  NOTE_SAVED: 'Note saved successfully',
  NOTE_DELETED: 'Note deleted successfully',
  FOLDER_CREATED: 'Folder created successfully',
  FOLDER_DELETED: 'Folder deleted successfully',
  SETTINGS_SAVED: 'Settings saved successfully',
  EXPORT_COMPLETED: 'Export completed successfully',
} as const;

// Feature Flags (for gradual rollout)
export const FEATURES = {
  ENABLE_CLOUD_SYNC: false,
  ENABLE_COLLABORATION: false,
  ENABLE_PLUGINS: false,
  ENABLE_CUSTOM_THEMES: false,
} as const;

// Types
export type FontSize = typeof FONT_SIZES[keyof typeof FONT_SIZES];
export type Theme = typeof THEMES[keyof typeof THEMES];
export type SortOrder = typeof SORT_ORDERS[keyof typeof SORT_ORDERS];
export type TemplateId = typeof TEMPLATES[keyof typeof TEMPLATES];
