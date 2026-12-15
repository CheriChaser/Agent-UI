# AGENTS.md — 自研 Shadcn UI + 动效组件库工作区架构规范

本工作区致力于拆解 `shadcn/ui v4` 官方最佳实践，融合 `tweakcn` 稳定视觉令牌（Design Tokens）与 `React Bits` 等表现力动效库，沉淀一套**面向 Vibe Coding 与智能体开发的高品质自有源码组件库（Custom Registry）及 AI 设计规范体系**。

任何进入本工作区的 AI 智能体（Agent）在执行源码分析、编写文档或开发组件前，**必须严格遵守本架构规范**。

---

## 一、 顶层工作区架构（四区物理隔离）

禁止在根目录混放参考源码与业务工程。本工作区严格划分为以下 4 个物理隔离区域：

```text
ShadcnUI/                                  # 工作区根目录（Git 主仓库）
├── AGENTS.md                              # 工作区最高架构宪章与协作准则（本文件）
├── .gitignore                             # 强制忽略 _references/，防止上游参考仓库污染 Git
│
├── _references/                           # 1. 【上游源码解剖室】（只读参考区，Git 忽略，严禁纳入编译）
│   ├── shadcn-v4/                         # 稀疏检出的 shadcn-ui/ui (仅保留 apps/v4 核心目录)
│   └── react-bits/                        # （按需扩展）上游动效库参考源码
│
├── analysis/                              # 2. 【认知与规范资产区】（源码拆解脚本、专题报告与 AI Skill）
│   ├── scripts/                           # 自动化 AST/目录扫描脚本（如 scan-v4.mjs），零幻觉提取索引
│   ├── reports/                           # 模块化拆解分册（渐进式披露，严禁堆砌单一万字巨型文档）
│   │   ├── 00-catalog-index.md            # 全景路径字典：UI / Blocks / Charts / Examples 精确路径与导出一览
│   │   ├── 01-tokens-and-density.md       # 视觉与密度规范：OKLCH 纯色规则、字号层级、间距步进与暗色对比度
│   │   ├── 02-ui-variants-and-slots.md    # 原子层深水区：v4 新增粘合剂组件、cva 变体搭配、data-slot 机制
│   │   ├── 03-layout-and-blocks.md        # 复合块套路：@container 容器响应式、Sidebar/Dashboard 骨架公式
│   │   ├── 04-data-driven-and-charts.md   # 数据驱动套路：配置与 UI 分离模式、TanStack Table、ChartConfig 映射
│   │   └── 05-motion-guidelines.md        # 动效融合规范：React Bits Token 化改造标准与“动效预算”红线
│   └── skill/                             # 可直接挂载给编码 Agent 的标准化技能包
│       ├── SKILL.md                       # 150 行以内的轻量路由入口，按任务场景引导按需读取 references/
│       └── references/                    # 存放或同步精炼后的分册规范
│
├── registry-web/                          # 3. 【自研组件库主工程】（Next.js 预览画廊 + Custom Registry 分发源）
│   └── (详见下方第二部分内部架构)
│
└── playground/                            # 4. 【验收沙盒】（独立干净的测试工程，用于验证 CLI 安装与 AI 生成质量）
```

### 区域红线约束
1. **只读隔离**：`_references/` 下的任何文件仅用于静态阅读、脚本扫描与模式参考。**严禁**修改其中的上游源码，**严禁**在 `registry-web/` 或 `playground/` 的 `tsconfig.json` / Tailwind `@source` 中引用 `_references/`。
2. **渐进式披露（Progressive Disclosure）**：编写 `analysis/reports/` 时必须按 `00 ~ 05` 职责分册，并在报告中保留指向 `_references/shadcn-v4/...` 的真实相对路径，方便后续开发时精准回溯官方源码示例。

---

## 二、 自研组件库内部架构（`registry-web/` 设计蓝图）

`registry-web/` 兼具双重身份：**对人**是实时预览与亮暗模式调试画廊（`app/`）；**对 CLI 与 AI（MCP）**是编译输出 `public/r/*.json` 的纯净源码工厂（`registry/`）。

