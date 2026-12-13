# 自研组件库主工程 (`registry-web/`)

## 已落地的 L0 视觉、中文排版与 Spacing 基础设施

- **多皮肤主题资产 (`registry/themes/`)**：
  - `theme-studio.json`：默认高对比旗舰工作台主题（精修自 Theme 2 `Two`，OLED 四阶深色 + 5 阶科技靛蓝图表 + `--glow` 靛蓝微光）
  - `theme-caffeine.json`：沉浸阅读与对话暖咖主题（精修自 `Caffeine`，统一暗色侧栏暖咖色温 + 5 阶琥珀咖啡图表色阶）
  - `theme-mono.json`：零阴影等宽极客终端主题（精修自 Theme 1 `One`，修复暗色白边 Bug + 5 阶冷银灰图表色阶 + 中文黑体回退）
- **全局样式与中英混排引擎 (`app/globals.css`)**：
  - 支持 `data-theme="studio | caffeine | mono"` 实时多皮肤切换与局部 DOM 嵌套作用域
  - 支持 `data-density="compact | default | comfortable"` 基于 Tailwind v4 `--spacing` 的三档动态间距密度缩放
  - 内置中英混排字体栈（Sans / Mono / Serif）、`text-autospace: normal` 原生盘古微距与中文分级行高（`--leading-ui` / `--leading-prose` / `--leading-heading`）
- **运行时状态切换钩子 (`registry/hooks/use-theme-config.ts`)**：
  - SSR 安全、跨组件同步并持久化 `skin`、`mode` 与 `density`

详见工作区根目录 `AGENTS.md`。

## 对象阅读：嵌入与校验

`pnpm dev` 后打开 `/research-workbench/reading`，或在组合组件里查看「对象阅读」。演示只使用本地样本。请在 100%、560px、375px 和窄侧栏检查标题、提问、版本、焦点和滚动；点「样本」列名查看说明，在「结果与证据」切换两处同名引文、选取一段文字。用 `node --test tests/research-reading.test.mjs` 跑组件回归。

- **自管标题**：`ResearchWorkbench.renderEmbeddedDetail(tab, {actions,narrow,mode})` 只处理外部页签。返回 `undefined` 即沿用原 `renderDetailBody` 与独立标题。接管时将 `actions` 放进 `RecordBar.heading` 的 `{type,title,actions,status}`，`aside` 只挂一个版本入口；`children` 为可选的 `StageTabs`。单一内容传 `null`；多页签为 `StageTabs` 和 `RecordBody` 传相同的 `panelId`（用 `useId`），以后者作唯一正文滚动区。来源和权限由宿主判定，未获准的提问不要传入 `onAskWithReference`。
- **布局**：窗口窄时直接返回来源，常规全宽保留还原操作。临时全宽时只为正在处理的内嵌页提供 `detailReturn={{label,onReturn}}`，宿主负责还原模式和阅读位置。`RecordBody` 可通过 `ref` 读取滚位。展示发现组时复用语义 `section`、`FieldRows`、`Button`、`Collapsible`，排序与保存由应用负责，组件不解释科学结论。
- **样本**：仅已声明表头的表格启用 `SheetPreview.headerMode="first-row"`。`stickyRowNumbers` 显示原表行号，不影响复制；`onColumnInspect(index,label)` 的 `index` 从 0 起，同名列不依标题合并。
- **原文与选段**：`MarkdownView.renderCitationDetail(citation,{blockId,occurrence})` 在所在块后渲染，`occurrence` 是按阅读顺序从 0 起的角标位置（包括缺失的引用）；进一步打开全文的动作由插槽提供。通过 `expandedCitation`（`null` 表示关闭）及 `onExpandedCitationChange` 受控恢复展开状态；按文件和版本隔离，不把角标位置用作原文证据。`onTextSelection` 仅在不传 `sourceToggle` 和 `onChange` 时启用；只接受一行普通段落中同一原文文本节点的连续选择，返回 `{start,end,quote}` 或 `null`。位置是在原始 `source` 中的 UTF-16 半开区间，兼容 CRLF。跨格式、公式、链接、代码和无法核验的映射不猜定位。引用前由调用方重新校验所属文件与版本。
- **审批**：`ComposerPanel` 的 `type: "approval"` 接管向 `ApprovalPanel` 透传 `waitingLabel`、`confirmLabel` 和 `pending`。一次性决定请指定 `allowSession: false` 与明确的确认文案；提供 `confirmLabel` 时即使误传 `allowSession: true` 也不提供会话级许可。`pending` 只限制交互，不代表成功。原生工具的默认选择和排序不变；权限、幂等和执行收据仍由调用方负责。

## 线上预览：GitHub Pages

仓库推送到 `main` 后，`.github/workflows/deploy-pages.yml` 会自动：

1. `pnpm install --frozen-lockfile` + `pnpm build`（`registry:build` 生成 `public/r/*.json`，随后 `next build` 静态导出到 `out/`）
2. 校验导出产物里带 `/Agent-UI/_next/` 前缀（确认 basePath 生效）
3. 上传 artifact 并通过 `actions/deploy-pages` 发布

- 走廊地址：<https://yangaeronautics.github.io/Agent-UI/>
- 注册表端点：`https://yangaeronautics.github.io/Agent-UI/r/<资产名>.json`
  - 例：`npx shadcn@latest add https://yangaeronautics.github.io/Agent-UI/r/button.json`

本地开发不受影响（`pnpm dev` 仍是 `http://localhost:3000`，安装命令也指向 localhost）。
两个部署期变量决定线上行为：

| 变量 | 作用 | 本地默认 |
| --- | --- | --- |
| `NEXT_PUBLIC_BASE_PATH` | Next 的 `basePath`，项目站点跑在 `/Agent-UI` 子路径 | 空（根路径） |
| `NEXT_PUBLIC_REGISTRY_BASE` | 走廊里展示的 `npx shadcn add` 命令的域名前缀 | `http://localhost:3000` |

手动复现一次线上构建：

```bash
cd registry-web
NEXT_PUBLIC_BASE_PATH=/Agent-UI NEXT_PUBLIC_REGISTRY_BASE=https://yangaeronautics.github.io/Agent-UI pnpm build
# 产物在 registry-web/out，任意静态服务器即可预览
npx serve out
```
