# Mini Luoye MD Editor — 架构设计文档

> **版本**: v1.1.0  
> **最后更新**: 2026-02-28  
> **维护者**: luoye team

---

## 1. 项目概述

### 1.1 项目背景

Markdown 编辑器是一种简洁高效的文本编辑工具，广泛应用于技术文档、博客撰写和日常记录。其轻量级语法便于快速排版，而实时预览功能提升了编辑效率。本项目旨在开发一个支持 Markdown 编写和实时预览的 Web 端编辑器，帮助用户更直观地完成内容创作。

### 1.2 核心定位

- **自研解析**：自研 Token 流式 Markdown 解析器（兼容 markdown-it Token 结构），不使用任何第三方 Markdown 解析库，可独立发布为 npm 包
- **Monorepo 解耦**：`@mini-markdown-rc/ast-parser`（核心库）与 `@mini-markdown-rc/editor`（编辑器应用）各自独立发布
- **现代 UI**：shadcn/ui 组件库 + Tailwind CSS v4 + Lucide React 图标，支持亮/暗主题（Tokyo Night 暗色主题）
- **高质量工程**：E2E 测试 + 单元测试 + 高代码覆盖率，eslint + prettier + commitlint + husky 最佳实践

### 1.3 整体布局

```
┌─────────────────────────────────────────────────────────┐
│                        工具栏 (Toolbar)                   │
│  [H1][H2][H3][B][I][S][Code][Link][Img][List][Quote]...│
├──────────────────────────┬──────────────────────────────┤
│                          │                              │
│    左侧编辑器 (Editor)    │    右侧预览区 (Preview)       │
│    Markdown 文本输入       │    实时 HTML 渲染             │
│    语法高亮显示            │    所见即所得                  │
│                          │                              │
└──────────────────────────┴──────────────────────────────┘
```

### 1.4 技术栈总览

| 层面       | 技术选型           | 版本                    | 备注                            |
| ---------- | ------------------ | ----------------------- | ------------------------------- |
| 前端框架   | React              | 19.0.0                  |                                 |
| 构建工具   | Vite               | 6.2.0                   | editor 包                       |
| CSS 框架   | Tailwind CSS       | 4.2.x                   | 通过 @tailwindcss/vite 插件集成 |
| UI 组件库  | shadcn/ui          | (CLI 3.8.x)             | new-york 风格，Radix UI + CVA   |
| 图标库     | Lucide React       | 0.575.x                 | tree-shakeable SVG 图标         |
| 包管理器   | pnpm               | 10.5.2                  | Monorepo workspace              |
| Monorepo   | Turborepo          | 2.8.12                  |                                 |
| 语言       | TypeScript         | 5.9.2                   |                                 |
| 解析器构建 | tsup               | 8.4.0                   | CJS + ESM 双格式                |
| 测试框架   | Vitest             | 3.0.0                   | 单元测试                        |
| E2E 测试   | Playwright         | 1.58.2                  | 已配置，9 个 E2E 测试           |
| 代码格式化 | Prettier           | 3.7.4                   |                                 |
| 代码检查   | ESLint             | 10.0.2                  | flat config 已配置              |
| Git 规范   | commitlint + husky | husky 9 + commitlint 20 | 已配置                          |

---

## 2. 需求规格对照

> 此章节将需求规格书的功能点映射到实现状态，作为需求完整性追踪的唯一来源。

### 2.1 基础功能（必须实现）

| 编号 | 需求                         | 状态      | 实现位置                                  |
| ---- | ---------------------------- | --------- | ----------------------------------------- |
| B-01 | 标题 `#H1` `##H2` `###H3`    | ✅ 已实现 | `tokenizer.ts` (支持 H1-H6)               |
| B-02 | 加粗 `**bold**`              | ✅ 已实现 | `tokenizer.ts`                            |
| B-03 | 斜体 `*italic*`              | ✅ 已实现 | `tokenizer.ts`                            |
| B-04 | 删除线 `--strikethrough--`   | ✅ 已实现 | `tokenizer.ts` (`--text--` 和 `~~text~~`) |
| B-05 | 无序列表 `- item` / `* item` | ✅ 已实现 | `tokenizer.ts`                            |
| B-06 | 有序列表 `1. item`           | ✅ 已实现 | `tokenizer.ts`                            |
| B-07 | 链接 `[link](url)`           | ✅ 已实现 | `tokenizer.ts`                            |
| B-08 | 图片 `![alt](url)`           | ✅ 已实现 | `tokenizer.ts`                            |
| B-09 | 引用 `>`                     | ✅ 已实现 | `tokenizer.ts`                            |
| B-10 | 水平线 `---` / `***`         | ✅ 已实现 | `tokenizer.ts`                            |
| B-11 | 表格 `\| header \|`          | ✅ 已实现 | `tokenizer.ts`                            |
| B-12 | 响应式实时预览               | ✅ 已实现 | `Preview.tsx` + `useMemo`                 |
| B-13 | 导出 PDF                     | ✅ 已实现 | `export.ts` (window.print)                |
| B-14 | 导出 HTML                    | ✅ 已实现 | `export.ts` (Blob 下载)                   |

