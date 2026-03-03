import { useDeferredValue, useRef, useCallback } from 'react';
import Toolbar from '@/components/Toolbar';
import Editor from '@/components/Editor';
import Preview from '@/components/Preview';
import { Separator } from '@/components/ui/separator';
import { useTheme } from '@/hooks/useTheme';
import { useHistory } from '@/hooks/useHistory';
import { useAutoSave } from '@/hooks/useLocalStorage';
import { exportAsHtml, exportAsPdf } from '@/utils/export';
import { MarkdownParser } from '@mini-markdown-rc/ast-parser';

const STORAGE_KEY = 'md-editor-content';
const DEFAULT_CONTENT = `# 欢迎使用 Mini Luoye MD

这是一个支持**实时预览**的 Markdown 编辑器。

## 功能特性

- **加粗**、*斜体*、~~删除线~~
- 支持 [链接](https://example.com) 和图片
- 代码高亮：\`console.log('hello')\`
- 键盘快捷键：Ctrl+B 加粗、Ctrl+I 斜体

## 代码块

\`\`\`javascript
function hello() {
  console.log('Hello, Markdown!');
}
\`\`\`

## 表格

| 功能 | 快捷键 |
| --- | --- |
| 加粗 | Ctrl+B |
| 斜体 | Ctrl+I |
| 删除线 | Ctrl+D |

> 提示：编辑器会自动保存你的内容到本地存储。

---

开始编辑吧！
`;

const parser = new MarkdownParser();

function loadInitialContent(): string {
  try {
    return localStorage.getItem(STORAGE_KEY) || DEFAULT_CONTENT;
  } catch {
    return DEFAULT_CONTENT;
  }
}

export default function App() {
  const {
    value: content,
    setValue: setContent,
    undo,
    redo,
    canUndo,
    canRedo,
  } = useHistory(loadInitialContent());

  const deferredContent = useDeferredValue(content);
  const [theme, toggleTheme] = useTheme();
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useAutoSave(STORAGE_KEY, content, 500);

  const handleExportHtml = useCallback(() => {
    const html = parser.render(content);
    exportAsHtml(html);
  }, [content]);

  const handleExportPdf = useCallback(() => {
    const html = parser.render(content);
    exportAsPdf(html);
  }, [content]);

  return (
    <div className="flex h-screen flex-col bg-background text-foreground transition-colors duration-200">
      <Toolbar
        textareaRef={textareaRef}
        onChange={setContent}
        theme={theme}
        onToggleTheme={toggleTheme}
        onExportHtml={handleExportHtml}
        onExportPdf={handleExportPdf}
        onUndo={undo}
        onRedo={redo}
        canUndo={canUndo}
        canRedo={canRedo}
      />
      <div className="flex flex-1 overflow-hidden">
        <Editor
          value={content}
          onChange={setContent}
          textareaRef={textareaRef}
          onUndo={undo}
          onRedo={redo}
        />
        <Separator orientation="vertical" />
        <Preview content={deferredContent} />
      </div>
    </div>
  );
}
