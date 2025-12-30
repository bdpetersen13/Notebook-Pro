import { useState } from 'react';
import { TitleBar } from './components/layout/TitleBar';
import { Sidebar } from './components/layout/Sidebar';
import { NoteEditor } from './components/editor/NoteEditor';
import { NoteList } from './components/notes/NoteList';
import { SettingsPage } from './components/settings/SettingsPage';
import type { Note } from '../main/database/types';
import type { SearchFilters } from './components/search/SearchBar';

function App() {
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFilters, setSearchFilters] = useState<SearchFilters>({ dateRange: 'all' });
  const [isSearchActive, setIsSearchActive] = useState(false);

  const handleSearch = (query: string, filters: SearchFilters) => {
    setSearchQuery(query);
    setSearchFilters(filters);
    setIsSearchActive(true);
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    setSearchFilters({ dateRange: 'all' });
    setIsSearchActive(false);
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-gray-50 dark:bg-gray-900">
      {/* Title Bar */}
      <TitleBar onSearch={handleSearch} onClear={handleClearSearch} />

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <Sidebar
          selectedFolderId={selectedFolderId}
          onSelectFolder={setSelectedFolderId}
          onOpenSettings={() => setShowSettings(true)}
        />

        {/* Note List */}
        <NoteList
          folderId={selectedFolderId}
          selectedNoteId={selectedNote?.id}
          onSelectNote={setSelectedNote}
          searchQuery={searchQuery}
          searchFilters={searchFilters}
          isSearchActive={isSearchActive}
        />

        {/* Editor */}
        <NoteEditor
          note={selectedNote}
          folderId={selectedFolderId}
          onNoteChange={setSelectedNote}
        />
      </div>

      {/* Settings Page */}
      <SettingsPage
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
      />
    </div>
  );
}

export default App;