### 2.2 扩展功能（加分项）

| 编号 | 需求                     | 状态      | 实现位置                       |
| ---- | ------------------------ | --------- | ------------------------------ |
| E-01 | 本地存储自动保存         | ✅ 已实现 | `useAutoSave` (500ms 防抖)     |
| E-02 | 主题切换 (浅色/深色)     | ✅ 已实现 | `useTheme` + CSS 变量          |
| E-03 | 键盘快捷键 (Ctrl+B/I 等) | ✅ 已实现 | `shortcuts.ts`                 |
| E-04 | 编辑器语法高亮           | ❌ 未实现 | 左侧编辑区需 Markdown 语法高亮 |
| E-05 | 嵌套表格                 | ❌ 未实现 | —                              |
| E-06 | 数学公式                 | ❌ 未实现 | —                              |
| E-07 | 拖拽上传图片             | ✅ 已实现 | `Editor.tsx` (base64)          |
| E-08 | 复制图片上传             | ✅ 已实现 | `Editor.tsx` (base64)          |
| E-09 | 生成 Markdown 分享链接   | ❌ 未实现 | —                              |

### 2.3 技术要求

| 编号 | 要求                             | 状态      | 说明                                    |
| ---- | -------------------------------- | --------- | --------------------------------------- |
| T-01 | 自研 Markdown 解析器 (Token/AST) | ✅ 已实现 | `@mini-markdown-rc/ast-parser`          |
| T-02 | 解析器独立发包 (ESM + CJS)       | ✅ 已实现 | tsup 构建双格式                         |
| T-03 | 大文本性能优化                   | ❌ 未实现 | 需增量解析 / 节流机制                   |
| T-04 | 增量解析                         | ❌ 未实现 | 可选，仅解析修改部分                    |
| T-05 | E2E 测试                         | ✅ 已实现 | Playwright 9 个 E2E 测试                |
| T-06 | 单元测试 + 高覆盖率              | ✅ 已实现 | 36 个单元测试，ast-parser 覆盖率 97.21% |
| T-07 | ESLint                           | ✅ 已配置 | eslint.config.js flat config            |
| T-08 | commitlint + husky               | ✅ 已配置 | husky pre-commit + commit-msg hooks     |

---

## 3. 仓库结构

