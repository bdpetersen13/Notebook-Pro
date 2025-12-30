import { Editor } from '@tiptap/react';
import {
  BoldIcon,
  ItalicIcon,
  ListIcon,
  ListOrderedIcon,
  Heading1Icon,
  Heading2Icon,
  Heading3Icon,
  CheckSquareIcon,
  UnderlineIcon,
  StrikethroughIcon,
  AlignLeftIcon,
  AlignCenterIcon,
  AlignRightIcon,
  IndentIcon,
  OutdentIcon,
  CodeIcon,
  TableIcon,
  PaperclipIcon,
  Trash2Icon,
  PlusIcon,
} from 'lucide-react';
import { Button } from '../ui/button';
import { cn } from '@/lib/utils';

interface EditorMenuBarProps {
  editor: Editor;
  noteId?: string;
  onAttachFile?: () => void;
}

export function EditorMenuBar({ editor, noteId, onAttachFile }: EditorMenuBarProps) {
  return (
    <div className="border-b border-gray-200 dark:border-gray-700 py-2 mb-4 flex items-center gap-1 flex-wrap">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
        className={cn(
          'h-8 px-2 text-gray-700 dark:text-gray-300',
          editor.isActive('heading', { level: 1 }) && 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400'
        )}
      >
        <Heading1Icon className="h-4 w-4" />
      </Button>

      <Button
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        className={cn(
          'h-8 px-2 text-gray-700 dark:text-gray-300',
          editor.isActive('heading', { level: 2 }) && 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400'
        )}
      >
        <Heading2Icon className="h-4 w-4" />
      </Button>

      <Button
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        className={cn(
          'h-8 px-2 text-gray-700 dark:text-gray-300',
          editor.isActive('heading', { level: 3 }) && 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400'
        )}
      >
        <Heading3Icon className="h-4 w-4" />
      </Button>

      <div className="w-px h-6 bg-gray-300 dark:bg-gray-600 mx-1" />

      <Button
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().toggleBold().run()}
        className={cn(
          'h-8 px-2 text-gray-700 dark:text-gray-300',
          editor.isActive('bold') && 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400'
        )}
      >
        <BoldIcon className="h-4 w-4" />
      </Button>

      <Button
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().toggleItalic().run()}
        className={cn(
          'h-8 px-2 text-gray-700 dark:text-gray-300',
          editor.isActive('italic') && 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400'
        )}
      >
        <ItalicIcon className="h-4 w-4" />
      </Button>

      <Button
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().toggleUnderline().run()}
        className={cn(
          'h-8 px-2 text-gray-700 dark:text-gray-300',
          editor.isActive('underline') && 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400'
        )}
      >
        <UnderlineIcon className="h-4 w-4" />
      </Button>

      <Button
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().toggleStrike().run()}
        className={cn(
          'h-8 px-2 text-gray-700 dark:text-gray-300',
          editor.isActive('strike') && 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400'
        )}
      >
        <StrikethroughIcon className="h-4 w-4" />
      </Button>

      <div className="w-px h-6 bg-gray-300 dark:bg-gray-600 mx-1" />

      {/* Text Alignment */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().setTextAlign('left').run()}
        className={cn(
          'h-8 px-2 text-gray-700 dark:text-gray-300',
          editor.isActive({ textAlign: 'left' }) && 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400'
        )}
      >
        <AlignLeftIcon className="h-4 w-4" />
      </Button>

      <Button
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().setTextAlign('center').run()}
        className={cn(
          'h-8 px-2 text-gray-700 dark:text-gray-300',
          editor.isActive({ textAlign: 'center' }) && 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400'
        )}
      >
        <AlignCenterIcon className="h-4 w-4" />
      </Button>

      <Button
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().setTextAlign('right').run()}
        className={cn(
          'h-8 px-2 text-gray-700 dark:text-gray-300',
          editor.isActive({ textAlign: 'right' }) && 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400'
        )}
      >
        <AlignRightIcon className="h-4 w-4" />
      </Button>

      <div className="w-px h-6 bg-gray-300 dark:bg-gray-600 mx-1" />

      {/* Indentation */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().sinkListItem('listItem').run()}
        disabled={!editor.can().sinkListItem('listItem')}
        className={cn(
          'h-8 px-2 text-gray-700 dark:text-gray-300',
          'disabled:opacity-30 disabled:cursor-not-allowed'
        )}
        title="Increase indent"
      >
        <IndentIcon className="h-4 w-4" />
      </Button>

      <Button
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().liftListItem('listItem').run()}
        disabled={!editor.can().liftListItem('listItem')}
        className={cn(
          'h-8 px-2 text-gray-700 dark:text-gray-300',
          'disabled:opacity-30 disabled:cursor-not-allowed'
        )}
        title="Decrease indent"
      >
        <OutdentIcon className="h-4 w-4" />
      </Button>

      <div className="w-px h-6 bg-gray-300 dark:bg-gray-600 mx-1" />

      <Button
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().toggleBulletList().run()}
        className={cn(
          'h-8 px-2 text-gray-700 dark:text-gray-300',
          editor.isActive('bulletList') && 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400'
        )}
      >
        <ListIcon className="h-4 w-4" />
      </Button>

      <Button
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
        className={cn(
          'h-8 px-2 text-gray-700 dark:text-gray-300',
          editor.isActive('orderedList') && 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400'
        )}
      >
        <ListOrderedIcon className="h-4 w-4" />
      </Button>

      <Button
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().toggleTaskList().run()}
        className={cn(
          'h-8 px-2 text-gray-700 dark:text-gray-300',
          editor.isActive('taskList') && 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400'
        )}
      >
        <CheckSquareIcon className="h-4 w-4" />
      </Button>

      <div className="w-px h-6 bg-gray-300 dark:bg-gray-600 mx-1" />

      {/* Code Block */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().toggleCodeBlock().run()}
        className={cn(
          'h-8 px-2 text-gray-700 dark:text-gray-300',
          editor.isActive('codeBlock') && 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400'
        )}
        title="Code block"
      >
        <CodeIcon className="h-4 w-4" />
      </Button>

      {/* Table */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}
        disabled={editor.isActive('table')}
        className={cn(
          'h-8 px-2 text-gray-700 dark:text-gray-300',
          editor.isActive('table') && 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400',
          'disabled:opacity-30 disabled:cursor-not-allowed'
        )}
        title="Insert table (right-click inside to edit)"
      >
        <TableIcon className="h-4 w-4" />
      </Button>

      {/* Attachment */}
      {noteId && onAttachFile && (
        <>
          <div className="w-px h-6 bg-gray-300 dark:bg-gray-600 mx-1" />
          <Button
            variant="ghost"
            size="sm"
            onClick={onAttachFile}
            className="h-8 px-2 text-gray-700 dark:text-gray-300"
            title="Attach files"
          >
            <PaperclipIcon className="h-4 w-4" />
          </Button>
        </>
      )}
    </div>
  );
}
