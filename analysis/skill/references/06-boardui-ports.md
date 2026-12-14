# 06 — 外部生态组件移植档案（BoardUI / React Bits）

> 本册记录从外部生态收编进本库的组件来源、依赖闭包、四维准入改造决策与安装方式。
> 所有移植源码位于 `registry-web/registry/`，原始抓取件留档于 `_staging/upstream-fetch*/` 与 `_staging/extracted*/`（Git 忽略，只读参考）。

---

## 一、来源与抓取路径

上游 CLI 都是"瘦壳"，组件源码不在 npm tarball 中，而是运行时从 REST registry 拉取。直接抓 registry 条目，避免执行 `add` 污染工程。

### 1.1 第一批 — BoardUI 生态

| 用户命令 | 上游 CLI | 真实源码端点 | 版本 |
| :--- | :--- | :--- | :--- |
| `npx boardui@latest add social-button` | `boardui` | `https://www.boardui.com/r/social-button.json` | 0.5.12 |
| `npx boardui@latest add carousel` | `boardui` | `https://www.boardui.com/r/carousel.json` | 0.5.12 |
| `npx -y @collectui/bdui add agent-creator` | `@collectui/bdui` | `https://boardui.collectui.pro/api/pro/r/agent-creator` | 0.2.3 |
| `npx -y @collectui/bdui add agent-limits-card` | `@collectui/bdui` | `https://boardui.collectui.pro/api/pro/r/agent-limits-card` | 0.2.3 |
| `npx -y @collectui/bdui add agent-progress` | `@collectui/bdui` | `https://boardui.collectui.pro/api/pro/r/agent-progress` | 0.2.3 |

`agent-*` 三个是 **Pro 付费条目**，公共端点返回 `Pass --key <license-key>`。抓取时使用本机 `~/.config/bdui/license.json` 中已有授权（key 不入库、不写文档）。Pro 索引另见 `https://boardui.collectui.pro/r/registry-pro.json`（41 条）。

### 1.2 第二批 — 扩展生态

| 用户命令 | 上游 CLI | 真实源码端点 | 版本 |
| :--- | :--- | :--- | :--- |
| `npx boardui@latest add file-upload` | `boardui` | `https://www.boardui.com/r/file-upload.json` | 0.5.12 |
| `npx boardui@latest add social-button` | `boardui` | 同上（**字节级一致，冗余项，未重复收编**） | 0.5.12 |
| `npx shadcn@latest add @react-bits/BranchedMenu-JS-CSS` | `shadcn` | `https://reactbits.dev/r/BranchedMenu-JS-CSS.json` | — |
| `npx -y @collectui/bdui add template-ai-profile` | `@collectui/bdui` | `https://boardui.collectui.pro/api/pro/r/template-ai-profile` | 0.2.3 |

`template-ai-profile` 同样是 Pro 条目。React Bits 走 shadcn registry 兼容协议，`components.json` 已预置 `@react-bits` 别名指向 `https://reactbits.dev/r/{name}.json`。

### 1.3 第三批 — 导航原语

| 用户命令 | 上游 CLI | 真实源码端点 |
| :--- | :--- | :--- |
| `npx boardui@latest add breadcrumb` | `boardui` | `https://boardui.com/r/breadcrumb.json` |
| `npx boardui@latest add tabs` | `boardui` | `https://boardui.com/r/tabs.json` |

`tabs` 条目含两个文件：下划线页签与胶囊切换。这两套仍单独注册。官方 `tabs` 另收 `@ss-components/tabs-01` 到 `tabs-29` 的外观，用 `TabsList` 的 `variant` 切换。

> 注意：授权只用于**本地读取源码做移植研究**，本库分发的是改造后的自有实现，不含任何上游商业基础设施。

---

## 二、收编清单与命名映射

遵循 AGENTS.md 铁律 2 的语义化命名前缀。