```text
registry-web/
├── app/                                   # 【展示外壳层】画廊路由，仅供本地/线上可视化预览，不对外分发
│   ├── (gallery)/                         # 分类预览页（Tokens / UI / Motion / Blocks）
│   ├── view/[name]/page.tsx               # 纯净独立预览页（支持 iframe 缩放验证 @container 容器宽度响应式）
│   └── globals.css                        # 挂载默认基准主题变量（含中文排版字体栈与行高增强）
│
├── registry/                              # 【核心资产层】通过 `shadcn build` 编译分发的纯净组件源码
│   ├── themes/                            # L0：多皮肤视觉主题层（registry:theme，支持同应用 data-theme 切换）
│   │   ├── theme-studio.json              # 默认高对比旗舰工作台主题（极简黑白 + 5 阶靛蓝图表与微光）
│   │   ├── theme-caffeine.json            # 暖咖纸感护眼主题（长文阅读与深度对话）
│   │   └── theme-mono.json                # 零阴影极客终端主题（全等宽混排 + 扁平线框，支持局部面板挂载）
│   │
│   ├── hooks/ & lib/                      # L0.5：基础工具层（registry:hook / registry:lib）
│   │   ├── utils.ts                       # cn() 类名合并等基础纯函数
│   │   ├── use-theme-config.ts            # 多皮肤(skin) × 亮暗(mode) × 三档间距密度(density) 运行时管理
│   │   └── use-motion-config.ts           # 全局动效配置、视口暂停与 prefers-reduced-motion 检测
│   │
│   ├── ui/                                # L1-A：静态与交互骨架层（registry:ui，源自 shadcn v4 精选）
│   │   ├── button.tsx                     # 零重型动画依赖，专注 Radix/Base UI 无障碍、键盘导航与 cva 变体
│   │   ├── card.tsx
│   │   ├── field.tsx                      # 涵盖 v4 组合原语（field, input-group, button-group, item, empty）
│   │   └── ...
│   │
│   ├── motion/                            # L1-B：表现力与动效原语层（registry:ui，源自 React Bits 等正规化改造）
│   │   ├── text/                          # 文本与数值动效（blur-text.tsx, count-up.tsx）
│   │   ├── surfaces/                      # 容器光效与微交互（spotlight-card.tsx, magnet.tsx, star-border.tsx）
│   │   └── backgrounds/                   # 环境氛围背景（aurora-bg.tsx —— 强制内置客户端懒加载与 Token 取色）
│   │
│   └── blocks/                            # L2：场景化复合区块层（registry:block，数据驱动 Props 接口）
│       ├── marketing/                     # 营销域：hero-aurora.tsx, bento-features.tsx, pricing-cards.tsx
│       ├── dashboard/                     # 后台域：app-sidebar-shell.tsx, metric-kpi-row.tsx, data-table-pro.tsx
│       └── agent-ui/                      # 智能体域：prompt-composer.tsx, reasoning-trace.tsx, artifact-split.tsx
│
├── public/r/                              # `npx shadcn build` 编译产物目录（自动生成，禁止手改）
└── registry.json                          # 组件注册表总入口清单
```

---

## 三、 组件库研发三大架构铁律

### 铁律 1：严格单向依赖流（杜绝循环与跨层污染）
```text
blocks/*  ──▶  motion/*  ──(可包裹/组合)──▶  ui/*  ──▶  themes / hooks / lib
```
- **`ui/*` 零动效包污染**：`registry/ui/` 严禁引入 `motion`（Framer Motion）、`gsap`、`ogl`、`three` 等动画/图形运行时，确保高密度后台表单与表格极致轻量。
- **`blocks/*` 互不依赖**：任意两个 Block 之间严禁互相 `import`。所有 Block 必须直接由 `ui/*` + `motion/*` + `hooks/*` 组装，对外只暴露类型化的数据驱动 Props（如 `items: FeatureItem[]`），不在组件内部写死业务文案。

