import React from 'react';
import { FileText, ArrowUpDown, Clock, Calendar, Type, Trash2 } from 'lucide-react';
import { useSettings } from '../../contexts/SettingsContext';

export const NotesSettings: React.FC = () => {
  const {
    sortBy,
    setSortBy,
    sortOrder,
    setSortOrder,
    defaultTemplate,
    setDefaultTemplate,
    autoSave,
    setAutoSave,
    autoDeleteAudio,
    setAutoDeleteAudio
  } = useSettings();

  const sortOptions = [
    {
      id: 'updated' as const,
      name: 'Date Modified',
      icon: Clock,
      description: 'Most recently edited notes appear first'
    },
    {
      id: 'created' as const,
      name: 'Date Created',
      icon: Calendar,
      description: 'Newest notes appear first'
    },
    {
      id: 'title' as const,
      name: 'Title',
      icon: Type,
      description: 'Alphabetical order by note title'
    },
  ];

  const templates = [
    { id: 'blank', name: 'Blank Note', description: 'Start with a clean slate' },
    { id: 'daily-standup', name: 'Daily Standup', description: 'Quick team sync' },
    { id: 'one-on-one', name: '1:1 Meeting', description: 'Manager check-ins' },
    { id: 'sprint-retro', name: 'Sprint Retrospective', description: 'Team retrospectives' },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-1">Notes Settings</h3>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Configure how your notes are organized and displayed
        </p>
      </div>

      {/* Sort Settings */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <ArrowUpDown className="w-5 h-5 text-gray-700" />
          <h4 className="font-medium text-gray-900 dark:text-gray-100">Note Sorting</h4>
        </div>

        <p className="text-sm text-gray-600 dark:text-gray-400">
          Choose how notes are sorted in the note list
        </p>

        <div className="space-y-2">
          {sortOptions.map((option) => {
            const Icon = option.icon;
            const isSelected = sortBy === option.id;

            return (
              <button
                key={option.id}
                onClick={() => setSortBy(option.id)}
                className={`
                  w-full p-4 rounded-lg border-2 text-left transition-all
                  ${isSelected
                    ? 'border-blue-500 dark:border-blue-400 bg-blue-50 dark:bg-blue-950/30'
                    : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-gray-300 hover:bg-gray-50'
                  }
                `}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3 flex-1">
                    <Icon className={`w-5 h-5 mt-0.5 ${isSelected ? 'text-blue-600' : 'text-gray-600'}`} />
                    <div>
                      <p className="font-medium text-gray-900 dark:text-gray-100 mb-1">{option.name}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{option.description}</p>
                    </div>
                  </div>
                  {isSelected && (
                    <div className="ml-4 w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center flex-shrink-0">
                      <div className="w-2 h-2 bg-white rounded-full" />
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Sort Order */}
        <div className="mt-4">
          <label className="text-sm font-medium text-gray-900 mb-2 block">Sort Order</label>
          <div className="flex gap-2">
            <button
              onClick={() => setSortOrder('desc')}
              className={`
                flex-1 px-4 py-2 rounded-lg border-2 text-sm font-medium transition-all
                ${sortOrder === 'desc'
                  ? 'border-blue-500 dark:border-blue-400 bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300'
                  : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600'
                }
              `}
            >
              {sortBy === 'title' ? 'Z → A' : 'Newest First'}
            </button>
            <button
              onClick={() => setSortOrder('asc')}
              className={`
                flex-1 px-4 py-2 rounded-lg border-2 text-sm font-medium transition-all
                ${sortOrder === 'asc'
                  ? 'border-blue-500 dark:border-blue-400 bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300'
                  : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600'
                }
              `}
            >
              {sortBy === 'title' ? 'A → Z' : 'Oldest First'}
            </button>
          </div>
        </div>
      </div>

      {/* Default Template */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-gray-700" />
          <h4 className="font-medium text-gray-900 dark:text-gray-100">Default Template</h4>
        </div>

        <p className="text-sm text-gray-600 dark:text-gray-400">
          Choose the default template for new notes (you can change this when recording)
        </p>

        <select
          value={defaultTemplate}
          onChange={(e) => setDefaultTemplate(e.target.value)}
          className="w-full px-4 py-2 border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-lg focus:border-blue-500 focus:outline-none transition-colors"
        >
          {templates.map((template) => (
            <option key={template.id} value={template.id}>
              {template.name} - {template.description}
            </option>
          ))}
        </select>
      </div>

      {/* Auto-save */}
      <div className="space-y-4">
        <h4 className="font-medium text-gray-900 dark:text-gray-100">Note Behavior</h4>

        <div className="space-y-3">
          {/* Auto-save Toggle */}
          <div className="flex items-center justify-between p-4 border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 rounded-lg">
            <div className="flex-1">
              <p className="font-medium text-gray-900 dark:text-gray-100 mb-1">Auto-save</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Automatically save changes as you type
              </p>
            </div>
            <button
              onClick={() => setAutoSave(!autoSave)}
              className={`
                relative w-12 h-6 rounded-full transition-colors
                ${autoSave ? 'bg-blue-600' : 'bg-gray-300'}
              `}
            >
              <div
                className={`
                  absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform
                  ${autoSave ? 'translate-x-6' : 'translate-x-0'}
                `}
              />
            </button>
          </div>

          {/* Auto-delete Audio Toggle */}
          <div className="flex items-center justify-between p-4 border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 rounded-lg">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <p className="font-medium text-gray-900 dark:text-gray-100">Auto-delete audio files</p>
                <span className="px-2 py-0.5 text-xs font-medium bg-green-100 text-green-700 rounded">
                  Recommended
                </span>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Automatically delete audio recordings after transcription and enhancement
              </p>
            </div>
            <button
              onClick={() => setAutoDeleteAudio(!autoDeleteAudio)}
              className={`
                relative w-12 h-6 rounded-full transition-colors
                ${autoDeleteAudio ? 'bg-blue-600' : 'bg-gray-300'}
              `}
            >
              <div
                className={`
                  absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform
                  ${autoDeleteAudio ? 'translate-x-6' : 'translate-x-0'}
                `}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Storage Info */}
      <div className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <Trash2 className="w-5 h-5 text-gray-600 mt-0.5" />
          <div className="flex-1">
            <h5 className="text-sm font-medium text-gray-900 mb-2">Storage Information</h5>
            <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
              <div className="flex justify-between">
                <span>Database location:</span>
                <code className="text-xs bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded">~/Library/Application Support/notebook-pro/</code>
              </div>
              <div className="flex justify-between">
                <span>Audio temp files:</span>
                <code className="text-xs bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded">
                  {autoDeleteAudio ? 'Auto-deleted ✓' : '~/Library/.../temp/audio/'}
                </code>
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-3">
              Note: Version history is preserved automatically. The last 10 versions of each note are kept.
            </p>
          </div>
        </div>
      </div>

      {/* Keyboard Shortcuts Info */}
      <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
        <h5 className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-2">Keyboard Shortcuts</h5>
        <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
          <div className="flex justify-between text-blue-800 dark:text-blue-200">
            <span>New note:</span>
            <kbd className="px-2 py-0.5 bg-blue-100 dark:bg-blue-900 text-blue-900 dark:text-blue-100 rounded text-xs font-mono">Cmd+N</kbd>
          </div>
          <div className="flex justify-between text-blue-800 dark:text-blue-200">
            <span>Start/stop recording:</span>
            <kbd className="px-2 py-0.5 bg-blue-100 dark:bg-blue-900 text-blue-900 dark:text-blue-100 rounded text-xs font-mono">Cmd+R</kbd>
          </div>
          <div className="flex justify-between text-blue-800 dark:text-blue-200">
            <span>Search notes:</span>
            <kbd className="px-2 py-0.5 bg-blue-100 dark:bg-blue-900 text-blue-900 dark:text-blue-100 rounded text-xs font-mono">Cmd+F</kbd>
          </div>
          <div className="flex justify-between text-blue-800 dark:text-blue-200">
            <span>Settings:</span>
            <kbd className="px-2 py-0.5 bg-blue-100 dark:bg-blue-900 text-blue-900 dark:text-blue-100 rounded text-xs font-mono">Cmd+,</kbd>
          </div>
        </div>
      </div>
    </div>
  );
};