| 上游条目 | 上游 type | 本库文件 | 本库注册名 | 层级 |
| :--- | :--- | :--- | :--- | :--- |
| `social-button` | registry:ui | `registry/ui/social-button.tsx` + 2 个数据文件 | `social-button` | L1-A |
| `carousel` | registry:ui | `registry/ui/carousel.tsx` | `carousel` | L1-A |
| `file-upload` | registry:ui | `registry/ui/file-upload.tsx` | `file-upload` | L1-A |
| `BranchedMenu-JS-CSS` | registry:component | `registry/ui/branched-menu.tsx` | `branched-menu` | L1-A |
| `agent-progress` | registry:block | `registry/blocks/agent-ui/agent-progress.tsx` | `block-agent-progress` | L2 |
| `agent-limits-card` | registry:block | `registry/blocks/agent-ui/agent-limits-card.tsx` | `block-agent-limits-card` | L2 |
| `agent-creator` | registry:block | `registry/blocks/agent-ui/agent-creator/*` | `block-agent-editor`（主组件，文件名为 agent-editor.tsx）等 | L2 |
| `template-ai-profile` | registry:block | `registry/blocks/agent-ui/ai-profile/*`（9 文件） | `block-ai-profile-shell`（主入口）等 | L2 |
| `breadcrumb` | registry:ui | `registry/ui/breadcrumb.tsx` | `breadcrumb` | L1-A |
| `tabs`（underline） | registry:ui | `registry/ui/underline-tabs.tsx` | `underline-tabs`（不覆盖官方 `tabs`；菜单变体收进同一安装项） | L1-A |
| `tabs`（pill） | registry:ui | `registry/ui/pill-tab.tsx` | `pill-tab` | L1-A |

### 2.1 随行收编的依赖闭包

| 上游依赖 | 处置 | 本库落点 |
| :--- | :--- | :--- |
| `cx` | 不收编，统一改用本库 `cn` | `registry/lib/utils.ts`（已有） |
| `direction` | 官方 v4 radix 版（`Direction` from `radix-ui`，零新增依赖） | `registry/ui/direction.tsx` |
| `icon-button` | 收编改造，图标改为传 node | `registry/ui/icon-button.tsx` |
| `scroll-direction` | 收编 | `registry/lib/scroll-direction.ts` |
| `directional-icon` | 不收编，用 `rtl:-scale-x-100` 替代 | — |
| `chip` | 改映射本库 `badge` | `registry/ui/badge.tsx`（已有） |
| `counter` | 不收编，`badge` 封装轻量 Counter | `registry/ui/badge.tsx` 内联封装 |
| `dropdown` | 改映射本库 Radix `dropdown-menu` | `registry/ui/dropdown-menu.tsx`（已有） |
| `tooltip` | 改映射本库 Radix `tooltip` | `registry/ui/tooltip.tsx`（已有） |
| `input` / `textarea` / `select` / `switch` / `button` | 改映射本库同名原语 | `registry/ui/*`（已有） |
| `close-button` | 不收编，`Button size="icon" variant="ghost"` + lucide `X` 替代 | — |
| `segmented-control` | 轻量自建 | `registry/ui/segmented-control.tsx` |
| `use-count-up` | 自建 hook（rAF + reduced-motion） | `registry/hooks/use-count-up.ts` |
| `template-copy` | 极简文案层，`useTemplateCopy()` 返回恒等 localize 以兼容上游调用形态 | `registry/lib/template-copy.ts` |
| `agent-avatar` | 上游只有 face/model 算法，无组件本体；自建 | `registry/ui/agent-avatar.tsx` |
| `chart-card` | 从 Pro 条目里拆出，降级为 ui 资产避免 blocks 互引 | `registry/ui/chart-card.tsx` |
| `dashboard-sidebar` | **上游 Pro 条目遗漏该文件**，用本库 `sidebar` 自建适配层 | `registry/blocks/agent-ui/ai-profile/dashboard-sidebar.tsx` |
| `date-picker/shared` | 收编并改名，落在 ai-profile 目录内 | `registry/blocks/agent-ui/ai-profile/date-picker-shared.tsx` |

