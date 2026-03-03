import { useMemo, memo } from 'react';
import { MarkdownParser } from '@mini-markdown-rc/ast-parser';

interface PreviewProps {
  content: string;
}

const parser = new MarkdownParser();

export default memo(function Preview({ content }: PreviewProps) {
  const html = useMemo(() => parser.render(content), [content]);

  return (
    <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
      <div className="shrink-0 border-b bg-muted/50 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        预览
      </div>
      <div
        className="markdown-body flex-1 overflow-y-auto bg-background p-6"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  );
});
