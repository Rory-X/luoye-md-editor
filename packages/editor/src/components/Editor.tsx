import { useCallback, useEffect, type RefObject } from 'react';
import { SHORTCUTS, applyShortcut } from '@/utils/shortcuts';

interface EditorProps {
  value: string;
  onChange: (value: string) => void;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  onUndo: () => void;
  onRedo: () => void;
}

export default function Editor({ value, onChange, textareaRef, onUndo, onRedo }: EditorProps) {
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (!e.ctrlKey && !e.metaKey) return;

      const key = e.key.toLowerCase();

      if (key === 'z' && !e.shiftKey) {
        e.preventDefault();
        onUndo();
        return;
      }
      if ((key === 'z' && e.shiftKey) || key === 'y') {
        e.preventDefault();
        onRedo();
        return;
      }

      const shortcut = SHORTCUTS.find((s) => s.key === key && s.ctrl === (e.ctrlKey || e.metaKey));
      if (shortcut) {
        e.preventDefault();
        const ta = textareaRef.current;
        if (ta) {
          const newValue = applyShortcut(ta, shortcut.prefix, shortcut.suffix);
          onChange(newValue);
        }
      }
    },
    [onChange, textareaRef, onUndo, onRedo],
  );

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      onChange(e.target.value);
    },
    [onChange],
  );

  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;

    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;

      for (const item of items) {
        if (item.type.startsWith('image/')) {
          e.preventDefault();
          const file = item.getAsFile();
          if (!file) return;

          const reader = new FileReader();
          reader.onload = () => {
            const dataUrl = reader.result as string;
            const { selectionStart, selectionEnd } = ta;
            const text = `![image](${dataUrl})`;
            const newValue =
              ta.value.slice(0, selectionStart) + text + ta.value.slice(selectionEnd);
            onChange(newValue);
          };
          reader.readAsDataURL(file);
          break;
        }
      }
    };

    const handleDrop = (e: DragEvent) => {
      const files = e.dataTransfer?.files;
      if (!files) return;

      for (const file of files) {
        if (file.type.startsWith('image/')) {
          e.preventDefault();
          const reader = new FileReader();
          reader.onload = () => {
            const dataUrl = reader.result as string;
            const text = `![${file.name}](${dataUrl})`;
            const { selectionStart, selectionEnd } = ta;
            const newValue =
              ta.value.slice(0, selectionStart) + text + ta.value.slice(selectionEnd);
            onChange(newValue);
          };
          reader.readAsDataURL(file);
          break;
        }
      }
    };

    ta.addEventListener('paste', handlePaste);
    ta.addEventListener('drop', handleDrop);
    return () => {
      ta.removeEventListener('paste', handlePaste);
      ta.removeEventListener('drop', handleDrop);
    };
  }, [onChange, textareaRef]);

  return (
    <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
      <div className="shrink-0 border-b bg-muted/50 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        编辑器
      </div>
      <textarea
        ref={textareaRef}
        className="flex-1 w-full resize-none border-none bg-background p-5 font-mono text-sm leading-7 text-foreground outline-none placeholder:text-muted-foreground"
        style={{ tabSize: 2 }}
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder="在此输入 Markdown 内容..."
        spellCheck={false}
      />
    </div>
  );
}