```
luoye-md-editor/
├── packages/
│   ├── editor/                     # @mini-markdown-rc/editor
│   │   ├── src/
│   │   │   ├── components/         # 业务 UI 组件
│   │   │   │   ├── Editor.tsx      # 左侧编辑器（Markdown 输入）
│   │   │   │   ├── Preview.tsx     # 右侧预览区（HTML 渲染）
│   │   │   │   └── Toolbar.tsx     # 顶部工具栏 (shadcn Button/Tooltip)
│   │   │   ├── components/ui/      # shadcn/ui 组件
│   │   │   │   ├── button.tsx      # Button (variant/size 变体)
│   │   │   │   ├── tooltip.tsx     # Tooltip (Radix UI 原语)
│   │   │   │   ├── separator.tsx   # Separator (水平/垂直分隔)
│   │   │   │   └── toggle.tsx      # Toggle (状态切换)
│   │   │   ├── hooks/              # 自定义 Hooks
│   │   │   │   ├── useTheme.ts     # 主题管理 (.dark class)
│   │   │   │   ├── useHistory.ts   # Undo/Redo 历史栈 (防抖快照)
│   │   │   │   └── useLocalStorage.ts # 本地存储 & 自动保存
│   │   │   ├── lib/
│   │   │   │   └── utils.ts        # shadcn cn() 工具函数 (clsx + tailwind-merge)
│   │   │   ├── utils/              # 业务工具函数
│   │   │   │   ├── shortcuts.ts    # 快捷键定义与应用
│   │   │   │   └── export.ts       # HTML/PDF 导出
│   │   │   ├── styles/
│   │   │   │   └── index.css       # Tailwind + shadcn 主题 + Markdown 预览样式
│   │   │   ├── App.tsx             # 根组件，状态中枢
│   │   │   └── main.tsx            # 应用入口 (TooltipProvider)
│   │   ├── components.json         # shadcn/ui 配置
│   │   ├── index.html
│   │   ├── vite.config.ts          # Vite + Tailwind + 路径别名
│   │   └── package.json
│   │
│   └── ast-parser/                 # @mini-markdown-rc/ast-parser
│       ├── src/
│       │   ├── index.ts            # 公共导出（MarkdownParser 类）
│       │   ├── tokenizer.ts        # 词法分析器（Markdown → Token[]）
│       │   ├── renderer.ts         # HTML 渲染器（Token[] → HTML）
│       │   └── types.ts            # TypeScript 类型定义
│       ├── tsup.config.ts          # CJS + ESM 双格式构建
│       └── package.json
│
├── docs/                           # 项目文档体系
│   ├── architecture.md             # 本文件 — 架构设计
│   ├── implementation_plan.md      # 开发计划（分粒度）
│   └── active_context.md           # Agent 活跃上下文
│
├── turbo.json                      # Turborepo 任务编排
├── pnpm-workspace.yaml             # pnpm workspace 声明
├── package.json                    # 根依赖 & scripts
├── .prettierrc                     # Prettier 配置
└── .gitignore
```

---

## 4. 架构设计

### 4.1 整体架构图

```
┌──────────────────────────────────────────────────────────┐
│                  @mini-markdown-rc/editor                  │
│  ┌──────────────────────────────────────────────────────┐│
│  │                     App.tsx                           ││
│  │  ┌───────────┐ ┌────────────┐ ┌────────────────────┐ ││
│  │  │ Toolbar    │ │ Editor     │ │ Preview            │ ││
│  │  │ (快捷按钮) │ │ (文本输入) │ │ (HTML 实时渲染)     │ ││
│  │  └─────┬──────┘ └──────┬─────┘ └─────────┬──────────┘ ││
│  │        │               │                  │            ││
│  │  ┌─────▼───────────────▼──────────────────▼──────────┐││
│  │  │                State Layer (Hooks)                 │││
│  │  │  useTheme · useLocalStorage · useAutoSave          │││
│  │  └──────────────────────┬────────────────────────────┘││
│  │                         │                              ││
│  │  ┌──────────────────────▼────────────────────────────┐││
│  │  │               Utils Layer                          │││
│  │  │  shortcuts.ts · export.ts                          │││
│  │  └───────────────────────────────────────────────────┘││
│  └──────────────────────────────────────────────────────┘│
│                            │                              │
│                            ▼                              │
│  ┌──────────────────────────────────────────────────────┐│
│  │            @mini-markdown-rc/ast-parser               ││
│  │                                                       ││
│  │  Markdown Text ──▶ Tokenizer ──▶ Token[] ──▶ Renderer ──▶ HTML
│  │                                                       ││
│  │  支持引入方式：                                         ││
│  │  · import MarkdownParser from "ast-parser"   (ESM)    ││
│  │  · const MarkdownParser = require("ast-parser") (CJS) ││
│  └──────────────────────────────────────────────────────┘│
└──────────────────────────────────────────────────────────┘
```

### 4.2 包间依赖关系

```
@mini-markdown-rc/editor
    └── depends on → @mini-markdown-rc/ast-parser (workspace:*)
```

- `editor` 通过 pnpm workspace 协议引用 `ast-parser`
- Turborepo `dependsOn: ["^build"]` 确保先构建 `ast-parser` 再构建 `editor`
- `ast-parser` 零外部依赖，可独立作为 npm 包使用

### 4.3 分层架构

