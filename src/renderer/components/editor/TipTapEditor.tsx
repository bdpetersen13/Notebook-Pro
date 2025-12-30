import { useEffect, useRef } from 'react';
import { useEditor, EditorContent, JSONContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import Placeholder from '@tiptap/extension-placeholder';
import Typography from '@tiptap/extension-typography';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight';
import Table from '@tiptap/extension-table';
import TableRow from '@tiptap/extension-table-row';
import TableHeader from '@tiptap/extension-table-header';
import TableCell from '@tiptap/extension-table-cell';
import { common, createLowlight } from 'lowlight';
import { EditorMenuBar } from './EditorMenuBar';
import { TableContextMenu } from './TableContextMenu';
import { AttachmentList } from './AttachmentList';
import { EDITOR_DEBOUNCE_MS, FONT_SIZE_CLASSES, type FontSize } from '../../../shared/constants';
import type { Attachment } from '../../../main/database/types';

// Create lowlight instance with common language support
const lowlight = createLowlight(common);

interface TipTapEditorProps {
  content: JSONContent;
  onChange: (content: JSONContent) => void;
  fontSize?: FontSize;
  noteId?: string;
  onAttachFile?: () => void;
  attachments?: Attachment[];
  onAttachmentsChange?: () => void;
}

export function TipTapEditor({ content, onChange, fontSize = 'medium', noteId, onAttachFile, attachments = [], onAttachmentsChange }: TipTapEditorProps) {
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3],
        },
        // Disable the default code block to use CodeBlockLowlight instead
        codeBlock: false,
      }),
      CodeBlockLowlight.configure({
        lowlight,
        defaultLanguage: 'plaintext',
      }),
      Table.configure({
        resizable: true,
      }),
      TableRow,
      TableHeader,
      TableCell,
      TaskList,
      TaskItem.configure({
        nested: true,
      }),
      Placeholder.configure({
        placeholder: 'Start writing your note...',
      }),
      Typography.configure({
        // Auto-format markdown patterns
        oneHalf: false,
        oneQuarter: false,
        threeQuarters: false,
      }),
      Underline,
      TextAlign.configure({
        types: ['heading', 'paragraph'],
        alignments: ['left', 'center', 'right'],
      }),
    ],
    content,
    editorProps: {
      attributes: {
        class: `prose dark:prose-invert ${FONT_SIZE_CLASSES[fontSize]} focus:outline-none max-w-none`,
      },
    },
    onUpdate: ({ editor }) => {
      // Debounce the onChange to avoid excessive saves
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }

      debounceTimerRef.current = setTimeout(() => {
        const json = editor.getJSON();
        onChange(json);
      }, EDITOR_DEBOUNCE_MS);
    },
  });

  // Update editor content when prop changes (e.g., when switching notes)
  useEffect(() => {
    if (editor && content) {
      const currentContent = editor.getJSON();
      // Only update if content is different to avoid cursor jumps
      if (JSON.stringify(currentContent) !== JSON.stringify(content)) {
        editor.commands.setContent(content);
      }
    }
  }, [content, editor]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  if (!editor) {
    return null;
  }

  return (
    <div className="tiptap-editor">
      <EditorMenuBar editor={editor} noteId={noteId} onAttachFile={onAttachFile} />
      {onAttachmentsChange && (
        <AttachmentList
          attachments={attachments}
          onAttachmentsChange={onAttachmentsChange}
        />
      )}
      <EditorContent editor={editor} />
      <TableContextMenu editor={editor} />
    </div>
  );
}
