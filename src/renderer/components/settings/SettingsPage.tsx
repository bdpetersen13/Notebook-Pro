import React, { useState } from 'react';
import { X, Mic, Sparkles, Palette, FileText } from 'lucide-react';
import { AudioSettings } from './AudioSettings';
import { AISettings } from './AISettings';
import { AppearanceSettings } from './AppearanceSettings';
import { NotesSettings } from './NotesSettings';

interface SettingsPageProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'audio' | 'ai' | 'appearance' | 'notes';
}

type SettingsTab = 'audio' | 'ai' | 'appearance' | 'notes';

export const SettingsPage: React.FC<SettingsPageProps> = ({ isOpen, onClose, initialTab = 'audio' }) => {
  const [activeTab, setActiveTab] = useState<SettingsTab>(initialTab);

  if (!isOpen) return null;

  const tabs = [
    { id: 'audio' as SettingsTab, label: 'Audio & Recording', icon: Mic },
    { id: 'ai' as SettingsTab, label: 'AI Models', icon: Sparkles },
    { id: 'appearance' as SettingsTab, label: 'Appearance', icon: Palette },
    { id: 'notes' as SettingsTab, label: 'Notes', icon: FileText },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 dark:bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-2xl max-w-4xl w-full mx-4 h-[85vh] flex flex-col animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <div>
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">Settings</h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Configure your notes app preferences
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
          </button>
        </div>

        {/* Content */}
        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar Tabs */}
          <div className="w-56 border-r border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-850 p-4">
            <nav className="space-y-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`
                      w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors
                      ${isActive
                        ? 'bg-white dark:bg-gray-700 text-blue-600 dark:text-blue-400 shadow-sm'
                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-gray-100'
                      }
                    `}
                  >
                    <Icon className="w-5 h-5" />
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Tab Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {activeTab === 'audio' && <AudioSettings />}
            {activeTab === 'ai' && <AISettings />}
            {activeTab === 'appearance' && <AppearanceSettings />}
            {activeTab === 'notes' && <NotesSettings />}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-850">
          <button
            onClick={onClose}
            className="px-6 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 rounded-lg transition-colors shadow-lg shadow-blue-500/20"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
