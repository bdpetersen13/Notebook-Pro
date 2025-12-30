import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { PlusIcon, Trash2Icon, ExternalLinkIcon, PinIcon, FlagIcon, CopyIcon, TagIcon, FolderIcon as MoveFolderIcon } from 'lucide-react';
import { Button } from '../ui/button';
import { cn, formatDate, getFirstLineFromJSON, highlightText } from '@/lib/utils';
import { useSettings } from '../../contexts/SettingsContext';
import type { Note, Folder } from '../../../main/database/types';
import * as ContextMenu from '@radix-ui/react-context-menu';
import type { SearchFilters } from '../search/SearchBar';

interface NoteListProps {
  folderId: string | null;
  selectedNoteId?: string;
  onSelectNote: (note: Note) => void;
  searchQuery: string;
  searchFilters: SearchFilters;
  isSearchActive: boolean;
}

export function NoteList({ folderId, selectedNoteId, onSelectNote, searchQuery, searchFilters, isSearchActive }: NoteListProps) {
  const queryClient = useQueryClient();
  const { sortBy, sortOrder } = useSettings();
  const [pinnedNotes, setPinnedNotes] = useState<Set<string>>(new Set());
  const [flaggedNotes, setFlaggedNotes] = useState<Set<string>>(new Set());

  // Fetch notes based on search state
  const { data: notes = [], isLoading } = useQuery({
    queryKey: ['notes', folderId, isSearchActive, searchQuery, searchFilters],
    queryFn: async () => {
      if (isSearchActive && searchQuery.trim()) {
        const result = await window.electronAPI.notes.search(searchQuery, searchFilters);
        return result.success ? result.data || [] : [];
      } else {
        const result = await window.electronAPI.notes.getByFolder(folderId);
        return result.success ? result.data || [] : [];
      }
    },
  });

  const { data: folders = [] } = useQuery({
    queryKey: ['folders'],
    queryFn: async () => {
      const result = await window.electronAPI.folders.getAll();
      return result.success ? result.data || [] : [];
    },
  });

  // Sort notes based on settings (pinned notes at top)
  const sortedNotes = [...notes].sort((a, b) => {
    // Pinned notes always come first
    const aPinned = pinnedNotes.has(a.id);
    const bPinned = pinnedNotes.has(b.id);
    if (aPinned && !bPinned) return -1;
    if (!aPinned && bPinned) return 1;

    let comparison = 0;

    if (sortBy === 'updated') {
      comparison = new Date(a.updated_at).getTime() - new Date(b.updated_at).getTime();
    } else if (sortBy === 'created') {
      comparison = new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
    } else if (sortBy === 'title') {
      comparison = a.title.localeCompare(b.title);
    }

    return sortOrder === 'asc' ? comparison : -comparison;
  });

  const createNote = useMutation({
    mutationFn: () => {
      if (!folderId) {
        throw new Error('Please select a folder first');
      }
      return window.electronAPI.notes.save({
        folder_id: folderId,
        title: 'Untitled Note',
        content_json: JSON.stringify({ type: 'doc', content: [] }),
      });
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ['notes', folderId] });
      if (result.success && result.data) {
        onSelectNote(result.data);
      }
    },
  });

  const deleteNote = useMutation({
    mutationFn: (id: string) => window.electronAPI.notes.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notes', folderId] });
    },
  });

  const duplicateNote = useMutation({
    mutationFn: async (note: Note) => {
      return window.electronAPI.notes.save({
        folder_id: note.folder_id,
        title: `${note.title} (Copy)`,
        content_json: note.content_json,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notes', folderId] });
    },
  });

  const moveNote = useMutation({
    mutationFn: async ({ noteId, targetFolderId }: { noteId: string; targetFolderId: string }) => {
      return window.electronAPI.notes.update(noteId, { folder_id: targetFolderId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notes', folderId] });
    },
  });

  const handleDeleteNote = (e: React.MouseEvent, noteId: string) => {
    e.stopPropagation();
    if (confirm('Delete this note?')) {
      deleteNote.mutate(noteId);
      if (selectedNoteId === noteId) {
        onSelectNote(null as any);
      }
    }
  };

  const handlePinNote = (note: Note) => {
    setPinnedNotes(prev => {
      const newSet = new Set(prev);
      if (newSet.has(note.id)) {
        newSet.delete(note.id);
      } else {
        newSet.add(note.id);
      }
      return newSet;
    });
  };

  const handleFlagNote = (note: Note) => {
    setFlaggedNotes(prev => {
      const newSet = new Set(prev);
      if (newSet.has(note.id)) {
        newSet.delete(note.id);
      } else {
        newSet.add(note.id);
      }
      return newSet;
    });
  };

  const handleDuplicateNote = (note: Note) => {
    duplicateNote.mutate(note);
  };

  const handleMoveNote = (note: Note, targetFolderId: string) => {
    moveNote.mutate({ noteId: note.id, targetFolderId });
  };

  const handleOpenInNewWindow = (note: Note) => {
    // This would require Electron IPC to open a new window
    // For now, we'll just log it
    console.log('Open in new window:', note.id);
  };

  const handleTagNote = (note: Note) => {
    // Tag functionality to be implemented
    console.log('Tag note:', note.id);
  };

  return (
    <div className="w-80 bg-gray-50 dark:bg-gray-850 border-r border-gray-200 dark:border-gray-700 flex flex-col">
      {/* Header */}
      <div className="px-4 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between h-[61px]">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 leading-[28px]">
          {isSearchActive ? `${notes.length} Result${notes.length === 1 ? '' : 's'}` : `${notes.length} Note${notes.length === 1 ? '' : 's'}`}
        </h2>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => createNote.mutate()}
          disabled={createNote.isPending || !folderId}
          title={!folderId ? 'Select a folder first' : 'Create new note'}
        >
          <PlusIcon className="h-5 w-5" />
        </Button>
      </div>

      {/* Notes List */}
      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="p-4 text-center text-gray-500 dark:text-gray-400">Loading...</div>
        ) : notes.length === 0 ? (
          <div className="p-8 text-center text-gray-500 dark:text-gray-400">
            <p>No notes yet</p>
            <p className="text-sm mt-2">Click + to create a note</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {sortedNotes.map((note) => {
              const preview = getFirstLineFromJSON(note.content_json);
              const isPinned = pinnedNotes.has(note.id);
              const isFlagged = flaggedNotes.has(note.id);

              return (
                <ContextMenu.Root key={note.id}>
                  <ContextMenu.Trigger asChild>
                    <button
                      onClick={() => onSelectNote(note)}
                      className={cn(
                        'w-full text-left p-4 transition-colors group',
                        selectedNoteId === note.id && 'border-l-4 border-blue-500 dark:border-blue-400',
                        isPinned && 'bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/30',
                        isFlagged && !isPinned && 'bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30',
                        !isPinned && !isFlagged && 'hover:bg-white dark:hover:bg-gray-800',
                        selectedNoteId === note.id && isPinned && 'bg-blue-100 dark:bg-blue-900/30',
                        selectedNoteId === note.id && isFlagged && !isPinned && 'bg-red-100 dark:bg-red-900/30'
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <h3 className="font-medium text-gray-900 dark:text-gray-100 truncate">
                              {isSearchActive && searchQuery ? highlightText(note.title, searchQuery) : note.title}
                            </h3>
                            {isPinned && <PinIcon className="h-3 w-3 text-blue-500 dark:text-blue-400 flex-shrink-0" />}
                            {isFlagged && <FlagIcon className="h-3 w-3 text-red-500 dark:text-red-400 flex-shrink-0" fill="currentColor" />}
                          </div>
                          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">
                            {preview ? (isSearchActive && searchQuery ? highlightText(preview, searchQuery) : preview) : 'No content'}
                          </p>
                          <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
                            {formatDate(note.updated_at)}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 opacity-0 group-hover:opacity-100"
                          onClick={(e) => handleDeleteNote(e, note.id)}
                        >
                          <Trash2Icon className="h-4 w-4 text-gray-400 dark:text-gray-500 hover:text-red-500 dark:hover:text-red-400" />
                        </Button>
                      </div>
                    </button>
                  </ContextMenu.Trigger>

                  <ContextMenu.Portal>
                    <ContextMenu.Content className="min-w-[220px] bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg p-1 z-50">
                      <ContextMenu.Item
                        className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded cursor-pointer outline-none"
                        onSelect={() => handleOpenInNewWindow(note)}
                      >
                        <ExternalLinkIcon className="h-4 w-4" />
                        Open in new window
                      </ContextMenu.Item>

                      <ContextMenu.Item
                        className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded cursor-pointer outline-none"
                        onSelect={() => handlePinNote(note)}
                      >
                        <PinIcon className="h-4 w-4" />
                        {isPinned ? 'Unpin note' : 'Pin at top'}
                      </ContextMenu.Item>

                      <ContextMenu.Item
                        className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded cursor-pointer outline-none"
                        onSelect={() => handleFlagNote(note)}
                      >
                        <FlagIcon className="h-4 w-4" />
                        {isFlagged ? 'Remove flag' : 'Flag note'}
                      </ContextMenu.Item>

                      <ContextMenu.Item
                        className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded cursor-pointer outline-none"
                        onSelect={() => handleDuplicateNote(note)}
                      >
                        <CopyIcon className="h-4 w-4" />
                        Duplicate note
                      </ContextMenu.Item>

                      <ContextMenu.Item
                        className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded cursor-pointer outline-none"
                        onSelect={() => handleTagNote(note)}
                      >
                        <TagIcon className="h-4 w-4" />
                        Tag
                      </ContextMenu.Item>

                      <ContextMenu.Sub>
                        <ContextMenu.SubTrigger className="flex items-center justify-between gap-2 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded cursor-pointer outline-none">
                          <div className="flex items-center gap-2">
                            <MoveFolderIcon className="h-4 w-4" />
                            Move to
                          </div>
                        </ContextMenu.SubTrigger>
                        <ContextMenu.Portal>
                          <ContextMenu.SubContent className="min-w-[180px] bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg p-1 z-50">
                            {folders
                              .filter(f => f.id !== note.folder_id)
                              .map(folder => (
                                <ContextMenu.Item
                                  key={folder.id}
                                  className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded cursor-pointer outline-none"
                                  onSelect={() => handleMoveNote(note, folder.id)}
                                >
                                  {folder.name}
                                </ContextMenu.Item>
                              ))}
                            {folders.filter(f => f.id !== note.folder_id).length === 0 && (
                              <div className="px-3 py-2 text-sm text-gray-500 dark:text-gray-400">
                                No other folders
                              </div>
                            )}
                          </ContextMenu.SubContent>
                        </ContextMenu.Portal>
                      </ContextMenu.Sub>

                      <ContextMenu.Separator className="h-px bg-gray-200 dark:bg-gray-700 my-1" />

                      <ContextMenu.Item
                        className="flex items-center gap-2 px-3 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded cursor-pointer outline-none"
                        onSelect={() => {
                          if (confirm('Delete this note?')) {
                            deleteNote.mutate(note.id);
                            if (selectedNoteId === note.id) {
                              onSelectNote(null as any);
                            }
                          }
                        }}
                      >
                        <Trash2Icon className="h-4 w-4" />
                        Delete note
                      </ContextMenu.Item>
                    </ContextMenu.Content>
                  </ContextMenu.Portal>
                </ContextMenu.Root>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
