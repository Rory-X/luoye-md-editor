import { type RefObject } from 'react';
import { applyShortcut, insertAtCursor } from '../utils/shortcuts';
import type { Theme } from '../hooks/useTheme';

interface ToolbarProps {
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  onChange: (value: string) => void;
  theme: Theme;
  onToggleTheme: () => void;
  onExportHtml: () => void;
  onExportPdf: () => void;
}

interface ToolbarButton {
  label: string;
  icon: string;
  action: (textarea: HTMLTextAreaElement) => string;
  title: string;
}

export default function Toolbar({
  textareaRef,
  onChange,
  theme,
  onToggleTheme,
  onExportHtml,
  onExportPdf,
}: ToolbarProps) {
  const buttons: ToolbarButton[] = [
    {
      label: 'H1',
      icon: 'H1',
      title: '一级标题',
      action: (ta) => insertAtCursor(ta, '# '),
    },
    {
      label: 'H2',
      icon: 'H2',
      title: '二级标题',
      action: (ta) => insertAtCursor(ta, '## '),
    },
    {
      label: 'H3',
      icon: 'H3',
      title: '三级标题',
      action: (ta) => insertAtCursor(ta, '### '),
    },
    {
      label: 'Bold',
      icon: 'B',
      title: '加粗 (Ctrl+B)',
      action: (ta) => applyShortcut(ta, '**', '**'),
    },
    {
      label: 'Italic',
      icon: 'I',
      title: '斜体 (Ctrl+I)',
      action: (ta) => applyShortcut(ta, '*', '*'),
    },
    {
      label: 'Strike',
      icon: 'S',
      title: '删除线 (Ctrl+D)',
      action: (ta) => applyShortcut(ta, '~~', '~~'),
    },
    {
      label: 'Code',
      icon: '</>',
      title: '行内代码 (Ctrl+E)',
      action: (ta) => applyShortcut(ta, '`', '`'),
    },
    {
      label: 'Link',
      icon: '🔗',
      title: '链接 (Ctrl+K)',
      action: (ta) => applyShortcut(ta, '[', '](url)'),
    },
    {
      label: 'Image',
      icon: '🖼',
      title: '图片',
      action: (ta) => insertAtCursor(ta, '![alt](image_url)'),
    },
    {
      label: 'UL',
      icon: '• —',
      title: '无序列表',
      action: (ta) => insertAtCursor(ta, '- '),
    },
    {
      label: 'OL',
      icon: '1.',
      title: '有序列表',
      action: (ta) => insertAtCursor(ta, '1. '),
    },
    {
      label: 'Quote',
      icon: '❝',
      title: '引用',
      action: (ta) => insertAtCursor(ta, '> '),
    },
    {
      label: 'HR',
      icon: '—',
      title: '水平线',
      action: (ta) => insertAtCursor(ta, '\n---\n'),
    },
    {
      label: 'Table',
      icon: '▦',
      title: '表格',
      action: (ta) =>
        insertAtCursor(ta, '| header 1 | header 2 |\n| --- | --- |\n| cell 1 | cell 2 |\n'),
    },
  ];

  const handleClick = (btn: ToolbarButton) => {
    const ta = textareaRef.current;
    if (!ta) return;
    const newValue = btn.action(ta);
    onChange(newValue);
  };

  return (
    <div className="toolbar">
      <div className="toolbar-group">
        {buttons.map((btn) => (
          <button
            key={btn.label}
            className="toolbar-btn"
            title={btn.title}
            onClick={() => handleClick(btn)}
          >
            {btn.icon}
          </button>
        ))}
      </div>
      <div className="toolbar-group toolbar-right">
        <button className="toolbar-btn" title="切换主题" onClick={onToggleTheme}>
          {theme === 'light' ? '🌙' : '☀️'}
        </button>
        <button className="toolbar-btn" title="导出 HTML" onClick={onExportHtml}>
          HTML
        </button>
        <button className="toolbar-btn" title="导出 PDF" onClick={onExportPdf}>
          PDF
        </button>
      </div>
    </div>
  );
}
