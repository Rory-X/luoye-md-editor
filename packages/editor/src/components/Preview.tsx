import { useMemo } from 'react';
import { MarkdownParser } from '@mini-markdown-rc/ast-parser';

interface PreviewProps {
  content: string;
}

const parser = new MarkdownParser();

export default function Preview({ content }: PreviewProps) {
  const html = useMemo(() => parser.render(content), [content]);

  return (
    <div className="preview-pane">
      <div className="pane-header">预览</div>
      <div className="preview-content markdown-body" dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}