### 2.2 必须剥离的商业基础设施

`agent-creator` 的 176 KB 原始条目混有 BoardUI SaaS 私有代码，**全部剔除**：

- `lib/analytics.ts`、`lib/posthog-proxy.ts`（埋点）
- `lib/affonso.ts`、`lib/visit-attribution.ts`、`lib/payment-hosts.ts`（归因与支付）
- `lib/private-routes.ts`（路由授权）
- `accent.ts` 内的埋点调用点
- `data.ts` 中的演示会话数据保留为默认常量，但所有对外 Props 保持数据驱动

这些文件不进入本库，也不出现在 `registry.json`。

---

## 三、四维准入改造规则

### 3.1 Token 纯净化

上游用私有 Tailwind 类名（如 `bg-background-primary-default`），本库用 shadcn/OKLCH token。全量映射：

| BoardUI | 本库 |
| :--- | :--- |
| `text-text-primary` | `text-foreground` |
| `text-text-secondary` / `tertiary` | `text-muted-foreground` |
| `bg-background-primary-default` | `bg-background` |
| `bg-background-secondary-default` | `bg-secondary` |
| `bg-background-tertiary-default` | `bg-muted` |
| `border-border-button-default` | `border-input` |
| `border-border-button-hover` / `active` | `border-ring` |
| `focus-visible:ring-border-focus-ring` | `focus-visible:ring-ring` |
| `bg-button-primary` | `bg-primary` |
| `hover:bg-background-primary-hover` | `hover:bg-accent` |
| `rounded-2lg` | `rounded-lg` |
| `text-body-medium` | `text-sm` |
| `text-body-regular` | `text-sm` |
| `text-caption-1-medium` | `text-xs font-medium` |
| `text-accent-500` / `text-accent-600` / `bg-accent-600` | `text-glow` / `bg-glow`（高光，Studio 靛蓝、Mono 冷银） |
| `bg-pill-tab-blue-selected-background` | `bg-glow/15` |
| `bg-pill-tab-blue-hover-background` | `bg-glow/10` |
| `bg-tab-count-selected-background` | `bg-glow/15` |
| `bg-black/10` | `bg-foreground/10` |
| `border-separator-border` | `border-border` |
| `py-[5px]` | `py-1.5` |
| `button-press-motion` | `active:scale-[0.98] motion-reduce:transform-none` |
| `shadow-xs` | `shadow-sm` |

品牌色（Google / GitHub 等）属于品牌标识数据而非界面设计 token，保留在 `social-providers.ts` 的 `brand` 字段；其中 Google 已改为 `var(--primary)` 以融入主题。图表色使用本库 `var(--chart-1)` ~ `var(--chart-5)`。

### 3.2 v4 结构对齐

- React 19 原生 `ref` prop，不用 `forwardRef`
- 每个组件根元素添加 `data-slot="..."`
- 路径别名统一为 `@/registry/...`，使 `sync-registry.mjs` 能自动推导 `registryDependencies`

### 3.3 性能与无障碍

- `@remixicon/react` → `lucide-react`（语义等价图标）
- 动效组件保留 `prefers-reduced-motion` 兜底（`motion-reduce:` 或 `useReducedMotion`）
- `Carousel` 保留 APG carousel 模式：`aria-roledescription`、`aria-current`、键盘滚动、端点禁用
- `IconButton` 的 `aria-label` 为必填 Props

### 3.4 边界状态

- 超长文本 `truncate` / `line-clamp`
- 空数组不崩（轮播 0 项时按钮禁用、进度条空 steps 回退默认、图表空数组有占位）
- 所有数值型 Props 有安全默认值

