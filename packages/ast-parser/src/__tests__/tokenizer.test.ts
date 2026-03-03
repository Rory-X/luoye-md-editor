import { describe, it, expect } from 'vitest';
import { tokenize } from '../tokenizer';

describe('Tokenizer', () => {
  describe('Headings', () => {
    it('should parse h1', () => {
      const tokens = tokenize('# Hello');
      expect(tokens[0].type).toBe('heading_open');
      expect(tokens[0].tag).toBe('h1');
      expect(tokens[1].type).toBe('inline');
      expect(tokens[1].content).toBe('Hello');
      expect(tokens[2].type).toBe('heading_close');
      expect(tokens[2].tag).toBe('h1');
    });

    it('should parse h2', () => {
      const tokens = tokenize('## World');
      expect(tokens[0].tag).toBe('h2');
    });

    it('should parse h3', () => {
      const tokens = tokenize('### Level 3');
      expect(tokens[0].tag).toBe('h3');
    });

    it('should parse h6', () => {
      const tokens = tokenize('###### Level 6');
      expect(tokens[0].tag).toBe('h6');
    });
  });

  describe('Text Styles', () => {
    it('should parse bold', () => {
      const tokens = tokenize('**bold text**');
      const inline = tokens.find((t) => t.type === 'inline');
      const children = inline?.children ?? [];
      expect(children.some((c) => c.type === 'strong_open')).toBe(true);
      expect(children.some((c) => c.content === 'bold text')).toBe(true);
    });

    it('should parse italic', () => {
      const tokens = tokenize('*italic text*');
      const inline = tokens.find((t) => t.type === 'inline');
      const children = inline?.children ?? [];
      expect(children.some((c) => c.type === 'em_open')).toBe(true);
    });

    it('should parse strikethrough with ~~', () => {
      const tokens = tokenize('~~deleted~~');
      const inline = tokens.find((t) => t.type === 'inline');
      const children = inline?.children ?? [];
      expect(children.some((c) => c.type === 's_open')).toBe(true);
    });

    it('should parse strikethrough with --', () => {
      const tokens = tokenize('--deleted--');
      const inline = tokens.find((t) => t.type === 'inline');
      const children = inline?.children ?? [];
      expect(children.some((c) => c.type === 's_open')).toBe(true);
    });

    it('should parse inline code', () => {
      const tokens = tokenize('`code`');
      const inline = tokens.find((t) => t.type === 'inline');
      const children = inline?.children ?? [];
      expect(children.some((c) => c.type === 'code_inline')).toBe(true);
      expect(children.find((c) => c.type === 'code_inline')?.content).toBe('code');
    });
  });

  describe('Lists', () => {
    it('should parse unordered list with -', () => {
      const tokens = tokenize('- item 1\n- item 2');
      expect(tokens[0].type).toBe('bullet_list_open');
      expect(tokens[0].tag).toBe('ul');
      const items = tokens.filter((t) => t.type === 'list_item_open');
      expect(items.length).toBe(2);
    });

    it('should parse unordered list with *', () => {
      const tokens = tokenize('* item 1\n* item 2');
      expect(tokens[0].type).toBe('bullet_list_open');
    });

    it('should parse ordered list', () => {
      const tokens = tokenize('1. first\n2. second\n3. third');
      expect(tokens[0].type).toBe('ordered_list_open');
      expect(tokens[0].tag).toBe('ol');
      const items = tokens.filter((t) => t.type === 'list_item_open');
      expect(items.length).toBe(3);
    });
  });

  describe('Links and Images', () => {
    it('should parse link', () => {
      const tokens = tokenize('[Google](https://google.com)');
      const inline = tokens.find((t) => t.type === 'inline');
      const children = inline?.children ?? [];
      const linkOpen = children.find((c) => c.type === 'link_open');
      expect(linkOpen).toBeDefined();
      expect(linkOpen?.attrs?.[0]).toEqual(['href', 'https://google.com']);
    });

    it('should parse image', () => {
      const tokens = tokenize('![alt text](image.png)');
      const inline = tokens.find((t) => t.type === 'inline');
      const children = inline?.children ?? [];
      const img = children.find((c) => c.type === 'image');
      expect(img).toBeDefined();
      expect(img?.attrs).toEqual([
        ['src', 'image.png'],
        ['alt', 'alt text'],
      ]);
    });
  });

  describe('Blockquote', () => {
    it('should parse blockquote', () => {
      const tokens = tokenize('> quoted text');
      expect(tokens[0].type).toBe('blockquote_open');
      expect(tokens[tokens.length - 1].type).toBe('blockquote_close');
    });
  });

  describe('Horizontal Rule', () => {
    it('should parse --- as hr', () => {
      const tokens = tokenize('---');
      expect(tokens[0].type).toBe('hr');
      expect(tokens[0].tag).toBe('hr');
    });

    it('should parse *** as hr', () => {
      const tokens = tokenize('***');
      expect(tokens[0].type).toBe('hr');
    });
  });

  describe('Code Block', () => {
    it('should parse fenced code block', () => {
      const tokens = tokenize('```js\nconsole.log("hi");\n```');
      const fence = tokens.find((t) => t.type === 'fence');
      expect(fence).toBeDefined();
      expect(fence?.info).toBe('js');
      expect(fence?.content).toContain('console.log');
    });
  });

  describe('Table', () => {
    it('should parse table', () => {
      const md = '| H1 | H2 |\n| --- | --- |\n| A | B |';
      const tokens = tokenize(md);
      expect(tokens[0].type).toBe('table_open');
      const ths = tokens.filter((t) => t.type === 'th_open');
      expect(ths.length).toBe(2);
      const tds = tokens.filter((t) => t.type === 'td_open');
      expect(tds.length).toBe(2);
    });
  });

  describe('Paragraph', () => {
    it('should wrap plain text in paragraph', () => {
      const tokens = tokenize('Hello world');
      expect(tokens[0].type).toBe('paragraph_open');
      expect(tokens[1].type).toBe('inline');
      expect(tokens[1].content).toBe('Hello world');
      expect(tokens[2].type).toBe('paragraph_close');
    });
  });

  describe('Edge cases (no infinite loop)', () => {
    it('should handle heading with trailing space but no content', () => {
      const tokens = tokenize('## ');
      expect(tokens[0].type).toBe('heading_open');
      expect(tokens[0].tag).toBe('h2');
      const inline = tokens.find((t) => t.type === 'inline');
      expect(inline?.content).toBe('');
      expect(tokens[2].type).toBe('heading_close');
    });

    it('should handle all heading levels with empty content', () => {
      for (let level = 1; level <= 6; level++) {
        const prefix = '#'.repeat(level);
        const tokens = tokenize(`${prefix} `);
        expect(tokens[0].type).toBe('heading_open');
        expect(tokens[0].tag).toBe(`h${level}`);
      }
    });

    it('should handle heading with only whitespace after marker', () => {
      const tokens = tokenize('#   ');
      expect(tokens[0].type).toBe('heading_open');
      expect(tokens[0].tag).toBe('h1');
      const inline = tokens.find((t) => t.type === 'inline');
      expect(inline?.content).toBe('');
    });

    it('should not freeze on mixed content with empty headings', () => {
      const md = '# Title\n\nSome text\n\n## \n\nMore text';
      const tokens = tokenize(md);
      const headings = tokens.filter((t) => t.type === 'heading_open');
      expect(headings.length).toBe(2);
      const paragraphs = tokens.filter((t) => t.type === 'paragraph_open');
      expect(paragraphs.length).toBe(2);
    });
  });
});