| 层         | 职责                     | 文件                                           |
| ---------- | ------------------------ | ---------------------------------------------- |
| **视图层** | UI 渲染、用户交互、布局  | `Editor.tsx`, `Preview.tsx`, `Toolbar.tsx`     |
| **状态层** | 应用状态、主题、持久化   | `useTheme.ts`, `useLocalStorage.ts`, `App.tsx` |
| **工具层** | 快捷键、导出等横切关注点 | `shortcuts.ts`, `export.ts`                    |
| **解析层** | Markdown → Token → HTML  | `tokenizer.ts`, `renderer.ts`, `types.ts`      |

---

## 5. 核心模块详细设计

### 5.1 Markdown 解析器（@mini-markdown-rc/ast-parser）

#### 设计目标

- 自研实现，不依赖任何第三方 Markdown 解析库
- Token 结构兼容 markdown-it 格式，便于生态对接
- 独立发包，同时支持 ESM 和 CJS 引入
- 面向大文本场景，需考虑性能优化（增量解析）

#### 两阶段流水线

```
Markdown 文本 ──▶ Tokenizer ──▶ Token[] ──▶ Renderer ──▶ HTML 字符串
```

#### Token 完整数据结构

> 兼容 markdown-it Token 规范，以下为需求规格中要求的完整结构：

```typescript
interface Token {
  type: string; // Token 类型 (如 "heading_open", "inline", "text")
  tag: string; // 对应 HTML 标签 (如 "h1", "p", "")
  attrs: [string, string][] | null; // HTML 属性 (如 [["class","line"],["data-line","0"]])
  map: [number, number] | null; // 源码行号映射 [startLine, endLine]
  nesting: 1 | 0 | -1; // 1=开标签, -1=闭标签, 0=自闭合
  level: number; // 嵌套深度
  children: Token[] | null; // 行内子 Token (仅 type="inline" 时有值)
  content: string; // 文本内容
  markup: string; // 原始 Markdown 标记 (如 "#", "**")
  info: string; // 附加信息 (如代码块语言标识)
  meta: any | null; // 插件可用的元数据
  block: boolean; // 是否为块级元素
  hidden: boolean; // 渲染时是否隐藏
}
```

**Token 示例 — `# Title` 解析结果：**

```json
[
  {
    "type": "heading_open",
    "tag": "h1",
    "attrs": [
      ["class", "line"],
      ["data-line", "0"]
    ],
    "map": [0, 1],
    "nesting": 1,
    "level": 0,
    "children": null,
    "content": "",
    "markup": "#",
    "info": "",
    "meta": null,
    "block": true,
    "hidden": false
  },
  {
    "type": "inline",
    "tag": "",
    "attrs": null,
    "map": [0, 1],
    "nesting": 0,
    "level": 1,
    "children": [
      {
        "type": "text",
        "tag": "",
        "attrs": null,
        "map": null,
        "nesting": 0,
        "level": 0,
        "children": null,
        "content": "Title",
        "markup": "",
        "info": "",
        "meta": null,
        "block": false,
        "hidden": false
      }
    ],
    "content": "Title",
    "markup": "",
    "info": "",
    "meta": null,
    "block": true,
    "hidden": false
  },
  {
    "type": "heading_close",
    "tag": "h1",
    "attrs": null,
    "map": null,
    "nesting": -1,
    "level": 0,
    "children": null,
    "content": "",
    "markup": "#",
    "info": "",
    "meta": null,
    "block": true,
    "hidden": false
  }
]
```

#### 支持的 Markdown 语法