### 3.5 原生 JS/CSS 组件移植 —— BranchedMenu 先例

React Bits 的 `BranchedMenu-JS-CSS` 是**独立 `.jsx` + `.css` 双文件**，与前几批的 TSX + Tailwind 体系差异最大，转换要点：

| 维度 | 上游 | 本库 |
| :--- | :--- | :--- |
| 模块 | `.jsx` + 独立 `.css` import | 单文件 `.tsx`，CSS 全量转 Tailwind 工具类 |
| 图标 | `@hugeicons/react` + `@hugeicons/core-free-icons` | `lucide-react`（Download / Rocket / Settings2 / Palette / MousePointer2 / Type / Layers / Bell） |
| 颜色 | 硬编码 `#f5f5f5` / `#3f3f46` | `var(--foreground)` / `var(--primary)` / `var(--border)`，经 `--bm-*` 中间变量保持 props 可覆盖 |
| 折叠动画 | CSS `grid-template-rows: 0fr → 1fr` | `grid-rows-[0fr]` → `grid-rows-[1fr]` + `duration-[var(--bm-fold)]` |
| 分支线绘制 | `stroke-dasharray` + CSS transition | 保留，`[transition:stroke-dashoffset_var(--bm-draw)_var(--bm-ease-out)]` |
| hover 媒体查询 | `@media (hover: hover) and (pointer: fine)` | `[@media(hover:hover)_and_(pointer:fine)]:hover:` |
| reduced-motion | `@media (prefers-reduced-motion: reduce)` | `motion-reduce:` 前缀等价实现 |

**Tailwind 任意类扫描实测**：本库 `globals.css` 无 `@source` 指令，靠 Tailwind v4 自动检测。经 `@tailwindcss/postcss` 手动编译验证，14 项关键规则**全部正确生成**，包括：

```css
.\[transition\:stroke-dashoffset_var\(--bm-draw\)_var\(--bm-ease-out\)\] {
  transition: stroke-dashoffset var(--bm-draw) var(--bm-ease-out);
}
```

### 3.6 移植中修掉的真实缺陷

- **分支菜单的 active 状态失效**：`MenuItem.value` 是可选字段，上游 JS 直接用 `kid.value === active` 比较，无 `value` 的子项点击后永不点亮。TS 化暴露后统一改为 `kid.value ?? kid.label`，覆盖 key、`aria-current`、`strokeDashoffset` 与高亮样式四处。
- **主块依赖闭包为空**：`agent-creator` 内部相对路径 import 不被 `sync-registry.mjs` 解析，产物 `registryDependencies` 为空导致 `add` 漏文件。已扩展脚本识别 `@/registry/blocks/` 前缀，21 处内部引用改为绝对路径。

---

## 四、安装与验收

```bash
# 编译注册表（自动同步 registry.json → public/r/*.json）
cd registry-web && pnpm registry:build

# 在 playground 验收沙盒验证
cd playground && npx shadcn@latest add @local/social-button @local/carousel @local/file-upload @local/branched-menu
npx shadcn@latest add @local/block-agent-progress @local/block-agent-limits-card @local/block-agent-editor
npx shadcn@latest add @local/block-ai-profile-shell
```

### 移植残留门禁

```bash
grep -rl "@remixicon\|hugeicons\|text-text-\|bg-background-primary\|border-border-button\|@/utils/cx\|@/components/base\|@/components/application\|@/components/foundations\|rounded-2lg\|posthog\|payment-hosts\|#f5f5f5\|#3f3f46" \
  registry-web/registry --include="*.tsx" --include="*.ts"
```

预期输出为空。任何命中都说明有 BoardUI 私有实现漏网。

### 验收结果（实测）

**第一批（BoardUI 生态）**

- `npx tsc --noEmit`：零错误。
- `npx shadcn build`：成功，产出 81 个 `public/r/*.json`，注册表 53 → 80 条目。
- `block-agent-editor` 的 14 个 `registryDependencies` 全部可解析，无缺失。
- 移植残留门禁：零命中。

