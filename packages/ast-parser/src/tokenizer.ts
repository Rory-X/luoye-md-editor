import type { Token } from './types';

function createToken(
  type: string,
  tag: string,
  nesting: 1 | 0 | -1,
  overrides: Partial<Token> = {},
): Token {
  return {
    type,
    tag,
    attrs: null,
    map: null,
    nesting,
    level: 0,
    children: null,
    content: '',
    markup: '',
    info: '',
    meta: null,
    block: true,
    hidden: false,
    ...overrides,
  };
}

function tokenizeInline(text: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  let buffer = '';

  const flush = () => {
    if (buffer) {
      tokens.push(createToken('text', '', 0, { content: buffer, block: false }));
      buffer = '';
    }
  };

  while (i < text.length) {
    // Escaped character
    if (text[i] === '\\' && i + 1 < text.length) {
      buffer += text[i + 1];
      i += 2;
      continue;
    }

    // Image: ![alt](url)
    if (text[i] === '!' && text[i + 1] === '[') {
      const altEnd = text.indexOf(']', i + 2);
      if (altEnd !== -1 && text[altEnd + 1] === '(') {
        const urlEnd = text.indexOf(')', altEnd + 2);
        if (urlEnd !== -1) {
          flush();
          const alt = text.slice(i + 2, altEnd);
          const src = text.slice(altEnd + 2, urlEnd);
          tokens.push(
            createToken('image', 'img', 0, {
              attrs: [
                ['src', src],
                ['alt', alt],
              ],
              content: alt,
              block: false,
              markup: '![',
            }),
          );
          i = urlEnd + 1;
          continue;
        }
      }
    }

    // Link: [text](url)
    if (text[i] === '[') {
      const labelEnd = text.indexOf(']', i + 1);
      if (labelEnd !== -1 && text[labelEnd + 1] === '(') {
        const urlEnd = text.indexOf(')', labelEnd + 2);
        if (urlEnd !== -1) {
          flush();
          const label = text.slice(i + 1, labelEnd);
          const href = text.slice(labelEnd + 2, urlEnd);
          tokens.push(
            createToken('link_open', 'a', 1, {
              attrs: [['href', href]],
              block: false,
            }),
          );
          tokens.push(createToken('text', '', 0, { content: label, block: false }));
          tokens.push(createToken('link_close', 'a', -1, { block: false }));
          i = urlEnd + 1;
          continue;
        }
      }
    }

    // Bold: **text**
    if (text[i] === '*' && text[i + 1] === '*') {
      const end = text.indexOf('**', i + 2);
      if (end !== -1) {
        flush();
        tokens.push(createToken('strong_open', 'strong', 1, { block: false, markup: '**' }));
        const inner = tokenizeInline(text.slice(i + 2, end));
        tokens.push(...inner);
        tokens.push(createToken('strong_close', 'strong', -1, { block: false, markup: '**' }));
        i = end + 2;
        continue;
      }
    }

    // Italic: *text*
    if (text[i] === '*' && text[i + 1] !== '*') {
      const end = findClosingMarker(text, i + 1, '*');
      if (end !== -1) {
        flush();
        tokens.push(createToken('em_open', 'em', 1, { block: false, markup: '*' }));
        const inner = tokenizeInline(text.slice(i + 1, end));
        tokens.push(...inner);
        tokens.push(createToken('em_close', 'em', -1, { block: false, markup: '*' }));
        i = end + 1;
        continue;
      }
    }

    // Strikethrough: ~~text~~
    if (text[i] === '~' && text[i + 1] === '~') {
      const end = text.indexOf('~~', i + 2);
      if (end !== -1) {
        flush();
        tokens.push(createToken('s_open', 's', 1, { block: false, markup: '~~' }));
        const inner = tokenizeInline(text.slice(i + 2, end));
        tokens.push(...inner);
        tokens.push(createToken('s_close', 's', -1, { block: false, markup: '~~' }));
        i = end + 2;
        continue;
      }
    }

    // Also support --text-- for strikethrough
    if (text[i] === '-' && text[i + 1] === '-' && text[i + 2] !== '-') {
      const end = text.indexOf('--', i + 2);
      if (end !== -1) {
        flush();
        tokens.push(createToken('s_open', 's', 1, { block: false, markup: '--' }));
        const inner = tokenizeInline(text.slice(i + 2, end));
        tokens.push(...inner);
        tokens.push(createToken('s_close', 's', -1, { block: false, markup: '--' }));
        i = end + 2;
        continue;
      }
    }

    // Inline code: `code`
    if (text[i] === '`') {
      const end = text.indexOf('`', i + 1);
      if (end !== -1) {
        flush();
        tokens.push(
          createToken('code_inline', 'code', 0, {
            content: text.slice(i + 1, end),
            block: false,
            markup: '`',
          }),
        );
        i = end + 1;
        continue;
      }
    }

    buffer += text[i];
    i++;
  }

  flush();
  return tokens;
}

