import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import React from 'react';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
  });
}

export function getFirstLineFromJSON(contentJson: string): string {
  try {
    const parsed = JSON.parse(contentJson);
    if (parsed.content && Array.isArray(parsed.content)) {
      for (const node of parsed.content) {
        if (node.type === 'paragraph' && node.content) {
          const text = node.content
            .filter((n: any) => n.type === 'text')
            .map((n: any) => n.text)
            .join('');
          if (text.trim()) return text.trim();
        }
        if (node.type === 'heading' && node.content) {
          const text = node.content
            .filter((n: any) => n.type === 'text')
            .map((n: any) => n.text)
            .join('');
          if (text.trim()) return text.trim();
        }
      }
    }
  } catch (e) {
    // Invalid JSON
  }
  return '';
}

/**
 * Highlight search query matches in text
 * Returns JSX with highlighted matches
 */
export function highlightText(text: string, query: string): React.ReactNode {
  if (!query.trim()) return text;

  const parts = text.split(new RegExp(`(${query})`, 'gi'));
  return parts.map((part, i) =>
    part.toLowerCase() === query.toLowerCase()
      ? React.createElement('mark', {
          key: i,
          className: 'bg-yellow-200 dark:bg-yellow-700/50 text-gray-900 dark:text-gray-100'
        }, part)
      : part
  );
}