### 铁律 2：语义化注册命名约定
在 `registry.json` 中注册资产 `name` 时统一采用层级前缀，方便人类 CLI 调用与 AI MCP 检索识别：
- **视觉主题**：`theme-*`（如 `theme-clean`、`theme-vivid`）
- **基础交互原语**：保持与 shadcn 标准名称一致（如 `button`、`card`、`field`、`empty`）
- **动效原语**：统一使用 `fx-*` 前缀（如 `fx-blur-text`、`fx-spotlight-card`、`fx-aurora-bg`）
- **复合功能块**：统一使用 `block-*` 前缀（如 `block-hero-aurora`、`block-kpi-grid`、`block-agent-composer`）

### 铁律 3：组件入库“四维准入标准”
任何组件（尤其是外部引入的动效组件与自建 Block）入库前必须完成以下标准化改造：
1. **Token 纯净化（零硬编码颜色）**：严禁写死 `#fff`、`#000`、`rgba(...)` 或固定色相 Tailwind 类（如 `bg-purple-600`）。基础 Token 只存纯色（OKLCH），半透明光效统一使用 `bg-primary/15` 或 `color-mix(in oklab, var(--primary) 15%, transparent)`，确保亮/暗主题一键无缝切换且满足 WCAG 对比度。
   > **唯一例外：第三方商标图形。** `registry/lib/agent-brand-marks.ts` 与 `registry/ui/model-providers.ts` 里的厂商 LOGO 必须保留官方原色（写死十六进制），**禁止**改写成 `currentColor` / `var(--chart-*)` / `var(--background)`。品牌色跟着皮肤变，LOGO 就不再是那个品牌了——这条曾经被违反过，`tests/agent-brand-marks.test.mjs` 现在把它钉死。只有官方本身只有单色墨的标记才用 `currentColor`。
2. **v4 结构与容器响应式对齐**：统一采用 React 19 原生 `ref` 属性与 `data-slot="..."` 标记；复合区块外层优先使用 `@container` 容器查询替代死板的全局视口断点，数字指标统一添加 `tabular-nums`。
3. **性能与无障碍兜底**：所有 `motion/*` 组件必须支持 `prefers-reduced-motion`（如 `motion-reduce:hidden` 或静态回退）；涉及 WebGL / Canvas（`ogl` / `three`）的背景组件必须封装动态懒加载（`ssr: false`）与视口外暂停逻辑。
4. **边界状态完备**：复合块必须处理超长文本截断（`truncate` / `line-clamp`）、空数据占位（`Empty`）与加载骨架态（`Skeleton`）。

---

## 四、 AI 生成界面的“动效预算（Motion Budget）”准则

为防止 AI 滥用 `motion/*` 组件导致界面杂乱廉价，生成页面或封装 Block 时遵循以下密度上限：
- **营销着陆页（Marketing）**：同一视口内最多允许 **1 个** 环境背景动效（`backgrounds/*`）+ **1 处** 主标题文字动效（`text/*`）+ 适度卡片表面微交互（`surfaces/*`）。
- **SaaS 后台与智能体工作台（Dashboard / Agent UI）**：**严禁**使用重度 Shader 背景和花哨文字分割动画；仅允许关键 KPI 数值滚动（`fx-count-up`）、面板折叠过渡、流式输出光标与状态切换微动效，一切以信息清晰度与操作响应速度优先。

---

## 五、 标准工程命令参考

```bash
# 1. 扫描 _references/shadcn-v4 更新全景组件索引
node analysis/scripts/scan-v4.mjs

# 2. 在 registry-web 中编译生成 public/r/*.json 静态注册表端点
cd registry-web && pnpm registry:build

# 3. 在 playground 验收沙盒中通过本地源安装测试（需在 components.json 配置 @local）
cd playground && npx shadcn@latest add @local/block-kpi-grid

# 4. 校验设计系统 class 所有权（Button / Badge 等不得用 className 改外观）
cd registry-web && pnpm lint
```