function findClosingMarker(text: string, start: number, marker: string): number {
  for (let i = start; i < text.length; i++) {
    if (text[i] === marker && text[i - 1] !== '\\' && (marker !== '*' || text[i + 1] !== '*')) {
      return i;
    }
  }
  return -1;
}

function parseTableRow(line: string): string[] {
  const trimmed = line.trim();
  const content = trimmed.startsWith('|') ? trimmed.slice(1) : trimmed;
  const end = content.endsWith('|') ? content.slice(0, -1) : content;
  return end.split('|').map((cell) => cell.trim());
}

function isTableSeparator(line: string): boolean {
  const cells = parseTableRow(line);
  return cells.every((cell) => /^:?-+:?$/.test(cell.trim()));
}

export function tokenize(src: string): Token[] {
  const lines = src.split('\n');
  const tokens: Token[] = [];
  let i = 0;
  let level = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Blank line
    if (line.trim() === '') {
      i++;
      continue;
    }

    // Fenced code block: ```
    if (line.trim().startsWith('```')) {
      const info = line.trim().slice(3).trim();
      const startLine = i;
      i++;
      const codeLines: string[] = [];
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      tokens.push(
        createToken('fence', 'code', 0, {
          content: codeLines.join('\n') + '\n',
          info,
          markup: '```',
          map: [startLine, i],
        }),
      );
      i++; // skip closing ```
      continue;
    }

    // Heading: # H1, ## H2, ### H3, etc. (allows empty content like "## ")
    const headingMatch = line.match(/^(#{1,6})\s(.*)$/);
    if (headingMatch) {
      const hLevel = headingMatch[1].length;
      const tag = `h${hLevel}` as string;
      const headingContent = headingMatch[2].trim();
      tokens.push(
        createToken('heading_open', tag, 1, {
          markup: headingMatch[1],
          map: [i, i + 1],
          level,
        }),
      );
      tokens.push(
        createToken('inline', '', 0, {
          content: headingContent,
          children: tokenizeInline(headingContent),
          map: [i, i + 1],
          level: level + 1,
        }),
      );
      tokens.push(
        createToken('heading_close', tag, -1, {
          markup: headingMatch[1],
          level,
        }),
      );
      i++;
      continue;
    }

    // Horizontal rule: --- or *** or ___
    if (/^([-*_])\1{2,}\s*$/.test(line.trim())) {
      tokens.push(
        createToken('hr', 'hr', 0, {
          markup: line.trim().slice(0, 3),
          map: [i, i + 1],
          level,
        }),
      );
      i++;
      continue;
    }

    // Blockquote: > text
    if (line.trimStart().startsWith('>')) {
      const quoteLines: string[] = [];
      const startLine = i;
      while (
        i < lines.length &&
        (lines[i].trimStart().startsWith('>') || (lines[i].trim() !== '' && quoteLines.length > 0))
      ) {
        if (lines[i].trimStart().startsWith('>')) {
          quoteLines.push(lines[i].trimStart().replace(/^>\s?/, ''));
        } else {
          break;
        }
        i++;
      }
      tokens.push(
        createToken('blockquote_open', 'blockquote', 1, {
          markup: '>',
          map: [startLine, i],
          level,
        }),
      );
      level++;
      const innerTokens = tokenize(quoteLines.join('\n'));
      innerTokens.forEach((t) => {
        t.level += level;
      });
      tokens.push(...innerTokens);
      level--;
      tokens.push(
        createToken('blockquote_close', 'blockquote', -1, {
          markup: '>',
          level,
        }),
      );
      continue;
    }

    // Table
    if (i + 1 < lines.length && line.includes('|') && isTableSeparator(lines[i + 1])) {
      const startLine = i;
      const headerCells = parseTableRow(line);
      i++; // skip separator
      i++;

      tokens.push(createToken('table_open', 'table', 1, { map: [startLine, i], level }));

      // thead
      tokens.push(createToken('thead_open', 'thead', 1, { level: level + 1 }));
      tokens.push(createToken('tr_open', 'tr', 1, { level: level + 2 }));
      for (const cell of headerCells) {
        tokens.push(createToken('th_open', 'th', 1, { level: level + 3 }));
        tokens.push(
          createToken('inline', '', 0, {
            content: cell,
            children: tokenizeInline(cell),
            level: level + 4,
          }),
        );
        tokens.push(createToken('th_close', 'th', -1, { level: level + 3 }));
      }
      tokens.push(createToken('tr_close', 'tr', -1, { level: level + 2 }));
      tokens.push(createToken('thead_close', 'thead', -1, { level: level + 1 }));

      // tbody
      tokens.push(createToken('tbody_open', 'tbody', 1, { level: level + 1 }));
      while (i < lines.length && lines[i].includes('|') && lines[i].trim() !== '') {
        const cells = parseTableRow(lines[i]);
        tokens.push(createToken('tr_open', 'tr', 1, { level: level + 2 }));
        for (const cell of cells) {
          tokens.push(createToken('td_open', 'td', 1, { level: level + 3 }));
          tokens.push(
            createToken('inline', '', 0, {
              content: cell,
              children: tokenizeInline(cell),
              level: level + 4,
            }),
          );
          tokens.push(createToken('td_close', 'td', -1, { level: level + 3 }));
        }
        tokens.push(createToken('tr_close', 'tr', -1, { level: level + 2 }));
        i++;
      }
      tokens.push(createToken('tbody_close', 'tbody', -1, { level: level + 1 }));
      tokens.push(createToken('table_close', 'table', -1, { level }));
      continue;
    }

    // Unordered list: - item or * item
    if (/^(\s*)([-*])\s+/.test(line)) {
      const startLine = i;
      tokens.push(
        createToken('bullet_list_open', 'ul', 1, {
          markup: line.trim()[0],
          map: [startLine, i],
          level,
        }),
      );
      level++;
      while (i < lines.length && /^(\s*)([-*])\s+/.test(lines[i])) {
        const itemContent = lines[i].replace(/^\s*[-*]\s+/, '');
        tokens.push(
          createToken('list_item_open', 'li', 1, {
            markup: lines[i].trim()[0],
            map: [i, i + 1],
            level,
          }),
        );
        tokens.push(
          createToken('inline', '', 0, {
            content: itemContent,
            children: tokenizeInline(itemContent),
            map: [i, i + 1],
            level: level + 1,
          }),
        );
        tokens.push(createToken('list_item_close', 'li', -1, { level }));
        i++;
      }
      level--;
      tokens.push(
        createToken('bullet_list_close', 'ul', -1, {
          markup: '-',
          level,
        }),
      );
      continue;
    }

    // Ordered list: 1. item
    if (/^(\s*)\d+\.\s+/.test(line)) {
      const startLine = i;
      tokens.push(
        createToken('ordered_list_open', 'ol', 1, {
          markup: '.',
          map: [startLine, i],
          level,
        }),
      );
      level++;
      while (i < lines.length && /^(\s*)\d+\.\s+/.test(lines[i])) {
        const itemContent = lines[i].replace(/^\s*\d+\.\s+/, '');
        tokens.push(
          createToken('list_item_open', 'li', 1, {
            markup: '.',
            map: [i, i + 1],
            level,
          }),
        );
        tokens.push(
          createToken('inline', '', 0, {
            content: itemContent,
            children: tokenizeInline(itemContent),
            map: [i, i + 1],
            level: level + 1,
          }),
        );
        tokens.push(createToken('list_item_close', 'li', -1, { level }));
        i++;
      }
      level--;
      tokens.push(
        createToken('ordered_list_close', 'ol', -1, {
          markup: '.',
          level,
        }),
      );
      continue;
    }

    // Paragraph (default)
    {
      const paraLines: string[] = [];
      const startLine = i;
      while (
        i < lines.length &&
        lines[i].trim() !== '' &&
        !lines[i].match(/^#{1,6}\s/) &&
        !lines[i].match(/^([-*_])\1{2,}\s*$/) &&
        !lines[i].trimStart().startsWith('>') &&
        !lines[i].trim().startsWith('```') &&
        !/^(\s*)([-*])\s+/.test(lines[i]) &&
        !/^(\s*)\d+\.\s+/.test(lines[i]) &&
        !(lines[i].includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1]))
      ) {
        paraLines.push(lines[i]);
        i++;
      }
      if (paraLines.length > 0) {
        const content = paraLines.join('\n');
        tokens.push(
          createToken('paragraph_open', 'p', 1, {
            map: [startLine, i],
            level,
          }),
        );
        tokens.push(
          createToken('inline', '', 0, {
            content,
            children: tokenizeInline(content),
            map: [startLine, i],
            level: level + 1,
          }),
        );
        tokens.push(createToken('paragraph_close', 'p', -1, { level }));
      } else {
        i++;
      }
    }
  }

  return tokens;
}
