import { useEffect, useState, useRef } from 'react';
import { useQueryClient, useQuery } from '@tanstack/react-query';
import { MicIcon, SparklesIcon, HistoryIcon, ChevronDownIcon, XIcon } from 'lucide-react';
import { TipTapEditor } from './TipTapEditor';
import { AttachmentList } from './AttachmentList';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { TemplateSelectionModal } from '../templates/TemplateSelectionModal';
import { useSettings } from '../../contexts/SettingsContext';
import type { Note, NoteVersion } from '../../../main/database/types';
import type { JSONContent } from '@tiptap/react';
import { AudioRecorder } from '../../services/audioRecorder';
import { getTemplateById } from '../../../main/templates/templateDefinitions';

interface NoteEditorProps {
  note: Note | null;
  folderId: string | null;
  onNoteChange: (note: Note) => void;
}

// Helper function to extract plain text from TipTap JSON
const extractTextFromJSON = (json: JSONContent): string => {
  if (!json) return '';

  let text = '';

  if (json.type === 'text') {
    return json.text || '';
  }

  if (json.content && Array.isArray(json.content)) {
    for (const child of json.content) {
      const childText = extractTextFromJSON(child);
      text += childText;

      // Add spacing for block elements
      if (child.type === 'paragraph' || child.type === 'heading') {
        text += '\n\n';
      }
    }
  }

  return text;
};

