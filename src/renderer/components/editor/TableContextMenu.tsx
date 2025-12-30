import { useEffect, useState } from 'react';
import { Editor } from '@tiptap/react';
import { PlusIcon, Trash2Icon } from 'lucide-react';

interface TableContextMenuProps {
  editor: Editor;
}

export function TableContextMenu({ editor }: TableContextMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => {
      // Check if right-click is inside a table
      const target = e.target as HTMLElement;
      const tableCell = target.closest('th, td');

      if (tableCell && editor.isActive('table')) {
        e.preventDefault();
        setPosition({ x: e.clientX, y: e.clientY });
        setIsOpen(true);
      } else {
        setIsOpen(false);
      }
    };

    const handleClick = () => {
      setIsOpen(false);
    };

    const editorElement = document.querySelector('.ProseMirror');
    if (editorElement) {
      editorElement.addEventListener('contextmenu', handleContextMenu as any);
      document.addEventListener('click', handleClick);
    }

    return () => {
      if (editorElement) {
        editorElement.removeEventListener('contextmenu', handleContextMenu as any);
      }
      document.removeEventListener('click', handleClick);
    };
  }, [editor]);

  if (!isOpen) return null;

  const handleAction = (action: () => void) => {
    action();
    setIsOpen(false);
  };

  return (
    <div
      className="fixed z-50 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg py-1 min-w-[180px]"
      style={{ left: position.x, top: position.y }}
    >
      <button
        onClick={() => handleAction(() => editor.chain().focus().addRowBefore().run())}
        className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 text-left"
      >
        <PlusIcon className="h-4 w-4" />
        Add Row Above
      </button>

      <button
        onClick={() => handleAction(() => editor.chain().focus().addRowAfter().run())}
        className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 text-left"
      >
        <PlusIcon className="h-4 w-4" />
        Add Row Below
      </button>

      <button
        onClick={() => handleAction(() => editor.chain().focus().addColumnBefore().run())}
        className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 text-left"
      >
        <PlusIcon className="h-4 w-4" />
        Add Column Left
      </button>

      <button
        onClick={() => handleAction(() => editor.chain().focus().addColumnAfter().run())}
        className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 text-left"
      >
        <PlusIcon className="h-4 w-4" />
        Add Column Right
      </button>

      <div className="h-px bg-gray-200 dark:bg-gray-700 my-1" />

      <button
        onClick={() => handleAction(() => editor.chain().focus().deleteRow().run())}
        className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 text-left"
      >
        <Trash2Icon className="h-4 w-4" />
        Delete Row
      </button>

      <button
        onClick={() => handleAction(() => editor.chain().focus().deleteColumn().run())}
        className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 text-left"
      >
        <Trash2Icon className="h-4 w-4" />
        Delete Column
      </button>

      <div className="h-px bg-gray-200 dark:bg-gray-700 my-1" />

      <button
        onClick={() => handleAction(() => editor.chain().focus().deleteTable().run())}
        className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 text-left"
      >
        <Trash2Icon className="h-4 w-4" />
        Delete Table
      </button>
    </div>
  );
}
