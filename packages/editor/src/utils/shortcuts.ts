export interface ShortcutAction {
  key: string;
  ctrl: boolean;
  shift?: boolean;
  label: string;
  prefix: string;
  suffix: string;
}

export const SHORTCUTS: ShortcutAction[] = [
  { key: 'b', ctrl: true, label: '加粗', prefix: '**', suffix: '**' },
  { key: 'i', ctrl: true, label: '斜体', prefix: '*', suffix: '*' },
  { key: 'd', ctrl: true, label: '删除线', prefix: '~~', suffix: '~~' },
  { key: 'k', ctrl: true, label: '链接', prefix: '[', suffix: '](url)' },
  { key: 'e', ctrl: true, label: '行内代码', prefix: '`', suffix: '`' },
];

export function applyShortcut(
  textarea: HTMLTextAreaElement,
  prefix: string,
  suffix: string,
): string {
  const { selectionStart, selectionEnd, value } = textarea;
  const selected = value.slice(selectionStart, selectionEnd);
  const replacement = `${prefix}${selected || '文本'}${suffix}`;
  const newValue = value.slice(0, selectionStart) + replacement + value.slice(selectionEnd);

  requestAnimationFrame(() => {
    textarea.focus();
    const cursorPos = selectionStart + prefix.length;
    const cursorEnd = cursorPos + (selected || '文本').length;
    textarea.setSelectionRange(cursorPos, cursorEnd);
  });

  return newValue;
}

export function insertAtCursor(textarea: HTMLTextAreaElement, text: string): string {
  const { selectionStart, selectionEnd, value } = textarea;
  const newValue = value.slice(0, selectionStart) + text + value.slice(selectionEnd);

  requestAnimationFrame(() => {
    textarea.focus();
    const pos = selectionStart + text.length;
    textarea.setSelectionRange(pos, pos);
  });

  return newValue;
}
