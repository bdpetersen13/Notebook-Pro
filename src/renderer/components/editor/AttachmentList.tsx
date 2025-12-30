import { FileIcon, Trash2Icon } from 'lucide-react';
import type { Attachment } from '../../../main/database/types';

interface AttachmentListProps {
  attachments: Attachment[];
  onAttachmentsChange: () => void;
}

// Format file size to human-readable format
const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
};

// Get file icon based on file type
const getFileIcon = (fileType: string) => {
  return <FileIcon className="h-8 w-8 text-blue-500" />;
};

export function AttachmentList({ attachments, onAttachmentsChange }: AttachmentListProps) {
  const handleDelete = async (attachmentId: string) => {
    try {
      const result = await window.electronAPI.attachments.delete(attachmentId);
      if (result.success) {
        onAttachmentsChange();
      }
    } catch (error) {
      console.error('[AttachmentList] Delete error:', error);
    }
  };

  const handleOpen = async (attachmentId: string) => {
    try {
      await window.electronAPI.attachments.open(attachmentId);
    } catch (error) {
      console.error('[AttachmentList] Open error:', error);
    }
  };

  if (attachments.length === 0) {
    return null;
  }

  return (
    <div className="mb-4">
      {/* Attachment cards */}
      <div className="flex flex-wrap gap-3">
        {attachments.map((attachment) => (
            <div
              key={attachment.id}
              className="relative group bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3 hover:bg-gray-100 dark:hover:bg-gray-750 cursor-pointer transition-colors w-48"
              onClick={() => handleOpen(attachment.id)}
            >
              {/* Delete button */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleDelete(attachment.id);
                }}
                className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-white dark:bg-gray-900 rounded-full p-1 shadow-sm hover:bg-red-50 dark:hover:bg-red-900/30"
                title="Delete attachment"
              >
                <Trash2Icon className="h-3 w-3 text-gray-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400" />
              </button>

              {/* File icon and info */}
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0">
                  {getFileIcon(attachment.file_type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                    {attachment.file_name}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {formatFileSize(attachment.file_size)}
                  </div>
                  <div className="text-xs text-gray-400 dark:text-gray-500 mt-0.5 uppercase">
                    {attachment.file_type}
                  </div>
                </div>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}
