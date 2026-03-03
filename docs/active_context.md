# Mini Luoye MD Editor — 活跃上下文

> **用途**: 每次 Agent 运行结束后更新此文件，使下一个 Agent（或切换对话/模型后）能快速接手项目。  
> **更新规则**: 每次修改代码后，必须更新本文件对应章节。  
> **最后更新**: 2026-02-28

---

## 1. 当前项目状态

### 1.1 总体进度

- **阶段**: M0~M1 已完成，M2（工程规范）已完成，M3（测试体系）大部分完成，M4/M5 待开发
- **可运行**: 是 — `pnpm dev` 启动开发服务器，端口 3000
- **构建状态**: 正常 — `pnpm build` 可成功构建（ast-parser: ESM + CJS 双格式）
- **测试状态**: ✅ ast-parser 40 个单元测试通过，覆盖率 97.21%；Playwright 9 个 E2E 测试通过
- **代码规范**: ✅ ESLint (flat config) + Prettier + commitlint + husky + lint-staged 全部配置完成
- **TypeScript**: ✅ 两个包 `tsc --noEmit` 零错误

### 1.2 需求完成度速览

| 分类                 | 总计 | 已完成 | 未完成 | 完成率 |
| -------------------- | ---- | ------ | ------ | ------ |
| 基础功能 (B-01~B-14) | 14   | **14** | 0      | 100%   |
| 扩展功能 (E-01~E-09) | 9    | **5**  | 4      | 56%    |
| 技术要求 (T-01~T-08) | 8    | **6**  | 2      | 75%    |

**未完成关键项**：

| 编号 | 需求             | 差距                           | 计划里程碑 |
| ---- | ---------------- | ------------------------------ | ---------- |
| T-03 | 大文本性能优化   | 未做渲染节流/增量解析          | M4.2       |
| T-04 | 增量解析（可选） | 未实现                         | M4.3       |
| E-04 | 编辑器语法高亮   | 左侧编辑区无 Markdown 语法高亮 | M5.1       |
| E-05 | 嵌套表格         | 未实现                         | M5.3       |
| E-06 | 数学公式         | 未实现                         | M5.2       |
| E-09 | 分享链接         | 未实现                         | M5.4       |

**已完成但文档之前未记录的项**（本次审计发现）：

| 编号 | 需求                | 实现细节                                                                       |
| ---- | ------------------- | ------------------------------------------------------------------------------ |
| T-05 | E2E 测试            | Playwright 选型，9 个 E2E 测试覆盖核心流程                                     |
| T-06 | 单元测试 + 高覆盖率 | ast-parser 36 个测试，覆盖率 97.21%（Stmts），@vitest/coverage-v8 已配置       |
| T-07 | ESLint              | eslint.config.js flat config + typescript-eslint + react-hooks + react-refresh |
| T-08 | commitlint + husky  | husky (pre-commit: lint-staged, commit-msg: commitlint)                        |

### 1.3 最近变更

| 日期       | 变更内容                                                      | 涉及文件                                                               | Agent/操作者 |
| ---------- | ------------------------------------------------------------- | ---------------------------------------------------------------------- | ------------ |
| 2026-02-28 | 创建项目文档体系                                              | `docs/*.md`                                                            | 初始化       |
| 2026-02-28 | 根据需求规格优化文档体系                                      | `docs/*.md`                                                            | 文档优化     |
| 2026-02-28 | 项目名改为 mini-luoye-md，清理默认 turbo 模板                 | `package.json`, 删除 `apps/` 默认包                                    | Agent        |
| 2026-02-28 | 转换为 pnpm monorepo，创建 ast-parser + editor 包             | `pnpm-workspace.yaml`, `packages/` 全部文件                            | Agent        |
| 2026-02-28 | 实现完整 Markdown 解析器                                      | `packages/ast-parser/src/*`                                            | Agent        |
| 2026-02-28 | 实现 React 编辑器（三栏布局、主题、快捷键、导出、拖拽上传）   | `packages/editor/src/*`                                                | Agent        |
| 2026-02-28 | 配置 ESLint + commitlint + husky + lint-staged                | `eslint.config.js`, `commitlint.config.js`, `.husky/*`, `package.json` | Agent        |
| 2026-02-28 | 编写 ast-parser 单元测试（36 个，覆盖率 97.21%）              | `packages/ast-parser/src/__tests__/*`                                  | Agent        |
| 2026-02-28 | 选型 Playwright，编写 9 个 E2E 测试                           | `packages/editor/e2e/*`, `playwright.config.ts`                        | Agent        |
| 2026-02-28 | 修复 IDE 报红：添加 vite-env.d.ts、tsconfig paths、未使用变量 | `vite-env.d.ts`, `tsconfig.json`, `index.ts`, `renderer.ts`            | Agent        |
| 2026-02-28 | 文档审计：识别 7 处偏差，更新 active_context.md               | `docs/active_context.md`                                               | Agent        |
| 2026-02-28 | 集成 Lucide React 图标库，替换工具栏文本/emoji 图标           | `Toolbar.tsx`, `package.json`                                          | Agent        |
| 2026-02-28 | 创建自定义 SVG favicon                                        | `public/favicon.svg`, `index.html`                                     | Agent        |
| 2026-02-28 | 集成 shadcn/ui + Tailwind CSS v4，全面重构编辑器 UI           | 详见下方说明                                                           | Agent        |
| 2026-02-28 | 修复 tokenizer 死循环 Bug（`## ` 等不完整标题导致页面卡死）   | `tokenizer.ts`, `tokenizer.test.ts`                                    | Agent        |
| 2026-02-28 | 实现 Undo/Redo 功能（useHistory hook + 工具栏按钮 + 快捷键）  | `useHistory.ts`, `App.tsx`, `Toolbar.tsx`, `Editor.tsx`                | Agent        |

