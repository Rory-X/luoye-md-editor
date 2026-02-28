import type { Token, ParserOptions } from './types';

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderAttrs(attrs: [string, string][] | null): string {
  if (!attrs || attrs.length === 0) return '';
  return attrs.map(([key, value]) => ` ${key}="${escapeHtml(value)}"`).join('');
}

function renderInlineTokens(tokens: Token[]): string {
  let result = '';
  for (const token of tokens) {
    switch (token.type) {
      case 'text':
        result += escapeHtml(token.content);
        break;
      case 'code_inline':
        result += `<code>${escapeHtml(token.content)}</code>`;
        break;
      case 'strong_open':
        result += '<strong>';
        break;
      case 'strong_close':
        result += '</strong>';
        break;
      case 'em_open':
        result += '<em>';
        break;
      case 'em_close':
        result += '</em>';
        break;
      case 's_open':
        result += '<s>';
        break;
      case 's_close':
        result += '</s>';
        break;
      case 'link_open':
        result += `<a${renderAttrs(token.attrs)}>`;
        break;
      case 'link_close':
        result += '</a>';
        break;
      case 'image':
        result += `<img${renderAttrs(token.attrs)} />`;
        break;
      case 'softbreak':
        result += '\n';
        break;
      default:
        result += escapeHtml(token.content);
    }
  }
  return result;
}

export function render(tokens: Token[], _options: ParserOptions = {}): string {
  let result = '';

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];

    switch (token.type) {
      case 'heading_open':
      case 'paragraph_open':
      case 'blockquote_open':
      case 'bullet_list_open':
      case 'ordered_list_open':
      case 'list_item_open':
      case 'table_open':
      case 'thead_open':
      case 'tbody_open':
      case 'tr_open':
      case 'th_open':
      case 'td_open':
        result += `<${token.tag}${renderAttrs(token.attrs)}>`;
        break;

      case 'heading_close':
      case 'paragraph_close':
      case 'blockquote_close':
      case 'bullet_list_close':
      case 'ordered_list_close':
      case 'list_item_close':
      case 'table_close':
      case 'thead_close':
      case 'tbody_close':
      case 'tr_close':
      case 'th_close':
      case 'td_close':
        result += `</${token.tag}>\n`;
        break;

      case 'inline':
        if (token.children && token.children.length > 0) {
          result += renderInlineTokens(token.children);
        } else {
          result += escapeHtml(token.content);
        }
        break;

      case 'fence': {
        const langClass = token.info ? ` class="language-${escapeHtml(token.info)}"` : '';
        result += `<pre><code${langClass}>${escapeHtml(token.content)}</code></pre>\n`;
        break;
      }

      case 'hr':
        result += '<hr />\n';
        break;

      default:
        break;
    }
  }

  return result;
}
