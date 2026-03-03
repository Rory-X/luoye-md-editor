# Mini Luoye MD Editor — 开发计划

> **版本**: v1.1.0  
> **最后更新**: 2026-02-28  
> **状态标注**: ✅ 已完成 | 🔄 进行中 | 📋 待开发 | ⏸️ 暂缓  
> **需求来源**: 项目需求规格书（基础功能 B-01~B-14、扩展功能 E-01~E-09、技术要求 T-01~T-08）

---

## 一、整体里程碑

| 阶段            | 目标                                   | 状态          | 预计周期 | 核心交付                         |
| --------------- | -------------------------------------- | ------------- | -------- | -------------------------------- |
| M0 — 基础骨架   | Monorepo 搭建、基本编辑/预览           | ✅ 已完成     | —        | 可运行的编辑器原型               |
| M1 — 核心体验   | 工具栏、快捷键、主题、自动保存、导出   | ✅ 已完成     | —        | 基础功能达标                     |
| M2 — 工程规范   | ESLint、commitlint、husky、代码规范    | ✅ 已完成     | —        | 代码质量基建                     |
| M3 — 测试体系   | 单元测试、组件测试、E2E 测试           | 🔄 大部分完成 | —        | ast-parser 97.21% 覆盖率 + 9 E2E |
| M4 — 解析器增强 | Token 结构补全、增量解析、性能优化     | 📋 待开发     | 1-2 周   | 大文本不卡顿                     |
| M5 — 扩展功能   | 语法高亮、数学公式、嵌套表格、分享链接 | 📋 待开发     | 2-3 周   | 扩展需求达标                     |
| M6 — 高级特性   | 插件系统、多文件管理等                 | ⏸️ 暂缓       | 长期     | 产品化能力                       |

---

## 二、模块开发计划（细粒度）

### M0 — 基础骨架 ✅

> 已完成，此处记录供回溯

#### M0.1 Monorepo 搭建 ✅

- [x] 初始化 pnpm workspace
- [x] 配置 Turborepo (turbo.json)
- [x] 创建 `packages/editor` 和 `packages/ast-parser` 包
- [x] 配置 TypeScript (tsconfig)
- [x] 配置 Prettier

#### M0.2 Markdown 解析器 ✅

