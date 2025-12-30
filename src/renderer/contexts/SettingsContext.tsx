import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface SettingsContextType {
  // Audio Settings
  selectedWhisperModel: string;
  setSelectedWhisperModel: (model: string) => void;

  // AI Settings
  selectedOllamaModel: string;
  setSelectedOllamaModel: (model: string) => void;

  // Appearance Settings
  theme: 'light' | 'dark' | 'system';
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  fontSize: 'small' | 'medium' | 'large';
  setFontSize: (size: 'small' | 'medium' | 'large') => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (collapsed: boolean) => void;

  // Notes Settings
  sortBy: 'updated' | 'created' | 'title';
  setSortBy: (sortBy: 'updated' | 'created' | 'title') => void;
  sortOrder: 'asc' | 'desc';
  setSortOrder: (order: 'asc' | 'desc') => void;
  defaultTemplate: string;
  setDefaultTemplate: (template: string) => void;
  autoSave: boolean;
  setAutoSave: (enabled: boolean) => void;
  autoDeleteAudio: boolean;
  setAutoDeleteAudio: (enabled: boolean) => void;
}

const defaultSettings: SettingsContextType = {
  selectedWhisperModel: 'ggml-small.en.bin',
  setSelectedWhisperModel: () => {},
  selectedOllamaModel: 'gemma3:12b-it-qat',
  setSelectedOllamaModel: () => {},
  theme: 'light',
  setTheme: () => {},
  fontSize: 'medium',
  setFontSize: () => {},
  sidebarCollapsed: false,
  setSidebarCollapsed: () => {},
  sortBy: 'updated',
  setSortBy: () => {},
  sortOrder: 'desc',
  setSortOrder: () => {},
  defaultTemplate: 'blank',
  setDefaultTemplate: () => {},
  autoSave: true,
  setAutoSave: () => {},
  autoDeleteAudio: true,
  setAutoDeleteAudio: () => {},
};

const SettingsContext = createContext<SettingsContextType>(defaultSettings);

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};

interface SettingsProviderProps {
  children: ReactNode;
}

export const SettingsProvider: React.FC<SettingsProviderProps> = ({ children }) => {
  // Track the actual theme being applied (light or dark)
  const [appliedTheme, setAppliedTheme] = useState<'light' | 'dark'>('light');

  // Load settings from localStorage or use defaults
  const [selectedWhisperModel, setSelectedWhisperModel] = useState<string>(() => {
    return localStorage.getItem('settings:whisperModel') || defaultSettings.selectedWhisperModel;
  });

  const [selectedOllamaModel, setSelectedOllamaModel] = useState<string>(() => {
    return localStorage.getItem('settings:ollamaModel') || defaultSettings.selectedOllamaModel;
  });

  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>(() => {
    const saved = localStorage.getItem('settings:theme');
    return (saved as 'light' | 'dark' | 'system') || defaultSettings.theme;
  });

  const [fontSize, setFontSize] = useState<'small' | 'medium' | 'large'>(() => {
    const saved = localStorage.getItem('settings:fontSize');
    return (saved as 'small' | 'medium' | 'large') || defaultSettings.fontSize;
  });

  const [sortBy, setSortBy] = useState<'updated' | 'created' | 'title'>(() => {
    const saved = localStorage.getItem('settings:sortBy');
    return (saved as 'updated' | 'created' | 'title') || defaultSettings.sortBy;
  });

  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>(() => {
    const saved = localStorage.getItem('settings:sortOrder');
    return (saved as 'asc' | 'desc') || defaultSettings.sortOrder;
  });

  const [defaultTemplate, setDefaultTemplate] = useState<string>(() => {
    return localStorage.getItem('settings:defaultTemplate') || defaultSettings.defaultTemplate;
  });

  const [autoSave, setAutoSave] = useState<boolean>(() => {
    const saved = localStorage.getItem('settings:autoSave');
    return saved !== null ? saved === 'true' : defaultSettings.autoSave;
  });

  const [autoDeleteAudio, setAutoDeleteAudio] = useState<boolean>(() => {
    const saved = localStorage.getItem('settings:autoDeleteAudio');
    return saved !== null ? saved === 'true' : defaultSettings.autoDeleteAudio;
  });

  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    const saved = localStorage.getItem('settings:sidebarCollapsed');
    return saved !== null ? saved === 'true' : defaultSettings.sidebarCollapsed;
  });

  // Persist settings to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('settings:whisperModel', selectedWhisperModel);
  }, [selectedWhisperModel]);

  useEffect(() => {
    localStorage.setItem('settings:ollamaModel', selectedOllamaModel);
  }, [selectedOllamaModel]);

  useEffect(() => {
    localStorage.setItem('settings:theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('settings:fontSize', fontSize);
  }, [fontSize]);

  useEffect(() => {
    localStorage.setItem('settings:sortBy', sortBy);
  }, [sortOrder]);

  useEffect(() => {
    localStorage.setItem('settings:sortOrder', sortOrder);
  }, [sortOrder]);

  useEffect(() => {
    localStorage.setItem('settings:defaultTemplate', defaultTemplate);
  }, [defaultTemplate]);

  useEffect(() => {
    localStorage.setItem('settings:autoSave', String(autoSave));
  }, [autoSave]);

  useEffect(() => {
    localStorage.setItem('settings:autoDeleteAudio', String(autoDeleteAudio));
  }, [autoDeleteAudio]);

  useEffect(() => {
    localStorage.setItem('settings:sidebarCollapsed', String(sidebarCollapsed));
  }, [sidebarCollapsed]);

  // Apply theme to document
  useEffect(() => {
    const applyTheme = (isDark: boolean) => {
      if (isDark) {
        document.documentElement.classList.add('dark');
        setAppliedTheme('dark');
      } else {
        document.documentElement.classList.remove('dark');
        setAppliedTheme('light');
      }
    };

    if (theme === 'system') {
      // Listen to system theme changes
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const handleChange = (e: MediaQueryListEvent) => {
        applyTheme(e.matches);
      };

      // Apply initial theme
      applyTheme(mediaQuery.matches);

      // Listen for changes
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    } else {
      // Apply user's chosen theme
      applyTheme(theme === 'dark');
    }
  }, [theme]);

  const value: SettingsContextType = {
    selectedWhisperModel,
    setSelectedWhisperModel,
    selectedOllamaModel,
    setSelectedOllamaModel,
    theme,
    setTheme,
    fontSize,
    setFontSize,
    sidebarCollapsed,
    setSidebarCollapsed,
    sortBy,
    setSortBy,
    sortOrder,
    setSortOrder,
    defaultTemplate,
    setDefaultTemplate,
    autoSave,
    setAutoSave,
    autoDeleteAudio,
    setAutoDeleteAudio,
  };

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
};