**shadcn/ui 集成详情** (2026-02-28):

- 安装 Tailwind CSS v4 (`tailwindcss`, `@tailwindcss/vite`) 和 `@types/node`
- 配置 `@/*` 路径别名 (`tsconfig.json`, `tsconfig.app.json`, `vite.config.ts`)
- 初始化 shadcn/ui (`npx shadcn@latest init`，new-york 风格，neutral 基色)
- 添加 shadcn 组件：`Button`, `Tooltip`, `Separator`, `Toggle`
- 主题系统从 `data-theme` 属性迁移到 `.dark` class (shadcn 标准)
- 自定义 Tokyo Night 暗色主题 (oklch 色彩空间)
- Toolbar 使用 shadcn `Button(ghost, icon-sm)` + `Tooltip` + `Separator`
- 所有布局 CSS 迁移到 Tailwind 工具类
- Markdown 预览样式保留为自定义 CSS，使用 shadcn 兼容的 CSS 变量
- E2E 测试选择器更新为 `aria-label` (改善可访问性)
- Vitest 配置排除 `e2e/` 目录，添加 `passWithNoTests`

---

## 2. 当前工作焦点

### 最近完成

- Undo/Redo 功能：`useHistory` hook（防抖 300ms 快照 + 最大 100 步历史栈）
- 工具栏新增 Undo/Redo 按钮（Lucide `Undo2`/`Redo2` 图标，禁用态反馈）
- 快捷键支持 Ctrl+Z 撤销、Ctrl+Shift+Z / Ctrl+Y 重做
- 修复 tokenizer 死循环 Bug（不完整标题 `## ` 导致页面卡死）

### 下一步优先事项（推荐执行顺序）

1. **M3.2 editor 组件测试** — 安装 React Testing Library，编写 Editor/Preview/Toolbar 组件测试
2. **M4.1 Token attrs 补全** — heading 等 Token 补充 `class`/`data-line` 属性，对齐需求规格示例
3. **M4.2 性能优化** — Preview 渲染节流 (requestAnimationFrame)，大文本基准测试
4. **M5.1 编辑器语法高亮** — 选型 CodeMirror 6 或自研 overlay 方案
5. **M4.4 错误边界** — 添加 React Error Boundary

> 详见 [implementation_plan.md §五 优先级排序](./implementation_plan.md)

---

## 3. 关键技术决策记录

