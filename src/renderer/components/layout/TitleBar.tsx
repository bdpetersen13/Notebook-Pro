import { SearchBar, SearchFilters } from '../search/SearchBar';

interface TitleBarProps {
  onSearch: (query: string, filters: SearchFilters) => void;
  onClear: () => void;
}

export function TitleBar({ onSearch, onClear }: TitleBarProps) {
  return (
    <div className="h-12 bg-gray-100 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex items-center select-none px-4" style={{ WebkitAppRegion: 'drag' } as any}>
      {/* Left padding for macOS traffic lights */}
      <div className="w-20" />

      {/* Search Bar - centered */}
      <div className="flex-1 max-w-2xl mx-auto" style={{ WebkitAppRegion: 'no-drag' } as any}>
        <SearchBar onSearch={onSearch} onClear={onClear} />
      </div>

      {/* Right padding for symmetry */}
      <div className="w-20" />
    </div>
  );
}
