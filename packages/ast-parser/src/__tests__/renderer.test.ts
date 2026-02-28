import { describe, it, expect } from 'vitest';
import { MarkdownParser } from '../index';

const parser = new MarkdownParser();

describe('Renderer', () => {
  it('should render heading', () => {
    const html = parser.render('# Hello');
    expect(html).toContain('<h1>');
    expect(html).toContain('Hello');
    expect(html).toContain('</h1>');
  });

  it('should render bold', () => {
    const html = parser.render('**bold**');
    expect(html).toContain('<strong>bold</strong>');
  });

  it('should render italic', () => {
    const html = parser.render('*italic*');
    expect(html).toContain('<em>italic</em>');
  });

  it('should render strikethrough', () => {
    const html = parser.render('~~deleted~~');
    expect(html).toContain('<s>deleted</s>');
  });

  it('should render inline code', () => {
    const html = parser.render('`code`');
    expect(html).toContain('<code>code</code>');
  });

  it('should render link', () => {
    const html = parser.render('[text](https://example.com)');
    expect(html).toContain('<a href="https://example.com">text</a>');
  });

  it('should render image', () => {
    const html = parser.render('![alt](img.png)');
    expect(html).toContain('<img src="img.png" alt="alt" />');
  });

  it('should render unordered list', () => {
    const html = parser.render('- item 1\n- item 2');
    expect(html).toContain('<ul>');
    expect(html).toContain('<li>');
    expect(html).toContain('item 1');
  });

  it('should render ordered list', () => {
    const html = parser.render('1. first\n2. second');
    expect(html).toContain('<ol>');
    expect(html).toContain('<li>');
  });

  it('should render blockquote', () => {
    const html = parser.render('> quote');
    expect(html).toContain('<blockquote>');
    expect(html).toContain('quote');
  });

  it('should render horizontal rule', () => {
    const html = parser.render('---');
    expect(html).toContain('<hr />');
  });

  it('should render fenced code block', () => {
    const html = parser.render('```js\nconst x = 1;\n```');
    expect(html).toContain('<pre><code class="language-js">');
    expect(html).toContain('const x = 1;');
  });

  it('should render table', () => {
    const html = parser.render('| H1 | H2 |\n| --- | --- |\n| A | B |');
    expect(html).toContain('<table>');
    expect(html).toContain('<th>');
    expect(html).toContain('<td>');
    expect(html).toContain('H1');
    expect(html).toContain('A');
  });

  it('should render paragraph', () => {
    const html = parser.render('Hello world');
    expect(html).toContain('<p>Hello world</p>');
  });

  it('should escape HTML entities', () => {
    const html = parser.render('<script>alert("xss")</script>');
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;');
  });

  it('should handle complex nested content', () => {
    const md = '# Title\n\nSome **bold** and *italic* text.\n\n- List item\n\n> Quote';
    const html = parser.render(md);
    expect(html).toContain('<h1>');
    expect(html).toContain('<strong>bold</strong>');
    expect(html).toContain('<em>italic</em>');
    expect(html).toContain('<ul>');
    expect(html).toContain('<blockquote>');
  });
});