export function NoteEditor({ note, folderId, onNoteChange }: NoteEditorProps) {
  const { fontSize, selectedOllamaModel, setSelectedOllamaModel, selectedWhisperModel, defaultTemplate } = useSettings();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState<JSONContent>({ type: 'doc', content: [] });
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [lastTranscript, setLastTranscript] = useState<string>('');
  const [currentAudioPath, setCurrentAudioPath] = useState<string | null>(null);
  const [showVersions, setShowVersions] = useState(false);
  const [showModelSelector, setShowModelSelector] = useState(false);
  const [showWhisperModelSelector, setShowWhisperModelSelector] = useState(false);
  const [showTemplateSelector, setShowTemplateSelector] = useState(false);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('blank');
  const queryClient = useQueryClient();
  const audioRecorder = useRef(new AudioRecorder());

  // Fetch available Ollama models
  const { data: availableModels = [] } = useQuery({
    queryKey: ['ollamaModels'],
    queryFn: async () => {
      const result = await window.electronAPI.ai.listModels();
      return result.success ? result.models || [] : [];
    },
  });

  // Fetch available Whisper models
  const { data: availableWhisperModels = [] } = useQuery({
    queryKey: ['whisperModels'],
    queryFn: async () => {
      const result = await window.electronAPI.ai.listWhisperModels();
      return result.success ? result.models || [] : [];
    },
  });

  // Fetch versions for current note
  const { data: versions = [] } = useQuery({
    queryKey: ['noteVersions', note?.id],
    queryFn: async () => {
      if (!note?.id) return [];
      const result = await window.electronAPI.notes.getVersions(note.id, 10);
      return result.success ? result.data || [] : [];
    },
    enabled: !!note?.id && showVersions,
  });

  // Fetch attachments for current note
  const { data: attachments = [], refetch: refetchAttachments } = useQuery({
    queryKey: ['noteAttachments', note?.id],
    queryFn: async () => {
      if (!note?.id) return [];
      const result = await window.electronAPI.attachments.getForNote(note.id);
      return result.success ? result.data || [] : [];
    },
    enabled: !!note?.id,
  });

  useEffect(() => {
    if (note) {
      setTitle(note.title);
      try {
        setContent(JSON.parse(note.content_json));
      } catch {
        setContent({ type: 'doc', content: [] });
      }
    } else {
      setTitle('');
      setContent({ type: 'doc', content: [] });
    }
  }, [note?.id]);

  const handleSave = async (newTitle: string, newContent: JSONContent) => {
    if (!note && !newTitle && !newContent.content?.length) return;

    const result = await window.electronAPI.notes.save({
      id: note?.id,
      folder_id: folderId || 'default',
      title: newTitle || 'Untitled Note',
      content_json: JSON.stringify(newContent),
      template_id: selectedTemplateId,
    });

    if (result.success && result.data) {
      onNoteChange(result.data);
      queryClient.invalidateQueries({ queryKey: ['notes', folderId] });
    }
  };

  const handleTitleChange = (newTitle: string) => {
    setTitle(newTitle);
    if (note) {
      handleSave(newTitle, content);
    }
  };

  const handleContentChange = (newContent: JSONContent) => {
    setContent(newContent);
    if (note) {
      handleSave(title, newContent);
    }
  };

  const handleRecord = async () => {
    if (isRecording) {
      // Stop recording and start transcription
      const recordResult = await audioRecorder.current.stopRecording();
      setIsRecording(false);
      setIsTranscribing(true); // Show transcribing indicator

      if (recordResult.success && recordResult.audioBlob) {
        console.log('[NoteEditor] Recording stopped, blob size:', recordResult.audioBlob.size);

        // Convert to base64 and send to main process for transcription
        const base64Audio = await audioRecorder.current.convertBlobToBase64(recordResult.audioBlob);
        const result = await window.electronAPI.audio.saveAudioData(
          base64Audio,
          recordResult.audioBlob.type,
          selectedWhisperModel
        );

        // Track the audio file path for cleanup
        if (result.path) {
          setCurrentAudioPath(result.path);
        }

        setIsTranscribing(false); // Transcription complete

        if (result.success && result.transcription?.success && result.transcription.transcript) {
          console.log('[NoteEditor] Transcription:', result.transcription.transcript);
          setLastTranscript(result.transcription.transcript);

          // Automatically enhance notes with the transcript
          // This combines existing notes + transcript into one seamless enhanced note
          setIsEnhancing(true);

          try {
            const noteText = extractTextFromJSON(content).trim();
            const template = getTemplateById(selectedTemplateId);
            const templateStructure = template?.structure || '';

            const enhanceResult = await window.electronAPI.ai.enhance(
              noteText,
              result.transcription.transcript,
              selectedOllamaModel,
              templateStructure
            );

            if (enhanceResult.success && enhanceResult.enhancedContent) {
              console.log('[NoteEditor] Auto-enhancement complete');

              // Parse and replace content with enhanced version
              const enhancedLines = enhanceResult.enhancedContent.split('\n');
              const enhancedNodes: any[] = [];

              for (const line of enhancedLines) {
                if (line.startsWith('### ')) {
                  enhancedNodes.push({
                    type: 'heading',
                    attrs: { level: 3 },
                    content: [{ type: 'text', text: line.replace('### ', '') }],
                  });
                } else if (line.startsWith('## ')) {
                  enhancedNodes.push({
                    type: 'heading',
                    attrs: { level: 2 },
                    content: [{ type: 'text', text: line.replace('## ', '') }],
                  });
                } else if (line.startsWith('# ')) {
                  enhancedNodes.push({
                    type: 'heading',
                    attrs: { level: 1 },
                    content: [{ type: 'text', text: line.replace('# ', '') }],
                  });
                } else if (line.startsWith('- [ ] ')) {
                  enhancedNodes.push({
                    type: 'taskList',
                    content: [{
                      type: 'taskItem',
                      attrs: { checked: false },
                      content: [{ type: 'paragraph', content: [{ type: 'text', text: line.replace('- [ ] ', '') }] }],
                    }],
                  });
                } else if (line.startsWith('- ')) {
                  enhancedNodes.push({
                    type: 'bulletList',
                    content: [{
                      type: 'listItem',
                      content: [{ type: 'paragraph', content: [{ type: 'text', text: line.replace('- ', '') }] }],
                    }],
                  });
                } else if (line.trim()) {
                  enhancedNodes.push({
                    type: 'paragraph',
                    content: [{ type: 'text', text: line }],
                  });
                }
              }

              const newContent = {
                type: 'doc',
                content: enhancedNodes,
              };

              setContent(newContent);
              handleContentChange(newContent);
            }
          } finally {
            setIsEnhancing(false);

            // Always delete the audio file after processing (success or failure)
            if (result.path) {
              console.log('[NoteEditor] Deleting audio file:', result.path);
              await window.electronAPI.audio.deleteFile(result.path);
              setCurrentAudioPath(null);
            }
          }
        } else {
          // Transcription failed, clear the transcribing state and delete audio file
          setIsTranscribing(false);
          if (result.path) {
            console.log('[NoteEditor] Transcription failed, deleting audio file:', result.path);
            await window.electronAPI.audio.deleteFile(result.path);
            setCurrentAudioPath(null);
          }
        }
      } else {
        console.error('[NoteEditor] Failed to record audio:', recordResult.error);
        setIsTranscribing(false);
      }
    } else {
      // Start recording
      const result = await audioRecorder.current.startRecording();
      if (result.success) {
        setIsRecording(true);
        console.log('[NoteEditor] Real audio recording started');

        // Show template selector immediately after recording starts
        setShowTemplateSelector(true);
      } else {
        console.error('[NoteEditor] Failed to start recording:', result.error);
      }
    }
  };

  const handleTemplateSelect = (templateId: string) => {
    setSelectedTemplateId(templateId);
    setShowTemplateSelector(false);
    console.log('[NoteEditor] Template selected:', templateId);
  };

  const handleRestoreVersion = async (version: NoteVersion) => {
    if (!note) return;

    const result = await window.electronAPI.notes.restoreVersion(note.id, version.id);
    if (result.success && result.data) {
      onNoteChange(result.data);
      setShowVersions(false);
      queryClient.invalidateQueries({ queryKey: ['noteVersions', note.id] });
    }
  };

  const handleEnhance = async () => {
    setIsEnhancing(true);

    // Extract plain text from TipTap JSON
    const noteText = extractTextFromJSON(content).trim();
    const template = getTemplateById(selectedTemplateId);
    const templateStructure = template?.structure || '';

    const result = await window.electronAPI.ai.enhance(noteText, lastTranscript, selectedOllamaModel, templateStructure);

    if (result.success && result.enhancedContent) {
      console.log('[NoteEditor] Enhancement complete');

      // Parse the enhanced content and add to editor
      const enhancedLines = result.enhancedContent.split('\n');
      const enhancedNodes: any[] = [];

      for (const line of enhancedLines) {
        if (line.startsWith('### ')) {
          enhancedNodes.push({
            type: 'heading',
            attrs: { level: 3 },
            content: [{ type: 'text', text: line.replace('### ', '') }],
          });
        } else if (line.startsWith('## ')) {
          enhancedNodes.push({
            type: 'heading',
            attrs: { level: 2 },
            content: [{ type: 'text', text: line.replace('## ', '') }],
          });
        } else if (line.startsWith('# ')) {
          enhancedNodes.push({
            type: 'heading',
            attrs: { level: 1 },
            content: [{ type: 'text', text: line.replace('# ', '') }],
          });
        } else if (line.startsWith('- [ ] ')) {
          enhancedNodes.push({
            type: 'taskList',
            content: [{
              type: 'taskItem',
              attrs: { checked: false },
              content: [{ type: 'paragraph', content: [{ type: 'text', text: line.replace('- [ ] ', '') }] }],
            }],
          });
        } else if (line.startsWith('- ')) {
          enhancedNodes.push({
            type: 'bulletList',
            content: [{
              type: 'listItem',
              content: [{ type: 'paragraph', content: [{ type: 'text', text: line.replace('- ', '') }] }],
            }],
          });
        } else if (line.trim()) {
          enhancedNodes.push({
            type: 'paragraph',
            content: [{ type: 'text', text: line }],
          });
        }
      }

      const newContent = {
        type: 'doc',
        content: enhancedNodes,
      };

      setContent(newContent);
      handleContentChange(newContent);
    }

    setIsEnhancing(false);
  };

  const handleCancelRecording = () => {
    console.log('[NoteEditor] Canceling recording...');
    audioRecorder.current.cancelRecording();
    setIsRecording(false);
  };

  const handleCancelTranscription = async () => {
    console.log('[NoteEditor] Canceling transcription...');
    // Delete the audio file if it exists
    if (currentAudioPath) {
      await window.electronAPI.audio.deleteFile(currentAudioPath);
      setCurrentAudioPath(null);
    }
    // Note: Transcription happens in main process, so we can't actually stop it
    // But we can reset the UI state to allow user to continue working
    setIsTranscribing(false);
  };

  const handleCancelEnhancement = async () => {
    console.log('[NoteEditor] Canceling AI enhancement...');
    // Delete the audio file if it exists
    if (currentAudioPath) {
      await window.electronAPI.audio.deleteFile(currentAudioPath);
      setCurrentAudioPath(null);
    }
    // Note: Enhancement happens in main process via Ollama, so we can't actually stop it
    // But we can reset the UI state to allow user to continue working
    setIsEnhancing(false);
  };

  const handleAttachFile = async () => {
    if (!note) return;

    try {
      const result = await window.electronAPI.attachments.upload(note.id);
      if (result.success) {
        refetchAttachments();
      }
    } catch (error) {
      console.error('[NoteEditor] Attach file error:', error);
    }
  };

  if (!note && !folderId) {
    return (
      <div className="flex-1 flex items-center justify-center bg-white dark:bg-gray-900">
        <div className="text-center text-gray-500 dark:text-gray-400">
          <p className="text-lg">Select a note or create a new one</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-white dark:bg-gray-900">
      {/* Toolbar */}
      <div className="border-b border-gray-200 dark:border-gray-700 p-4 flex items-center gap-2">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-0">
            <Button
              variant={isRecording ? 'destructive' : 'outline'}
              size="sm"
              onClick={handleRecord}
              disabled={isTranscribing || isEnhancing}
              className={`${isTranscribing ? 'animate-pulse' : ''} rounded-r-none border-r-0`}
            >
              <MicIcon className="h-4 w-4 mr-2" />
              {isRecording ? 'Stop Recording' : isTranscribing ? 'Transcribing...' : 'Record'}
            </Button>

            <div className="relative">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowWhisperModelSelector(!showWhisperModelSelector)}
                disabled={isRecording || isTranscribing || isEnhancing}
                className="rounded-l-none px-2"
                title="Select Whisper model"
              >
                <ChevronDownIcon className="h-4 w-4" />
              </Button>

            {showWhisperModelSelector && availableWhisperModels.length > 0 && (
              <div className="absolute top-full mt-1 right-0 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg z-10 w-64 max-h-80 overflow-y-auto">
                <div className="p-2">
                  <div className="flex items-center justify-between mb-2 px-2">
                    <h3 className="text-sm font-semibold dark:text-gray-200">Select Whisper Model</h3>
                    <button
                      onClick={() => setShowWhisperModelSelector(false)}
                      className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
                    >
                      ✕
                    </button>
                  </div>
                  <div className="space-y-1">
                    {availableWhisperModels.map((model) => (
                      <button
                        key={model}
                        onClick={() => {
                          setSelectedWhisperModel(model);
                          setShowWhisperModelSelector(false);
                        }}
                        className={`w-full text-left px-2 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded text-sm dark:text-gray-300 ${
                          selectedWhisperModel === model ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 font-medium' : ''
                        }`}
                      >
                        <div className="font-mono">{model}</div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          {model.includes('small') ? 'Recommended - Good balance' :
                           model.includes('medium') ? 'Best accuracy - Slower' :
                           model.includes('base') ? 'Fast - Lower accuracy' : 'Custom model'}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
            </div>
          </div>

          {/* Cancel button for recording */}
          {isRecording && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleCancelRecording}
              title="Cancel recording"
            >
              <XIcon className="h-4 w-4 mr-1" />
              Cancel
            </Button>
          )}

          {/* Cancel button for transcription */}
          {isTranscribing && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleCancelTranscription}
              title="Cancel transcription"
            >
              <XIcon className="h-4 w-4 mr-1" />
              Cancel
            </Button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-0">
            <Button
              variant="outline"
              size="sm"
              onClick={handleEnhance}
              disabled={isRecording || isTranscribing || isEnhancing}
              className={`${isTranscribing || isEnhancing ? 'animate-pulse' : ''} rounded-r-none border-r-0`}
            >
              <SparklesIcon className={`h-4 w-4 mr-2 ${isTranscribing || isEnhancing ? 'animate-spin' : ''}`} />
              {isTranscribing ? 'Transcribing...' : isEnhancing ? 'AI is thinking...' : 'Enhance with AI'}
            </Button>

            <div className="relative">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowModelSelector(!showModelSelector)}
                disabled={isRecording || isTranscribing || isEnhancing}
                className="rounded-l-none px-2"
                title="Select model"
              >
                <ChevronDownIcon className="h-4 w-4" />
              </Button>

            {showModelSelector && availableModels.length > 0 && (
              <div className="absolute top-full mt-1 right-0 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg z-10 w-64 max-h-80 overflow-y-auto">
                <div className="p-2">
                  <div className="flex items-center justify-between mb-2 px-2">
                    <h3 className="text-sm font-semibold dark:text-gray-200">Select Model</h3>
                    <button
                      onClick={() => setShowModelSelector(false)}
                      className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
                    >
                      ✕
                    </button>
                  </div>
                  <div className="space-y-1">
                    {availableModels.map((model) => (
                      <button
                        key={model}
                        onClick={() => {
                          setSelectedOllamaModel(model);
                          setShowModelSelector(false);
                        }}
                        className={`w-full text-left px-2 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded text-sm dark:text-gray-300 ${
                          selectedOllamaModel === model ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 font-medium' : ''
                        }`}
                      >
                        {model}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
            </div>
          </div>

          {/* Cancel button for AI enhancement */}
          {isEnhancing && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleCancelEnhancement}
              title="Cancel AI enhancement"
            >
              <XIcon className="h-4 w-4 mr-1" />
              Cancel
            </Button>
          )}
        </div>

        <div className="flex-1" />

        {note && (
          <div className="relative">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => setShowVersions(!showVersions)}
              title="Version history"
            >
              <HistoryIcon className="h-4 w-4" />
            </Button>

            {showVersions && (
              <div className="absolute top-full mt-1 right-0 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg z-10 w-80 max-h-96 overflow-y-auto">
                <div className="p-2">
                  <div className="flex items-center justify-between mb-2 px-2">
                    <h3 className="text-sm font-semibold dark:text-gray-200">Version History</h3>
                    <button
                      onClick={() => setShowVersions(false)}
                      className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
                    >
                      ✕
                    </button>
                  </div>
                  {versions.length === 0 ? (
                    <p className="text-sm text-gray-500 dark:text-gray-400 px-2 py-4">No previous versions</p>
                  ) : (
                    <div className="space-y-1">
                      {versions.map((version) => (
                        <button
                          key={version.id}
                          onClick={() => handleRestoreVersion(version)}
                          className="w-full text-left px-2 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded text-sm dark:text-gray-300"
                        >
                          <div className="font-medium truncate">{version.title}</div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            {new Date(version.created_at).toLocaleString()}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Title */}
      <div className="px-8 pt-6">
        <Input
          value={title}
          onChange={(e) => handleTitleChange(e.target.value)}
          placeholder="Note Title"
          className="text-3xl font-bold border-0 focus-visible:ring-0 px-0 h-auto py-2 bg-transparent"
        />
      </div>

      {/* Editor */}
      <div className="flex-1 overflow-y-auto px-8">
        <TipTapEditor
          content={content}
          onChange={handleContentChange}
          fontSize={fontSize}
          noteId={note?.id}
          onAttachFile={handleAttachFile}
          attachments={attachments}
          onAttachmentsChange={() => refetchAttachments()}
        />
      </div>

      {/* Template Selection Modal */}
      <TemplateSelectionModal
        isOpen={showTemplateSelector}
        onSelect={handleTemplateSelect}
        onClose={() => setShowTemplateSelector(false)}
      />
    </div>
  );
}
