export interface Token {
  type: string;
  tag: string;
  attrs: [string, string][] | null;
  map: [number, number] | null;
  nesting: 1 | 0 | -1;
  level: number;
  children: Token[] | null;
  content: string;
  markup: string;
  info: string;
  meta: unknown;
  block: boolean;
  hidden: boolean;
}

export interface ASTNode {
  type: string;
  tag?: string;
  attrs?: Record<string, string>;
  children?: ASTNode[];
  content?: string;
  raw?: string;
}

export interface ParserOptions {
  html?: boolean;
  breaks?: boolean;
}

export type RenderRule = (tokens: Token[], idx: number) => string;