| 类别              | 语法     | 标记                     | 状态 |
| ----------------- | -------- | ------------------------ | ---- |
| **块级 — 基础**   | 标题     | `# H1` `## H2` `### H3`  | ✅   |
|                   | 代码块   | ` ```language `          | ✅   |
|                   | 引用     | `> text`                 | ✅   |
|                   | 无序列表 | `- item` 或 `* item`     | ✅   |
|                   | 有序列表 | `1. item`                | ✅   |
|                   | 表格     | `\| header \| header \|` | ✅   |
|                   | 水平线   | `---` 或 `***`           | ✅   |
|                   | 段落     | (默认块级)               | ✅   |
| **行内 — 基础**   | 加粗     | `**text**`               | ✅   |
|                   | 斜体     | `*text*`                 | ✅   |
|                   | 删除线   | `--text--` 或 `~~text~~` | ✅   |
|                   | 行内代码 | `` `code` ``             | ✅   |
|                   | 链接     | `[text](url)`            | ✅   |
|                   | 图片     | `![alt](url)`            | ✅   |
|                   | 转义字符 | `\`                      | ✅   |
| **扩展 — 待实现** | 嵌套表格 | —                        | ❌   |
|                   | 数学公式 | `$inline$` `$$block$$`   | ❌   |
|                   | 任务列表 | `- [ ]` / `- [x]`        | ❌   |
|                   | 表格对齐 | `:---` `:---:` `---:`    | ❌   |

### 5.2 编辑器应用（@mini-markdown-rc/editor）

#### 组件职责

**App.tsx — 状态中枢**

- 持有 `content` 状态（Markdown 文本）
- 持有 `textareaRef`（编辑器 DOM 引用）
- 协调子组件间的数据流
- 触发自动保存

**Editor.tsx — 左侧编辑器**

- 受控 `<textarea>` 组件
- 拦截键盘事件，分发给快捷键系统（含 Ctrl+Z 撤销 / Ctrl+Shift+Z、Ctrl+Y 重做）
- 处理图片粘贴/拖拽（FileReader → base64 data URL）
- **待实现**：Markdown 语法高亮显示

**Preview.tsx — 右侧预览区**

- 调用 `MarkdownParser.render(content)` 获取 HTML
- 使用 `useMemo` 缓存渲染结果，避免不必要的重新解析
- 通过 `dangerouslySetInnerHTML` 注入 HTML
- 实时响应编辑器变化

**Toolbar.tsx — 工具栏**

- 声明式按钮配置数组
- 格式化操作通过 `insertAtCursor` 工具函数写入 textarea
- Undo/Redo 按钮（带 `disabled` 状态反馈）
- 导出操作代理到 `export.ts`

#### 数据流

```
用户输入
  │
  ▼
Editor (onChange) ──▶ App (useHistory.setValue) ──┬──▶ Preview (MarkdownParser.render)
                                                 │
              Ctrl+Z / Ctrl+Shift+Z ──▶ useHistory (undo/redo)
                                                 │
                                                 ▼
                                           useAutoSave ──▶ localStorage
```

### 5.3 状态管理

项目使用纯 React Hooks 管理状态，无外部状态库：

| Hook              | 职责                             | 持久化目标                              |
| ----------------- | -------------------------------- | --------------------------------------- |
| `useHistory`      | Markdown 内容 + Undo/Redo 历史栈 | 内存（通过 useAutoSave → localStorage） |
| `useTheme`        | 主题状态 (light/dark)            | localStorage (`md-editor-theme`)        |
| `useLocalStorage` | 通用 localStorage 封装           | localStorage                            |
| `useAutoSave`     | 500ms 防抖自动保存               | localStorage (`md-editor-content`)      |

### 5.4 主题系统

```
useTheme hook
  │
  ├── 检测系统偏好 (prefers-color-scheme)
  ├── 读取 localStorage 缓存
  └── 设置 document 的 data-theme 属性
         │
         ▼
