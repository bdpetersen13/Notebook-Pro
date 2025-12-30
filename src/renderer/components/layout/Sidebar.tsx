import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FolderIcon, PlusIcon, Edit2Icon, Settings, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { cn } from '@/lib/utils';
import { useSettings } from '../../contexts/SettingsContext';
import type { Folder } from '../../../main/database/types';

interface SidebarProps {
  selectedFolderId: string | null;
  onSelectFolder: (folderId: string | null) => void;
  onOpenSettings?: () => void;
}

export function Sidebar({ selectedFolderId, onSelectFolder, onOpenSettings }: SidebarProps) {
  const [isCreating, setIsCreating] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const { sidebarCollapsed, setSidebarCollapsed } = useSettings();

  const queryClient = useQueryClient();

  const { data: folders = [] } = useQuery({
    queryKey: ['folders'],
    queryFn: async () => {
      const result = await window.electronAPI.folders.getAll();
      return result.success ? result.data || [] : [];
    },
  });

  const createFolder = useMutation({
    mutationFn: (name: string) => window.electronAPI.folders.create({ name }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['folders'] });
      setIsCreating(false);
      setNewFolderName('');
    },
  });

  const updateFolder = useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) =>
      window.electronAPI.folders.update(id, name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['folders'] });
      setEditingId(null);
      setEditingName('');
    },
  });

  const handleCreateFolder = () => {
    if (newFolderName.trim()) {
      createFolder.mutate(newFolderName.trim());
    }
  };

  const handleUpdateFolder = (id: string) => {
    if (editingName.trim()) {
      updateFolder.mutate({ id, name: editingName.trim() });
    } else {
      setEditingId(null);
    }
  };

  const startEditing = (folder: Folder) => {
    if (folder.id === 'default') return; // Don't allow editing default folder
    setEditingId(folder.id);
    setEditingName(folder.name);
  };

  return (
    <div
      className={cn(
        "bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col transition-all duration-300",
        sidebarCollapsed ? "w-16" : "w-64"
      )}
    >
      {/* Header */}
      <div className="px-4 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between h-[61px]">
        {!sidebarCollapsed && (
          <h1 className="text-lg font-semibold text-gray-900 dark:text-gray-100 leading-[28px]">Notebook Pro</h1>
        )}
        <Button
          variant="ghost"
          size="icon"
          className={cn(
            "h-7 w-7 flex-shrink-0",
            sidebarCollapsed && "mx-auto"
          )}
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {sidebarCollapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </Button>
      </div>

      {/* Folders */}
      <div className="flex-1 overflow-y-auto p-2">
        {!sidebarCollapsed && (
          <div className="flex items-center justify-between px-2 py-1 mb-2">
            <h2 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Folders</h2>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={() => setIsCreating(true)}
            >
              <PlusIcon className="h-4 w-4" />
            </Button>
          </div>
        )}
        {sidebarCollapsed && (
          <div className="flex justify-center mb-2">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => setIsCreating(true)}
              title="Create folder"
            >
              <PlusIcon className="h-4 w-4" />
            </Button>
          </div>
        )}

        <div className="space-y-1">
          {folders.map((folder) => (
            <div key={folder.id} className="group relative">
              {editingId === folder.id ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleUpdateFolder(folder.id);
                  }}
                  className="flex items-center gap-1 px-2 py-1"
                >
                  <Input
                    value={editingName}
                    onChange={(e) => setEditingName(e.target.value)}
                    onBlur={() => handleUpdateFolder(folder.id)}
                    autoFocus
                    className="h-7 text-sm"
                  />
                </form>
              ) : (
                <button
                  onClick={() => onSelectFolder(folder.id)}
                  className={cn(
                    'w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-sm transition-colors',
                    selectedFolderId === folder.id
                      ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700',
                    sidebarCollapsed && 'justify-center'
                  )}
                  title={sidebarCollapsed ? folder.name : undefined}
                >
                  <FolderIcon className="h-4 w-4 flex-shrink-0" />
                  {!sidebarCollapsed && (
                    <>
                      <span className="flex-1 text-left truncate">{folder.name}</span>
                      {folder.id !== 'default' && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 opacity-0 group-hover:opacity-100"
                          onClick={(e) => {
                            e.stopPropagation();
                            startEditing(folder);
                          }}
                        >
                          <Edit2Icon className="h-3 w-3" />
                        </Button>
                      )}
                    </>
                  )}
                </button>
              )}
            </div>
          ))}

          {isCreating && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleCreateFolder();
              }}
              className="flex items-center gap-1 px-2 py-1"
            >
              <FolderIcon className="h-4 w-4 text-gray-400 dark:text-gray-500" />
              <Input
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                onBlur={handleCreateFolder}
                placeholder="New Folder"
                autoFocus
                className="h-7 text-sm"
              />
            </form>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-gray-200 dark:border-gray-700">
        {onOpenSettings && (
          <div className={cn("flex", sidebarCollapsed ? "justify-center" : "justify-end")}>
            <Button
              variant="ghost"
              size="icon"
              className={cn(sidebarCollapsed ? "h-8 w-8" : "h-7 w-7")}
              onClick={onOpenSettings}
              title="Settings"
            >
              <Settings className="h-4 w-4 text-gray-500 dark:text-gray-400" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
