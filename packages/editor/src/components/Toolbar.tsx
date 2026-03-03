import { type ReactNode, type RefObject } from 'react';
import {
  Heading1,
  Heading2,
  Heading3,
  Bold,
  Italic,
  Strikethrough,
  Code,
  Link,
  Image,
  List,
  ListOrdered,
  Quote,
  Minus,
  Table,
  Undo2,
  Redo2,
  Sun,
  Moon,
  FileDown,
  FileText,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';
import { applyShortcut, insertAtCursor } from '@/utils/shortcuts';
import type { Theme } from '@/hooks/useTheme';

interface ToolbarProps {
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  onChange: (value: string) => void;
  theme: Theme;
  onToggleTheme: () => void;
  onExportHtml: () => void;
  onExportPdf: () => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

interface ToolbarButton {
  label: string;
  icon: ReactNode;
  action: (textarea: HTMLTextAreaElement) => string;
  ariaLabel: string;
}

const ICON_SIZE = 15;

const FORMATTING_BUTTONS: ToolbarButton[] = [
  {
    label: 'H1',
    icon: <Heading1 size={ICON_SIZE} />,
    ariaLabel: '一级标题',
    action: (ta) => insertAtCursor(ta, '# '),
  },
  {
    label: 'H2',
    icon: <Heading2 size={ICON_SIZE} />,
    ariaLabel: '二级标题',
    action: (ta) => insertAtCursor(ta, '## '),
  },
  {
    label: 'H3',
    icon: <Heading3 size={ICON_SIZE} />,
    ariaLabel: '三级标题',
    action: (ta) => insertAtCursor(ta, '### '),
  },
  {
    label: 'Bold',
    icon: <Bold size={ICON_SIZE} />,
    ariaLabel: '加粗 (Ctrl+B)',
    action: (ta) => applyShortcut(ta, '**', '**'),
  },
  {
    label: 'Italic',
    icon: <Italic size={ICON_SIZE} />,
    ariaLabel: '斜体 (Ctrl+I)',
    action: (ta) => applyShortcut(ta, '*', '*'),
  },
  {
    label: 'Strike',
    icon: <Strikethrough size={ICON_SIZE} />,
    ariaLabel: '删除线 (Ctrl+D)',
    action: (ta) => applyShortcut(ta, '~~', '~~'),
  },
  {
    label: 'Code',
    icon: <Code size={ICON_SIZE} />,
    ariaLabel: '行内代码 (Ctrl+E)',
    action: (ta) => applyShortcut(ta, '`', '`'),
  },
  {
    label: 'Link',
    icon: <Link size={ICON_SIZE} />,
    ariaLabel: '链接 (Ctrl+K)',
    action: (ta) => applyShortcut(ta, '[', '](url)'),
  },
  {
    label: 'Image',
    icon: <Image size={ICON_SIZE} />,
    ariaLabel: '图片',
    action: (ta) => insertAtCursor(ta, '![alt](image_url)'),
  },
  {
    label: 'UL',
    icon: <List size={ICON_SIZE} />,
    ariaLabel: '无序列表',
    action: (ta) => insertAtCursor(ta, '- '),
  },
  {
    label: 'OL',
    icon: <ListOrdered size={ICON_SIZE} />,
    ariaLabel: '有序列表',
    action: (ta) => insertAtCursor(ta, '1. '),
  },
  {
    label: 'Quote',
    icon: <Quote size={ICON_SIZE} />,
    ariaLabel: '引用',
    action: (ta) => insertAtCursor(ta, '> '),
  },
  {
    label: 'HR',
    icon: <Minus size={ICON_SIZE} />,
    ariaLabel: '水平线',
    action: (ta) => insertAtCursor(ta, '\n---\n'),
  },
  {
    label: 'Table',
    icon: <Table size={ICON_SIZE} />,
    ariaLabel: '表格',
    action: (ta) =>
      insertAtCursor(ta, '| header 1 | header 2 |\n| --- | --- |\n| cell 1 | cell 2 |\n'),
  },
];

export default function Toolbar({
  textareaRef,
  onChange,
  theme,
  onToggleTheme,
  onExportHtml,
  onExportPdf,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
}: ToolbarProps) {
  const handleClick = (btn: ToolbarButton) => {
    const ta = textareaRef.current;
    if (!ta) return;
    const newValue = btn.action(ta);
    onChange(newValue);
  };

  return (
    <header className="flex shrink-0 items-center justify-between border-b bg-background/95 px-2 py-1.5 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex items-center gap-0.5">
        {FORMATTING_BUTTONS.map((btn) => (
          <Tooltip key={btn.label}>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={btn.ariaLabel}
                onClick={() => handleClick(btn)}
              >
                {btn.icon}
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom" sideOffset={4}>
              {btn.ariaLabel}
            </TooltipContent>
          </Tooltip>
        ))}

        <Separator orientation="vertical" className="mx-1 h-5" />

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="撤销 (Ctrl+Z)"
              onClick={onUndo}
              disabled={!canUndo}
            >
              <Undo2 size={ICON_SIZE} />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom" sideOffset={4}>
            撤销 (Ctrl+Z)
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="重做 (Ctrl+Shift+Z)"
              onClick={onRedo}
              disabled={!canRedo}
            >
              <Redo2 size={ICON_SIZE} />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom" sideOffset={4}>
            重做 (Ctrl+Shift+Z)
          </TooltipContent>
        </Tooltip>
      </div>

      <div className="flex items-center gap-0.5">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon-sm" aria-label="切换主题" onClick={onToggleTheme}>
              {theme === 'light' ? <Moon size={ICON_SIZE} /> : <Sun size={ICON_SIZE} />}
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom" sideOffset={4}>
            切换主题
          </TooltipContent>
        </Tooltip>

        <Separator orientation="vertical" className="mx-1 h-5" />

        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon-sm" aria-label="导出 HTML" onClick={onExportHtml}>
              <FileText size={ICON_SIZE} />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom" sideOffset={4}>
            导出 HTML
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon-sm" aria-label="导出 PDF" onClick={onExportPdf}>
              <FileDown size={ICON_SIZE} />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom" sideOffset={4}>
            导出 PDF
          </TooltipContent>
        </Tooltip>
      </div>
    </header>
  );
}