| 决策         | 选择                                    | 原因                                         | 日期       |
| ------------ | --------------------------------------- | -------------------------------------------- | ---------- |
| 解析器方案   | 自研 Token 流式解析器                   | 需求硬性要求：不使用第三方库                 | 项目初始化 |
| Token 结构   | 兼容 markdown-it 格式                   | 需求规格示例 Token 包含 map/info/meta/hidden | 项目初始化 |
| 解析器发包   | tsup (CJS + ESM)                        | 需求要求同时支持 import 和 require           | 项目初始化 |
| 状态管理     | 纯 React Hooks + useHistory             | 应用规模小，无需引入库；自研 undo/redo       | 项目初始化 |
| 持久化       | localStorage                            | 纯前端、无后端                               | 项目初始化 |
| 构建工具     | Vite (editor) + tsup (parser)           | 各自适配使用场景                             | 项目初始化 |
| Monorepo     | pnpm workspace + Turborepo              | 需求要求 pnpm + monorepo                     | 项目初始化 |
| E2E 测试     | **Playwright**                          | 轻量、速度快、官方维护                       | 2026-02-28 |
| 单元测试     | **Vitest + @vitest/coverage-v8**        | 与 Vite 生态统一，覆盖率报告                 | 2026-02-28 |
| ESLint       | **flat config (eslint.config.js)**      | ESLint 9+ 推荐方式                           | 2026-02-28 |
| Git hooks    | **husky + lint-staged + commitlint**    | 业界标准方案                                 | 2026-02-28 |
| IDE 类型解析 | **tsconfig paths 指向 ast-parser 源码** | 开发时无需先 build 即可获得类型提示          | 2026-02-28 |
| 图标库       | **Lucide React**                        | 轻量、tree-shakeable、shadcn 推荐            | 2026-02-28 |
| UI 组件库    | **shadcn/ui (new-york 风格)**           | 可定制、基于 Radix UI 原语、Tailwind 驱动    | 2026-02-28 |
| CSS 框架     | **Tailwind CSS v4 + @tailwindcss/vite** | 原子化 CSS、与 shadcn 深度集成               | 2026-02-28 |
| 主题方案     | **`.dark` class + oklch 色彩空间**      | shadcn 标准方式，Tokyo Night 暗色主题        | 2026-02-28 |

---

## 4. 已知问题与注意事项

### 4.1 活跃 Bug

- 暂无已知 Bug

### 4.2 技术债（按优先级排列）

**高优先级（需求规格缺失项）**：

- [ ] **Token attrs 不完整** — heading 缺少 `class`/`data-line` 属性，与需求规格示例不完全一致
- [ ] **无增量解析** — 需求 T-03/T-04 要求大文本性能优化
- [ ] **编辑器无语法高亮** — 需求 E-04 的扩展功能

**中优先级**：

- [ ] **editor 组件测试缺失** — 无 React Testing Library 组件级测试
- [ ] **无错误边界** — 解析异常会导致整个应用白屏
- [ ] **base64 图片风险** — 粘贴大图可能溢出 localStorage 5MB 限制
- [ ] **表格对齐语法** — 不支持 `:---`, `:---:`, `---:` 对齐标记

**低优先级**：

- [ ] **PDF 导出不完善** — 依赖 `window.print()`，非真正的 PDF 生成
- [ ] **数学公式/嵌套表格/分享链接** — 扩展需求未实现

**已解决的技术债**（本次审计确认）：

- [x] ~~ESLint 未配置~~ — 已通过 eslint.config.js flat config 配置
- [x] ~~commitlint + husky 未配置~~ — 已配置 husky pre-commit + commit-msg hooks
- [x] ~~零测试覆盖~~ — ast-parser 36 测试 97.21% 覆盖率 + 9 个 E2E 测试
- [x] ~~IDE 报红~~ — 添加 vite-env.d.ts、tsconfig paths 映射、修复未使用变量

### 4.3 开发注意

- 修改 `ast-parser` 源码后，editor 的 IDE 类型提示通过 tsconfig paths **直接解析源码**，无需先 build
- 运行时仍需先 `pnpm build`（或 `pnpm dev` 由 Turbo 自动处理）
- CSS 变量在 `packages/editor/src/styles/index.css` 中统一管理
- 快捷键定义在 `packages/editor/src/utils/shortcuts.ts` 的 `SHORTCUTS` 数组
- Undo/Redo 快捷键 (Ctrl+Z / Ctrl+Shift+Z / Ctrl+Y) 在 `Editor.tsx` 的 `handleKeyDown` 中直接处理
- Token 类型定义在 `packages/ast-parser/src/types.ts`
- 删除线语法需同时支持 `--text--`（需求规格）和 `~~text~~`（通用 Markdown）
- 单元测试命令：`pnpm --filter @mini-markdown-rc/ast-parser test -- --coverage`
- E2E 测试命令：`cd packages/editor && npx playwright test`

---

## 5. 架构快速导航

> 详见 [architecture.md](./architecture.md)

### 5.1 仓库结构速查