- [x] 设计 Token 数据结构 (`types.ts`)
- [x] 实现 Tokenizer — 块级元素解析 (`tokenizer.ts`)
  - [x] 标题 `# H1` `## H2` `### H3` (需求 B-01)
  - [x] 代码块 ` ```language `
  - [x] 引用 `>` (需求 B-09)
  - [x] 无序列表 `- item` / `* item` (需求 B-05)
  - [x] 有序列表 `1. item` (需求 B-06)
  - [x] 表格 `| header |` (需求 B-11)
  - [x] 水平线 `---` / `***` (需求 B-10)
  - [x] 段落
- [x] 实现 Tokenizer — 行内元素解析
  - [x] 加粗 `**bold**` (需求 B-02)
  - [x] 斜体 `*italic*` (需求 B-03)
  - [x] 删除线 `--strikethrough--` / `~~strikethrough~~` (需求 B-04)
  - [x] 行内代码 `` `code` ``
  - [x] 链接 `[text](url)` (需求 B-07)
  - [x] 图片 `![alt](url)` (需求 B-08)
  - [x] 转义字符 `\`
- [x] 实现 Renderer — Token → HTML (`renderer.ts`)
- [x] 配置 tsup 构建 — CJS + ESM 双格式 (需求 T-02)

#### M0.3 编辑器基础 UI ✅

- [x] Vite + React 项目初始化
- [x] Editor 组件 — 左侧 Markdown 输入区
- [x] Preview 组件 — 右侧实时预览区
- [x] 左右分栏布局
- [x] 响应式适配 (≤768px 上下布局)
- [x] 编辑器变化时预览同步更新 (需求 B-12)

---

### M1 — 核心体验 ✅

#### M1.1 工具栏 ✅

- [x] 工具栏组件框架
- [x] 格式化按钮 (H1-H3, Bold, Italic, Strike, Code)
- [x] 插入按钮 (Link, Image, List, Quote, Table, HR)
- [x] 按钮图标与分组布局

#### M1.2 快捷键系统 ✅ (需求 E-03)

- [x] 快捷键定义架构 (`SHORTCUTS` 数组)
- [x] `applyShortcut()` — 选中文本包裹 / 光标位置插入
- [x] `insertAtCursor()` — 通用光标插入
- [x] Ctrl+B 加粗、Ctrl+I 斜体、Ctrl+D 删除线、Ctrl+K 链接、Ctrl+E 行内代码
- [x] Ctrl+Z 撤销、Ctrl+Shift+Z / Ctrl+Y 重做

#### M1.3 主题系统 ✅ (需求 E-02)

- [x] CSS 变量主题架构 (`.dark` class + shadcn 变量 + oklch 色彩)
- [x] 亮色主题变量 (Indigo 强调色)
- [x] 暗色主题变量 (Tokyo Night 风格)
- [x] `useTheme` Hook — 系统偏好检测 + localStorage 持久化 + `.dark` class 切换
- [x] 主题切换按钮 (Lucide Moon/Sun 图标)

#### M1.4 数据持久化 ✅ (需求 E-01)

- [x] `useLocalStorage` Hook
- [x] `useAutoSave` Hook — 500ms 防抖自动保存
- [x] 编辑器内容自动恢复

#### M1.5 导出功能 ✅ (需求 B-13, B-14)

- [x] HTML 导出 — 完整文档 + 内联样式
- [x] PDF 导出 — 浏览器打印

#### M1.6 图片支持 ✅ (需求 E-07, E-08)

- [x] 粘贴图片 → base64 data URL
- [x] 拖拽图片 → base64 data URL

#### M1.7 UI 美化与组件库集成 ✅

- [x] 集成 Lucide React 图标库 — 替换工具栏文本/emoji 图标
- [x] 创建自定义 SVG favicon — Markdown 主题渐变图标
- [x] 安装 Tailwind CSS v4 + @tailwindcss/vite
- [x] 配置 `@/*` 路径别名 (tsconfig + vite)
- [x] 初始化 shadcn/ui (new-york 风格, neutral 基色)
- [x] 添加 shadcn 组件：Button, Tooltip, Separator, Toggle
- [x] 主题系统迁移：`data-theme` → `.dark` class (shadcn 标准)
- [x] 自定义 oklch 色彩主题 — 亮色 (Indigo 强调) + 暗色 (Tokyo Night)
- [x] 工具栏重构：shadcn Button(ghost, icon-sm) + Tooltip + Separator
- [x] 全部布局 CSS 迁移至 Tailwind 工具类
- [x] Markdown 预览样式保留为自定义 CSS，使用 shadcn 兼容变量
- [x] E2E 测试更新：选择器迁移至 `aria-label` (改善可访问性)
- [x] Vitest 配置：排除 e2e/ 目录 + passWithNoTests
- [x] 所有 9 个 E2E 测试通过，40 个单元测试通过，构建成功

#### M1.8 Undo/Redo 功能 ✅

- [x] `useHistory` Hook — 防抖 300ms 快照、最大 100 步历史栈
- [x] `undo()` / `redo()` 方法，`canUndo` / `canRedo` 状态标志
- [x] Toolbar 新增 Undo/Redo 按钮（Lucide `Undo2`/`Redo2` 图标，disabled 状态反馈）
- [x] Editor 快捷键拦截：Ctrl+Z 撤销、Ctrl+Shift+Z / Ctrl+Y 重做
- [x] App.tsx 用 `useHistory` 替换 `useState`，串联数据流

---

### M2 — 工程规范 ✅

> **目标**：建立代码质量基建，满足需求 T-07、T-08

#### M2.1 ESLint 配置 (需求 T-07)

- [x] 安装 ESLint 及 React/TypeScript 相关插件
- [x] 创建 ESLint 配置文件（推荐 flat config）
- [x] 配置 Prettier 与 ESLint 协同（eslint-config-prettier）
- [x] 添加 `pnpm lint` 脚本覆盖 ESLint + Prettier
- [x] 修复现有代码中的 lint 错误

#### M2.2 Git 规范 (需求 T-08)

- [x] 安装配置 husky — Git hooks 管理
- [x] 安装配置 commitlint — commit 消息规范 (Conventional Commits)
- [x] 安装配置 lint-staged — 暂存区文件自动 lint
- [x] 配置 pre-commit hook：lint-staged (eslint + prettier)
- [x] 配置 commit-msg hook：commitlint

#### M2.3 CI 基础（可选）

- [ ] GitHub Actions workflow — lint + type-check + test
- [ ] PR 检查流程

---

### M3 — 测试体系 🔄

> **目标**：满足需求 T-05（E2E）、T-06（单元测试 + 高覆盖率）

#### M3.1 ast-parser 单元测试 (需求 T-06)

- [x] Tokenizer 测试 — 块级元素
  - [x] 标题 H1-H6 正确 Token 结构
  - [x] 代码块（含语言标识 `info` 字段）
  - [x] 引用块
  - [x] 无序/有序列表
  - [x] 表格
  - [x] 水平线
  - [x] 段落
- [x] Tokenizer 测试 — 行内元素
  - [x] 加粗、斜体、删除线 (`--text--` 和 `~~text~~`)
  - [x] 行内代码
  - [x] 链接、图片
  - [x] 转义字符
- [x] Renderer 测试 — Token → HTML 正确输出
- [ ] 边界情况测试
  - [ ] 空输入
  - [ ] 嵌套语法（加粗中的链接等）
  - [ ] 特殊字符 / 畸形 Markdown
  - [ ] 大文本性能基准
- [ ] 集成测试 — 完整 Markdown 端到端：文本 → Token[] → HTML

#### M3.2 editor 组件测试 (需求 T-06)

- [ ] 安装 React Testing Library + @testing-library/user-event
- [ ] Editor 组件测试
  - [ ] 文本输入与 onChange 回调
  - [ ] 快捷键触发（Ctrl+B/I/D/K/E）
  - [ ] 图片粘贴/拖拽
- [ ] Preview 组件测试
  - [ ] Markdown 输入 → HTML 渲染正确性
  - [ ] 内容变化时重新渲染
- [ ] Toolbar 组件测试
  - [ ] 按钮点击触发正确格式插入
  - [ ] 导出按钮
  - [ ] 主题切换
- [ ] Hooks 测试
  - [ ] useTheme — 主题切换、持久化、系统偏好
  - [ ] useLocalStorage — 读写、异常处理
  - [ ] useAutoSave — 防抖行为

#### M3.3 E2E 测试 (需求 T-05)

- [x] 选型：Playwright
- [x] 安装配置 E2E 测试框架
- [x] 核心用户流程测试
  - [x] 输入 Markdown → 预览区正确渲染
  - [x] 工具栏按钮 → 编辑器插入 Markdown 标记
  - [x] 快捷键操作
  - [x] 主题切换
  - [ ] 自动保存 → 刷新后恢复
  - [ ] 导出 HTML
- [x] 配置测试命令：`pnpm test:e2e`

#### M3.4 覆盖率目标

- [x] ast-parser 核心解析器 ≥ 90%（实际 97.21%）
- [ ] editor 组件 ≥ 70%
- [ ] 整体 ≥ 80%
- [ ] 配置覆盖率报告输出

---

### M4 — 解析器增强 📋

> **目标**：满足需求 T-01（完整 Token 结构）、T-03/T-04（性能优化/增量解析）

#### M4.1 Token 结构补全 (需求 T-01)

- [ ] 补充 `map` 字段 — 源码行号映射 `[startLine, endLine]`
- [ ] 补充 `info` 字段 — 代码块语言标识等
- [ ] 补充 `meta` 字段 — 可扩展元数据
- [ ] 补充 `hidden` 字段 — 渲染控制
- [ ] 补充 `attrs` 字段 — 添加 `class`, `data-line` 等属性
- [ ] 验证 Token 输出与需求规格示例一致

#### M4.2 性能优化 (需求 T-03)

- [ ] Preview 渲染节流 — requestAnimationFrame / debounce
- [ ] 大文本基准测试（10K 行 Markdown 解析时间）
- [ ] Bundle 分析 — 识别打包体积优化空间

#### M4.3 增量解析 (需求 T-04, 可选)

- [ ] 设计增量解析方案
  - [ ] 识别修改区域（diff 行范围）
  - [ ] 仅对修改区域的块级元素重新 tokenize
  - [ ] Token 缓存 + 部分更新
- [ ] 实现增量 tokenize
- [ ] 基准对比：全量 vs 增量解析性能

#### M4.4 错误处理

- [ ] 解析器异常处理 — 畸形 Markdown 不崩溃，优雅降级
- [ ] React Error Boundary — 捕获渲染异常
- [ ] localStorage 异常处理 — 存储满/不可用的 fallback

---

### M5 — 扩展功能 📋

> **目标**：满足需求规格扩展功能要求

#### M5.1 编辑器语法高亮 (需求 E-04)

- [ ] 方案选型：CodeMirror 6 / Monaco Editor / 自研 overlay 方案
- [ ] 替换 textarea 为支持语法高亮的编辑器
- [ ] Markdown 语法着色规则
  - [ ] 标题、加粗、斜体等标记符号高亮
  - [ ] 代码块语言标识
  - [ ] 链接/图片语法
- [ ] 适配暗色/亮色主题
- [ ] 保持快捷键和工具栏功能兼容

#### M5.2 数学公式支持 (需求 E-06)

- [ ] Tokenizer 扩展 — 识别 `$inline$` 和 `$$block$$` 语法
- [ ] 集成 KaTeX 渲染（推荐，比 MathJax 轻量）
- [ ] Preview 中渲染数学公式

#### M5.3 嵌套表格 (需求 E-05)

- [ ] Tokenizer 扩展 — 支持表格嵌套解析
- [ ] Renderer 适配 — 嵌套 `<table>` 渲染
- [ ] 表格对齐语法 `:---`, `:---:`, `---:`

#### M5.4 分享链接生成 (需求 E-09)

- [ ] 方案设计
  - [ ] URL hash 编码方案 (如 URL + Base64 编码的 Markdown)
  - [ ] 或后端短链服务
- [ ] 实现分享按钮
- [ ] 从分享链接恢复编辑器内容

#### M5.5 编辑器增强

- [ ] 编辑区/预览区同步滚动
- [ ] 字数/行数统计
- [ ] 全屏编辑模式
- [ ] 拖拽调整分栏比例

---

### M6 — 高级特性 ⏸️

> 长期规划，当前暂缓

#### M6.1 插件系统

- [ ] 插件 API 设计（Tokenizer / Renderer / Toolbar 扩展点）
- [ ] 插件加载机制
- [ ] 内置插件：Mermaid 图表

#### M6.2 多文件管理

- [ ] 文件列表侧边栏
- [ ] IndexedDB 存储（替代 localStorage）
- [ ] 文件创建/重命名/删除/切换

#### M6.3 发布与分发

- [ ] ast-parser 发布到 npm
- [ ] editor 构建为可嵌入组件
- [ ] 在线 Demo 部署
- [ ] 桌面版 (Tauri)

---

## 三、需求到里程碑映射

### 基础功能 → 里程碑

| 需求 | 描述                       | 里程碑 | 状态 |
| ---- | -------------------------- | ------ | ---- |
| B-01 | 标题 H1-H3                 | M0.2   | ✅   |
| B-02 | 加粗 `**bold**`            | M0.2   | ✅   |
| B-03 | 斜体 `*italic*`            | M0.2   | ✅   |
| B-04 | 删除线 `--strikethrough--` | M0.2   | ✅   |
| B-05 | 无序列表                   | M0.2   | ✅   |
| B-06 | 有序列表                   | M0.2   | ✅   |
| B-07 | 链接                       | M0.2   | ✅   |
| B-08 | 图片                       | M0.2   | ✅   |
| B-09 | 引用                       | M0.2   | ✅   |
| B-10 | 水平线                     | M0.2   | ✅   |
| B-11 | 表格                       | M0.2   | ✅   |
| B-12 | 响应式实时预览             | M0.3   | ✅   |
| B-13 | 导出 PDF                   | M1.5   | ✅   |
| B-14 | 导出 HTML                  | M1.5   | ✅   |

### 扩展功能 → 里程碑

| 需求 | 描述             | 里程碑   | 状态 |
| ---- | ---------------- | -------- | ---- |
| E-01 | 本地存储自动保存 | M1.4     | ✅   |
| E-02 | 主题切换         | M1.3     | ✅   |
| E-03 | 键盘快捷键       | M1.2     | ✅   |
| E-04 | 编辑器语法高亮   | **M5.1** | ❌   |
| E-05 | 嵌套表格         | **M5.3** | ❌   |
| E-06 | 数学公式         | **M5.2** | ❌   |
| E-07 | 拖拽上传图片     | M1.6     | ✅   |
| E-08 | 复制图片上传     | M1.6     | ✅   |
| E-09 | 生成分享链接     | **M5.4** | ❌   |

### 技术要求 → 里程碑

| 需求 | 描述                         | 里程碑          | 状态          |
| ---- | ---------------------------- | --------------- | ------------- |
| T-01 | 自研解析器 (完整 Token 结构) | M0.2 + **M4.1** | 🔄 部分完成   |
| T-02 | 解析器独立发包 (ESM+CJS)     | M0.2            | ✅            |
| T-03 | 大文本性能优化               | **M4.2**        | ❌            |
| T-04 | 增量解析 (可选)              | **M4.3**        | ❌            |
| T-05 | E2E 测试                     | **M3.3**        | ✅            |
| T-06 | 单元测试 + 高覆盖率          | **M3.1 + M3.2** | 🔄 大部分完成 |
| T-07 | ESLint                       | **M2.1**        | ✅            |
| T-08 | commitlint + husky           | **M2.2**        | ✅            |

---

## 四、模块依赖关系

```
M0 基础骨架 ✅
  │
  ▼
M1 核心体验 ✅
  │
  ├──▶ M2 工程规范（独立，可立即启动）
  │
  ├──▶ M3 测试体系（依赖 M2 的 ESLint 配置）
  │
  ├──▶ M4 解析器增强（独立，可与 M2/M3 并行）
  │       ├── M4.1 Token 补全（独立）
  │       ├── M4.2 性能优化（独立）
  │       ├── M4.3 增量解析（依赖 M4.2 基准测试）
  │       └── M4.4 错误处理（独立）
  │
  └──▶ M5 扩展功能（建议在 M3/M4 之后）
         ├── M5.1 语法高亮（独立，影响面大）
         ├── M5.2 数学公式（独立）
         ├── M5.3 嵌套表格（独立）
         ├── M5.4 分享链接（独立）
         └── M5.5 编辑器增强（独立）
```

---

## 五、优先级排序与执行建议

### 第一轮（1 周）— 工程基建 + 测试起步

| 优先级 | 任务                     | 需求编号 | 原因                          |
| ------ | ------------------------ | -------- | ----------------------------- |
| **P0** | M2.1 ESLint 配置         | T-07     | 代码质量基建，越早越好        |
| **P0** | M2.2 commitlint + husky  | T-08     | Git 规范，一次性配置          |
| **P0** | M3.1 ast-parser 单元测试 | T-06     | 解析器是核心，必须有测试保障  |
| **P1** | M4.1 Token 结构补全      | T-01     | 需求规格硬性要求的 Token 结构 |

### 第二轮（1-2 周）— 测试覆盖 + 性能

| 优先级 | 任务                 | 需求编号 | 原因           |
| ------ | -------------------- | -------- | -------------- |
| **P0** | M3.2 editor 组件测试 | T-06     | 补全测试覆盖率 |
| **P0** | M3.3 E2E 测试        | T-05     | 需求明确要求   |
| **P1** | M4.2 性能优化        | T-03     | 大文本场景性能 |
| **P1** | M4.4 错误处理        | —        | 稳定性保障     |

### 第三轮（2-3 周）— 扩展功能

| 优先级 | 任务                | 需求编号 | 原因                   |
| ------ | ------------------- | -------- | ---------------------- |
| **P1** | M5.1 编辑器语法高亮 | E-04     | 扩展功能亮点，需求明确 |
| **P2** | M5.2 数学公式       | E-06     | 扩展加分项             |
| **P2** | M5.3 嵌套表格       | E-05     | 扩展加分项             |
| **P2** | M5.4 分享链接       | E-09     | 扩展加分项             |
| **P2** | M4.3 增量解析       | T-04     | 可选项，锦上添花       |

---

## 六、技术选型备忘

| 模块           | 候选方案                             | 推荐                          | 备注                                |
| -------------- | ------------------------------------ | ----------------------------- | ----------------------------------- |
| ESLint 配置    | @eslint/js + typescript-eslint       | typescript-eslint flat config | 配合 eslint-config-prettier         |
| Git Hooks      | husky + lint-staged + commitlint     | —                             | @commitlint/config-conventional     |
| E2E 测试       | Playwright / Cypress                 | **Playwright**                | 更轻量、速度快、官方维护            |
| 组件测试       | React Testing Library                | —                             | @testing-library/react + user-event |
| 编辑器语法高亮 | CodeMirror 6 / Monaco / 自研 overlay | **CodeMirror 6**              | 轻量、扩展性好、Markdown 模式完善   |
| 数学公式       | KaTeX / MathJax                      | **KaTeX**                     | 更轻量、渲染更快                    |
| 代码块高亮     | Shiki / Prism.js                     | **Shiki**                     | 基于 VS Code TextMate，颜色准确     |
| 分享链接       | URL hash + Base64 / 短链服务         | URL hash                      | 纯前端方案，无需后端                |
