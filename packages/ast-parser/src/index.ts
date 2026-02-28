import { tokenize } from './tokenizer';
import { render } from './renderer';
import type { Token, ParserOptions } from './types';

export class MarkdownParser {
  readonly options: ParserOptions;

  constructor(options: ParserOptions = {}) {
    this.options = { html: true, breaks: false, ...options };
  }

  parse(src: string): Token[] {
    return tokenize(src);
  }

  render(src: string): string {
    const tokens = this.parse(src);
    return render(tokens, this.options);
  }

  tokenize(src: string): Token[] {
    return this.parse(src);
  }
}

export { tokenize } from './tokenizer';
export { render } from './renderer';
export type { Token, ASTNode, ParserOptions, RenderRule } from './types';
export default MarkdownParser;