```
packages/
  editor/         → @mini-markdown-rc/editor (React 编辑器, Vite + Tailwind + shadcn)
    src/
      App.tsx             → 根组件 & 状态中枢
      components/         → Editor(左侧编辑), Preview(右侧预览), Toolbar(工具栏)
      components/ui/      → shadcn/ui 组件 (Button, Tooltip, Separator, Toggle)
      hooks/              → useTheme, useLocalStorage, useAutoSave, useHistory (undo/redo)
      lib/utils.ts        → shadcn cn() 工具函数
      utils/              → shortcuts, export
      styles/index.css    → Tailwind + shadcn 主题变量 + Markdown 预览样式
      vite-env.d.ts       → Vite 类型声明（CSS 导入等）
    e2e/
      editor.spec.ts      → Playwright E2E 测试（9 个用例）
    components.json       → shadcn/ui 配置
    playwright.config.ts  → Playwright 配置
  ast-parser/     → @mini-markdown-rc/ast-parser (Markdown 解析器, tsup)
    src/
      tokenizer.ts        → 词法分析 (Markdown → Token[])
      renderer.ts         → HTML 渲染 (Token[] → HTML)
      types.ts            → Token/AST 类型定义
      index.ts            → 公共 API (MarkdownParser 类)
      __tests__/          → 单元测试（36 个用例，覆盖率 97.21%）
        tokenizer.test.ts → Tokenizer 测试（20 个）
        renderer.test.ts  → Renderer 测试（16 个）
```

### 5.2 数据流速查

```
用户输入 → Editor (onChange) → App (useHistory.setValue) → Preview (MarkdownParser.render)
                                     ↓                      ↑
                               useAutoSave → localStorage   useHistory (undo/redo 历史栈)
```

### 5.3 关键入口点

| 场景                | 从哪里开始                                                     |
| ------------------- | -------------------------------------------------------------- |
| 修改编辑器交互      | `packages/editor/src/components/Editor.tsx`                    |
| 修改预览渲染        | `packages/editor/src/components/Preview.tsx`                   |
| 添加工具栏按钮      | `packages/editor/src/components/Toolbar.tsx` 的 `buttons` 数组 |
| 添加快捷键          | `packages/editor/src/utils/shortcuts.ts` 的 `SHORTCUTS` 数组   |
| 修改 Markdown 解析  | `packages/ast-parser/src/tokenizer.ts`                         |
| 修改 HTML 渲染规则  | `packages/ast-parser/src/renderer.ts`                          |
| 修改 Token 类型定义 | `packages/ast-parser/src/types.ts`                             |
| 修改主题/样式       | `packages/editor/src/styles/index.css`                         |
| 修改自动保存        | `packages/editor/src/hooks/useLocalStorage.ts`                 |
| 配置 ESLint         | 根目录 `eslint.config.js`                                      |
| 配置 husky hooks    | `.husky/pre-commit`, `.husky/commit-msg`                       |
| 编写解析器测试      | `packages/ast-parser/src/__tests__/`                           |
| 编写 E2E 测试       | `packages/editor/e2e/`                                         |
| 编写组件测试        | `packages/editor/src/__tests__/`（待创建）                     |

---

## 6. 环境与命令速查

```bash
# 安装依赖
pnpm install

# 开发模式（端口 3000，自动打开浏览器）
pnpm dev

# 构建所有包
pnpm build

# 类型检查
pnpm check-types

# 代码格式化检查
pnpm lint

# 运行单元测试
pnpm test

# ast-parser 单元测试 + 覆盖率
pnpm --filter @mini-markdown-rc/ast-parser test -- --coverage

# E2E 测试
cd packages/editor && npx playwright test

# 格式化代码
pnpm format
```

### 环境要求

- Node.js >= 18 (当前 v22.14.0)
- pnpm >= 10.5.2

---

## 7. 文档维护规范

### 本文件 (active_context.md) 的更新时机

每次 Agent 运行完成修改后，**必须**更新以下章节：

1. **§1.2 需求完成度速览** — 更新完成率和未完成关键项
2. **§1.3 最近变更** — 追加一行记录（日期、变更内容、涉及文件、操作者）
3. **§2 当前工作焦点** — 更新「正在进行」和「下一步优先事项」
4. **§4.1 活跃 Bug** — 如发现新 Bug 则追加；修复后标记为已解决
5. **§4.2 技术债** — 新增或消除技术债时更新

### architecture.md 的更新时机

- 新增/删除模块或包
- 数据流架构变更
- 新增外部依赖
- 设计决策变更
- 需求对照表状态变更

### implementation_plan.md 的更新时机

- 任务状态变更（📋 → 🔄 → ✅）
- 新增开发任务
- 调整优先级
- 变更技术选型
- 需求映射表更新