**第二批（扩展生态）**

- `npx tsc --noEmit`：**零错误**（含新装的 recharts / react-aria-components / @internationalized/date 与全部新组件、展位接线）。
- `npx shadcn build`：成功，产出 **92** 个 `public/r/*.json`，注册表 80 → **91** 条目。
- 依赖闭包：`file-upload`(2)、`branched-menu`(1)、`block-ai-profile-shell`(8) 全部可解析，无缺失。
- 移植残留门禁（15 条模式，含 `@remixicon`/`hugeicons`/BoardUI 私有类/SaaS/硬编码色）：**零命中**。
- Tailwind 任意类扫描实测：14/14 关键规则正确生成（含分支线绘制动画与 marker 双属性过渡）。

**已知预存问题（两批共通，非移植引入）—— 已彻底解决**

`npx next build` 原先在 Server Component 打包阶段报 `'Activity' is not exported from 'react'`，来源是原有 `registry/ui/resizable.tsx` → `react-resizable-panels@4.27`（该 demo 展位与 import 均为预存代码，第一批之前即存在）。

**根因**：`react-resizable-panels@4.x` 的 ESM 入口执行 `import * as React from "react"` 并读取 `React.Activity`（React 19.2+ 引入的 API）。Next 15.5 通过 `createVendoredReactAliases` 把 `react` 别名到自带的 `next/dist/compiled/react`——那是 React 19.1 时代的构建，**不含 `Activity`**（实测该副本中 `Activity` 出现 0 次）。webpack 对 server 图做 ESM 静态 named-export 分析时因此报错。

**试过但无效的方案**（记录以免重复踩坑）：

| 方案 | 结果 | 原因 |
| :--- | :--- | :--- |
| 顶层 `resolve.alias` 指向 npm React | 无效 | Next 的别名在 **layer 级** `resolve.alias`，优先级高于顶层 |
| 加 `$` 精确键 `react$` | 无效 | 同上，layer 级配置未被覆盖 |
| 遍历 `config.layer` 逐层覆盖 | 无效 | 该路径未命中 Next 实际的 layer 结构 |
| `transpilePackages` 转 CJS | 无效 | 报错发生在 server 图的静态分析阶段，早于转译 |
| 降级 `react-resizable-panels` | 无效 | 4.16 ~ 4.27 各版本均引用 `Activity` |

**最终解法：升级 Next 到 16.5.0**。Next 16 自带的 vendored React 与 React 19.3 对齐，`Activity` 可用；且默认使用 Turbopack，编译更快。实测 `✓ Compiled successfully in 12.6s`，零警告零错误。

升级前已确认项目结构简单（`app/` 路由 + Tailwind v4 CSS-first），Next 16 的破坏性变更不影响本项目用法。`next.config.mjs` 最终保持干净原状（未留下任何 workaround）。

---

## 五、依赖变更

| 包 | 版本 | 用途 |
| :--- | :--- | :--- |
| `motion` | 14.14.0 | 仅 L2 blocks 层使用，L1 `ui/*` 保持零动效包污染 |
| `recharts` | 3.11.3 | `tokens-chart-card` 的面积/柱/折线图 |
| `react-aria-components` | 1.23.0 | `contributions-card` 交互、`date-picker-shared` 日历 |
| `@internationalized/date` | 3.12.4 | `date-picker-shared` 的日期解析与格式化 |
| `next` | **16.5.0**（由 15.5.29 升级） | 修复 vendored React 与 `Activity` API 的版本错配 |

图标统一 `lucide-react`，未引入 `@remixicon/react` 与 `@hugeicons/*`；`direction` 未引入 `react-aria-components`。

---

_本册由移植收编流程生成，最终以 `registry-web/registry/` 实际源码为准。_
