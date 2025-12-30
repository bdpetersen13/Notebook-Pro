import React from 'react';
import { Sun, Moon, Monitor, Palette } from 'lucide-react';
import { useSettings } from '../../contexts/SettingsContext';

export const AppearanceSettings: React.FC = () => {
  const { theme, setTheme, fontSize, setFontSize } = useSettings();

  const themes = [
    {
      id: 'light' as const,
      name: 'Light',
      description: 'Clean and bright interface',
      icon: Sun,
      preview: 'bg-white border-gray-200'
    },
    {
      id: 'dark' as const,
      name: 'Dark',
      description: 'Easy on the eyes in low light',
      icon: Moon,
      preview: 'bg-gray-900 border-gray-700'
    },
    {
      id: 'system' as const,
      name: 'System',
      description: 'Match your system preferences',
      icon: Monitor,
      preview: 'bg-gradient-to-br from-white to-gray-900 border-gray-400'
    },
  ];

  const fontSizes = [
    { id: 'small' as const, name: 'Small', sample: 'text-sm', description: 'Compact and efficient' },
    { id: 'medium' as const, name: 'Medium', sample: 'text-base', description: 'Default size (recommended)' },
    { id: 'large' as const, name: 'Large', sample: 'text-lg', description: 'Easier to read' },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-1">Appearance Settings</h3>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Customize the look and feel of your notes app
        </p>
      </div>

      {/* Theme Selection */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Palette className="w-5 h-5 text-gray-700 dark:text-gray-300" />
          <h4 className="font-medium text-gray-900 dark:text-gray-100">Theme</h4>
        </div>

        <p className="text-sm text-gray-600 dark:text-gray-400">
          Choose your preferred color theme
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {themes.map((themeOption) => {
            const Icon = themeOption.icon;
            const isSelected = theme === themeOption.id;

            return (
              <button
                key={themeOption.id}
                onClick={() => setTheme(themeOption.id)}
                className={`
                  p-4 rounded-lg border-2 text-left transition-all
                  ${isSelected
                    ? 'border-blue-500 dark:border-blue-400 bg-blue-50 dark:bg-blue-950/30'
                    : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-gray-300 hover:bg-gray-50'
                  }
                `}
              >
                <div className="flex items-center justify-between mb-3">
                  <Icon className={`w-5 h-5 ${isSelected ? 'text-blue-600 dark:text-blue-400' : 'text-gray-600 dark:text-gray-400'}`} />
                  {isSelected && (
                    <div className="w-5 h-5 rounded-full bg-blue-600 dark:bg-blue-500 flex items-center justify-center">
                      <div className="w-2 h-2 bg-white rounded-full" />
                    </div>
                  )}
                </div>

                {/* Theme Preview */}
                <div className={`h-16 rounded mb-3 border-2 ${themeOption.preview}`} />

                <div>
                  <p className="font-medium text-gray-900 dark:text-gray-100 mb-1">{themeOption.name}</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">{themeOption.description}</p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="bg-yellow-50 dark:bg-yellow-950/30 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
          <p className="text-sm text-yellow-800 dark:text-yellow-200">
            <strong>Note:</strong> Dark mode is coming soon! Currently, only Light mode is fully supported.
          </p>
        </div>
      </div>

      {/* Font Size */}
      <div className="space-y-4">
        <h4 className="font-medium text-gray-900 dark:text-gray-100">Font Size</h4>

        <p className="text-sm text-gray-600 dark:text-gray-400">
          Adjust the text size for better readability
        </p>

        <div className="space-y-2">
          {fontSizes.map((size) => {
            const isSelected = fontSize === size.id;

            return (
              <button
                key={size.id}
                onClick={() => setFontSize(size.id)}
                className={`
                  w-full p-4 rounded-lg border-2 text-left transition-all
                  ${isSelected
                    ? 'border-blue-500 dark:border-blue-400 bg-blue-50 dark:bg-blue-950/30'
                    : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-gray-300 hover:bg-gray-50'
                  }
                `}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-gray-900 dark:text-gray-100">{size.name}</span>
                      {size.id === 'medium' && (
                        <span className="px-2 py-0.5 text-xs font-medium bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded">
                          Default
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">{size.description}</p>
                    <p className={`${size.sample} text-gray-700 dark:text-gray-300`}>
                      The quick brown fox jumps over the lazy dog
                    </p>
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
      </div>

      {/* Editor Preview */}
      <div className="space-y-4">
        <h4 className="font-medium text-gray-900 dark:text-gray-100">Preview</h4>

        <div className="border-2 border-gray-200 dark:border-gray-700 rounded-lg p-6 bg-white dark:bg-gray-800">
          <div className={fontSize === 'small' ? 'text-sm' : fontSize === 'large' ? 'text-lg' : 'text-base'}>
            <h1 className="text-2xl font-bold mb-4 text-gray-900 dark:text-gray-100">Sample Note Title</h1>
            <p className="text-gray-700 dark:text-gray-300 mb-4">
              This is how your notes will look with the selected font size. You can write your thoughts,
              ideas, and important information here.
            </p>
            <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-1">
              <li>First bullet point</li>
              <li>Second bullet point</li>
              <li>Third bullet point</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Additional Info */}
      <div className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
        <h5 className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">Upcoming Features</h5>
        <ul className="space-y-1 text-sm text-gray-600 dark:text-gray-400">
          <li className="flex items-start gap-2">
            <span className="text-blue-500 dark:text-blue-400 mt-1">•</span>
            <span>Custom color themes</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-500 dark:text-blue-400 mt-1">•</span>
            <span>Syntax highlighting themes for code blocks</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-500 dark:text-blue-400 mt-1">•</span>
            <span>Custom fonts selection</span>
          </li>
        </ul>
      </div>
    </div>
  );
};
