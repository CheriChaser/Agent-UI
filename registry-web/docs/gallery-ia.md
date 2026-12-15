# 画廊信息架构（四个板块）

组件库在「单一组件 / 组合组件 / 设计底座」之外，新增独立的「图像资源」板块。内部源码依赖仍不作为无预览卡片平铺，所有计数来自真实 demo 数组、资源表与注册表快照。

| 板块 | 视图 id | 内容 | 计数来源 |
| --- | --- | --- | --- |
| 单一组件 | `singles` | 原子组件卡片墙，总览与批量单件卡按注册名去重 | `SINGLE_COMPONENT_ITEMS` + 批量 `items` |
| 组合组件 | `compounds` | 复合块与整块页面，按切片 chip 切换 | `COMPOUND_BLOCK_ENTRIES` + 批量 `entries`（排除图像资源） |
| 设计底座 | `tokens` | L0 令牌、中文混排与主题元数据卡 | `tokensTypographyDemo` + `type === "theme"` |
| 图像资源 | `assets` | 科研角色、LLM 与服务商、智能体客户端统一目录 | `VISUAL_ASSETS` |

四个板块共用顶栏搜索框。图像资源板接收受控 `query`，因此全局搜索和板内分类、网格／列表、详情可以组合使用；批量页的资源板保留内部搜索，用于独立验收。

## 1. 统一图像资源模型

资源 ID 使用命名空间，避免角色、服务商和客户端发生同名冲突：

- `avatar:<id>`：16 个科研角色，五档透明 PNG（32 / 64 / 128 / 256 / 512 px）；
- `provider:<id>`：直接读取 `registry/ui/model-providers.ts`，保留最新品牌配色与单色路径；
- `client:<id>`：直接读取现有客户端品牌表与标记，其中 zcode、teleagent 如实标为内嵌 PNG，其余为 SVG。

`registry/ui/visual-assets.ts` 只统一编目、检索、来源、版本和许可／商标元数据，不复制 SVG 路径或 PNG 二进制。`VisualAssetPreview` 按资源类型调用公共渲染器；未知资源不会被静默替换成另一个品牌。

资源详情支持 32 / 64 / 128 px、亮暗背景、原色／单色对照；角色额外支持外形和状态点。加载、空结果、长名称与长元数据都有明确界面状态。

## 2. 头像二进制分发

shadcn `registry:file` 会按 UTF-8 文本写入内容，不能直接分发 PNG。头像采用两阶段安装：

1. `research-agent-avatar` 通过完整注册表 URL 递归安装组件、元数据、工具函数和 `research-agent-avatar-assets`；
2. 资源包写入安装脚本与版本清单，业务项目执行：

```bash
node scripts/install-research-agent-avatar-assets.mjs
```

脚本从同一注册表站点下载版本化 ZIP，验证 SHA-256、文件清单、PNG 签名和 IHDR 尺寸后，以二进制写入 `public/assets/research-agent-avatars/png`。离线场景可显式传入 `--archive <zip 路径>`。安装器不伪装完成：校验失败会非零退出，不会留下“文件存在但图片已损坏”的假成功。

## 3. 单一组件与组合组件

单一组件沿用五类筛选和可交互卡片。组合组件沿用 `PreviewBooth` 的 `id`、`scroll-mt-20`、`h2`、`@container/main`、100% / 560px / 375px 视口预设与 CLI 文案。内部源码依赖通过 `registryDependencies` 显示，不按目录猜测归属。

`/batch` 保留全部独立切片；`visual-assets` 切片只用于资源板交互验收，主页面不再把它重复算入组合组件。原有 Agent Logo 深链仍落在 `brand` 切片。

## 4. 深链与独立 Logo 走廊

静态导出使用 fragment，客户端解析并显式滚动；同时提供独立纯净的 Logo 组件库走廊 `/logos/`：

| 形态 | 落地行为 |
| --- | --- |
| `/logos/` | 打开独立 Logo 组件库走廊（自研头像 + LLM 厂商 + 智能体客户端，支持 `logo-kit` 一键安装、整墙亮暗检视与 JSX/SVG/PNG 导出） |
| `/#<placementId>` | 切到对应板块，滚动到展位 / 卡片 |
| `/#block-visual-asset-board` | 切到「图像资源」 |
| `/#slice-<sliceId>` | 切到「组合组件」并选中该切片 |
| `/#card-<themeName>` | 切到「设计底座」并滚到主题卡 |
| `/batch/#slice-visual-assets` | 打开独立资源交互验收板 |

写回使用 `history.replaceState`，不增加浏览历史，也不破坏静态路径。

## 5. 与注册表的关系

- `registry.json` / `public/r/*.json` 是分发契约，页面只读 `gallery-snapshot.json`；
- `app/_lib/gallery-slices.json` 是 slice 归属事实源，页面与批量页各有资源切片；
- `app/_demos/batch-slices.ts` 的 `VISUAL_ASSET_SLICES` 只服务批量页，主画廊显式排除，避免重复计数；
- 快照由 `gallery:write` 生成，不能手改。