CSS 变量响应 [data-theme="light"] / [data-theme="dark"]
```

主要 CSS 变量：`--bg-primary`, `--bg-secondary`, `--text-primary`, `--text-secondary`, `--border-color`, `--accent-color`, `--code-bg` 等。

### 5.5 快捷键系统

| 快捷键       | 功能     | 标记          |
| ------------ | -------- | ------------- |
| Ctrl+Z       | 撤销     | —             |
| Ctrl+Shift+Z | 重做     | —             |
| Ctrl+Y       | 重做     | —             |
| Ctrl+B       | 加粗     | `**text**`    |
| Ctrl+I       | 斜体     | `*text*`      |
| Ctrl+D       | 删除线   | `~~text~~`    |
| Ctrl+K       | 链接     | `[text](url)` |
| Ctrl+E       | 行内代码 | `` `code` ``  |

实现方式：`Editor.tsx` 在 `onKeyDown` 中优先处理 Undo/Redo（调用 `useHistory` 的 `undo`/`redo`），再匹配 `SHORTCUTS` 数组调用 `applyShortcut()`。

### 5.6 导出功能

- **HTML 导出**：生成完整 HTML 文档（含内联样式），通过 Blob + URL.createObjectURL 触发下载
- **PDF 导出**：在新窗口中打开渲染后的 HTML，调用 `window.print()` 触发浏览器打印对话框

### 5.7 图片支持

- **粘贴图片**：监听 `paste` 事件，通过 FileReader 转为 base64 data URL 插入
- **拖拽图片**：监听 `drop` 事件，同上处理

---

## 6. 构建与工具链

### 6.1 Turborepo 任务编排

```jsonc
{
  "build": { "dependsOn": ["^build"] },
  "dev": { "persistent": true },
  "lint": { "dependsOn": ["^build"] },
  "check-types": { "dependsOn": ["^build"] },
  "test": { "dependsOn": ["build"] },
}
```

### 6.2 构建产物

| 包         | 构建工具 | 输出                                                                 |
| ---------- | -------- | -------------------------------------------------------------------- |
| ast-parser | tsup     | `dist/` — CJS (`index.cjs`) + ESM (`index.js`) + `.d.ts` + sourcemap |
| editor     | Vite     | `dist/` — 静态 HTML/JS/CSS                                           |

### 6.3 代码质量工具链

| 工具        | 用途                | 状态      |
| ----------- | ------------------- | --------- |
| Prettier    | 代码格式化          | ✅ 已配置 |
| ESLint      | 代码静态检查        | ✅ 已配置 |
| commitlint  | Git commit 消息规范 | ✅ 已配置 |
| husky       | Git hooks 管理      | ✅ 已配置 |
| lint-staged | 暂存区文件 lint     | ✅ 已配置 |

### 6.4 测试策略

| 层级     | 工具                           | 覆盖范围                                       | 状态                        |
| -------- | ------------------------------ | ---------------------------------------------- | --------------------------- |
| 单元测试 | Vitest                         | ast-parser (tokenizer, renderer), hooks, utils | ✅ 40 个测试，覆盖率 97.21% |
| 组件测试 | Vitest + React Testing Library | Editor, Preview, Toolbar                       | ❌ 待编写                   |
| E2E 测试 | Playwright                     | 完整用户流程                                   | ✅ 9 个测试通过             |

**覆盖率目标**：核心解析器 ≥ 90%，编辑器组件 ≥ 70%，整体 ≥ 80%

### 6.5 开发命令

```bash
pnpm dev          # 启动所有包的开发模式（端口 3000）
pnpm build        # 构建所有包
pnpm lint         # 代码检查 (Prettier + ESLint)
pnpm check-types  # TypeScript 类型检查
pnpm test         # 运行测试
```

---

## 7. 性能设计

> 需求规格要求：针对大文本量实时解析场景，设计高效的解析和渲染机制，避免卡顿。

### 7.1 当前方案

- `useMemo` 缓存 Preview 渲染结果，避免无关 re-render 触发重新解析
- `useAutoSave` 使用 500ms 防抖，减少 localStorage 写入频率

### 7.2 待实现优化

| 策略           | 描述                                                      | 优先级 |
| -------------- | --------------------------------------------------------- | ------ |
| **增量解析**   | 仅重新解析修改部分的 Token，而非全文重新 tokenize         | 高     |
| **渲染节流**   | 高频输入时对 Preview 渲染做 requestAnimationFrame 节流    | 中     |
| **虚拟滚动**   | 长文档 Preview 区域使用虚拟滚动，仅渲染可视区域 DOM       | 中     |
| **Web Worker** | 将 tokenize + render 计算移至 Worker 线程，避免阻塞主线程 | 低     |

---

## 8. 设计决策与权衡

### 8.1 自研解析器 vs 使用成熟库

**选择**：自研（项目硬性要求）  
**原因**：技术要求明确规定「不使用第三方库，自行实现 Markdown 语法解析器」  
**权衡**：功能不如 markdown-it/remark 丰富，需逐步扩展语法支持

### 8.2 Token 结构兼容 markdown-it

**选择**：Token 字段设计对齐 markdown-it 规范  
**原因**：需求规格中给出的示例 Token 结构包含 `map`, `info`, `meta`, `hidden` 等字段，与 markdown-it 一致  
**权衡**：增加了 Token 结构复杂度，但利于后续对接生态工具

### 8.3 纯 Hooks 状态管理 vs 状态库

**选择**：纯 React Hooks  
**原因**：应用规模小，状态简单，无需引入额外复杂度  
**权衡**：如后续增加多文件管理等功能，可能需要引入 Zustand

### 8.4 CSS 变量主题 vs CSS-in-JS

**选择**：原生 CSS 变量  
**原因**：性能好、无运行时开销、浏览器原生支持  
**权衡**：主题扩展需手动维护变量一致性

### 8.5 localStorage 持久化 vs IndexedDB

**选择**：当前使用 localStorage  
**原因**：实现简单，满足单文件场景  
**权衡**：base64 图片可能导致 5MB 上限溢出；多文件场景需迁移至 IndexedDB

---

## 9. 已知局限与技术债

| 编号 | 问题                             | 来源           | 影响                                   | 优先级                                        |
| ---- | -------------------------------- | -------------- | -------------------------------------- | --------------------------------------------- |
| L-01 | 编辑器无语法高亮                 | 需求 E-04      | 需求缺失                               | **高**                                        |
| L-02 | 无 ESLint 配置                   | 需求 T-07      | 代码质量                               | ✅ 已解决                                     |
| L-03 | 无 commitlint + husky            | 需求 T-08      | 工程规范                               | ✅ 已解决                                     |
| L-04 | 无测试覆盖                       | 需求 T-05/T-06 | 质量保障                               | ✅ 已解决（ast-parser 97.21% 覆盖率 + 9 E2E） |
| L-05 | 无增量解析                       | 需求 T-03/T-04 | 大文本性能                             | **高**                                        |
| L-06 | Token 缺少部分字段               | 需求 T-01      | `map`, `info`, `meta`, `hidden` 需补全 | **高**                                        |
| L-07 | 不支持数学公式                   | 需求 E-06      | 功能缺失                               | 中                                            |
| L-08 | 不支持嵌套表格                   | 需求 E-05      | 功能缺失                               | 中                                            |
| L-09 | 无分享链接生成                   | 需求 E-09      | 功能缺失                               | 中                                            |
| L-10 | 无错误边界                       | —              | 稳定性                                 | 中                                            |
| L-11 | base64 图片可能溢出 localStorage | —              | 数据安全                               | 中                                            |
| L-12 | PDF 导出依赖浏览器打印           | —              | 功能完整性                             | 低                                            |

---

## 附录 A：关键文件索引

| 文件路径                                       | 职责                                |
| ---------------------------------------------- | ----------------------------------- |
| `packages/ast-parser/src/types.ts`             | Token/AST 类型定义                  |
| `packages/ast-parser/src/tokenizer.ts`         | Markdown 词法分析（文本 → Token[]） |
| `packages/ast-parser/src/renderer.ts`          | HTML 渲染（Token[] → HTML）         |
| `packages/ast-parser/src/index.ts`             | 解析器公共 API (MarkdownParser 类)  |
| `packages/ast-parser/tsup.config.ts`           | 构建配置 (CJS + ESM)                |
| `packages/editor/src/App.tsx`                  | 应用根组件 & 状态中枢               |
| `packages/editor/src/components/Editor.tsx`    | 左侧编辑器组件                      |
| `packages/editor/src/components/Preview.tsx`   | 右侧预览组件                        |
| `packages/editor/src/components/Toolbar.tsx`   | 工具栏组件                          |
| `packages/editor/src/hooks/useTheme.ts`        | 主题管理 Hook                       |
| `packages/editor/src/hooks/useHistory.ts`      | Undo/Redo 历史栈 Hook               |
| `packages/editor/src/hooks/useLocalStorage.ts` | 本地存储 + 自动保存 Hook            |
| `packages/editor/src/utils/shortcuts.ts`       | 快捷键系统                          |
| `packages/editor/src/utils/export.ts`          | 导出功能 (HTML/PDF)                 |
| `packages/editor/src/styles/index.css`         | 全局样式 & CSS 变量主题             |

## 附录 B：需求规格原文摘要

> 完整需求规格请参见项目需求文档，此处仅摘录关键约束。

- **技术栈硬约束**：React + TypeScript + pnpm Monorepo
- **解析器硬约束**：自研实现、Token/AST 结构兼容 markdown-it、独立发包 ESM+CJS
- **质量硬约束**：E2E 测试 + 单元测试 + 高代码覆盖率 + eslint + prettier + commitlint + husky
- **性能要求**：大文本不卡顿、可选增量解析
