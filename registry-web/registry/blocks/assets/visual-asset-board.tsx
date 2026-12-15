"use client"

import * as React from "react"
import {
  CheckIcon,
  Code2Icon,
  CopyIcon,
  DownloadIcon,
  LayoutGridIcon,
  ListIcon,
  MoonIcon,
  SearchIcon,
  SunIcon,
  TerminalIcon,
  XIcon,
} from "lucide-react"

import {
  RESEARCH_AGENT_AVATAR_SIZES,
  VisualAssetCard,
  VisualAssetPreview,
  VISUAL_ASSET_KIND_LABEL,
  VISUAL_ASSETS,
  getVisualAssetJsx,
  getVisualAssetPngUrl,
  getVisualAssetSvg,
  matchVisualAsset,
  type ResearchAgentAvatarShape,
  type ResearchAgentAvatarSize,
  type ResearchAgentAvatarStatus,
  type VisualAsset,
  type VisualAssetKindFilter,
} from "@/registry/ui/logo-kit"
import { cn } from "@/registry/lib/utils"
import { Button } from "@/registry/ui/button"
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/registry/ui/empty"
import { Skeleton } from "@/registry/ui/skeleton"

export type VisualAssetBoardView = "grid" | "list"
export type VisualAssetSurfaceMode = "auto" | "light" | "dark"

export interface VisualAssetBoardProps
  extends Omit<React.ComponentProps<"section">, "children" | "onSelect"> {
  assets?: readonly VisualAsset[]
  selectedId?: string | null
  onSelect?: (asset: VisualAsset) => void
  defaultKind?: VisualAssetKindFilter
  defaultView?: VisualAssetBoardView
  defaultSurface?: VisualAssetSurfaceMode
  /** 用于详情面板生成 CLI 安装命令；默认使用本地注册表地址。 */
  registryBaseUrl?: string
  /** 受控搜索词；不传时使用板块内部搜索状态。 */
  query?: string | undefined
  defaultQuery?: string
  onQueryChange?: ((query: string) => void) | undefined
  searchable?: boolean
  title?: string
  description?: string
  actions?: React.ReactNode
  loading?: boolean
  emptyTitle?: string
  emptyDescription?: string
}

const KINDS = ["all", "avatar", "provider", "client"] as const

/** 受管 Logo 与图像资源目录：统一检索、亮暗整墙检视、JSX/SVG 复制与多尺寸下载。 */
export function VisualAssetBoard({
  assets = VISUAL_ASSETS,
  selectedId = null,
  onSelect,
  defaultKind = "all",
  defaultView = "grid",
  defaultSurface = "auto",
  registryBaseUrl = "http://localhost:3000",
  query,
  defaultQuery = "",
  onQueryChange,
  searchable = true,
  title = "Logo 与图像资源库",
  description = "统一管理自研头像、LLM 厂商 Logo 与智能体客户端标记；支持亮暗底检视、一键复制代码与原图下载。",
  actions,
  loading = false,
  emptyTitle = "没有匹配的 Logo 或图像资源",
  emptyDescription = "换一个关键词，或把资源分类切回「全部」。",
  className,
  ...props
}: VisualAssetBoardProps) {
  const [innerQuery, setInnerQuery] = React.useState(defaultQuery)
  const [kind, setKind] = React.useState<VisualAssetKindFilter>(defaultKind)
  const [subCategory, setSubCategory] = React.useState<string>("all")
  const [view, setView] = React.useState<VisualAssetBoardView>(defaultView)
  const [wallSurface, setWallSurface] =
    React.useState<VisualAssetSurfaceMode>(defaultSurface)
  const [wallTone, setWallTone] = React.useState<"auto" | "mono">("auto")
  const inputId = React.useId()
  const activeQuery = query ?? innerQuery
  const selected = assets.find((asset) => asset.id === selectedId) ?? null

  const kindScoped = React.useMemo(
    () =>
      assets.filter(
        (asset) =>
          (kind === "all" || asset.kind === kind) &&
          matchVisualAsset(asset, activeQuery)
      ),
    [activeQuery, assets, kind]
  )

  const subCategories = React.useMemo(() => {
    if (kind === "all") return []
    const map = new Map<string, { id: string; label: string; count: number }>()
    for (const asset of kindScoped) {
      const existing = map.get(asset.category)
      if (existing) {
        existing.count += 1
      } else {
        map.set(asset.category, {
          id: asset.category,
          label: asset.categoryLabel,
          count: 1,
        })
      }
    }
    return [...map.values()]
  }, [kind, kindScoped])

  const activeSubCategory = subCategories.some((c) => c.id === subCategory)
    ? subCategory
    : "all"

  const filtered = React.useMemo(
    () =>
      activeSubCategory === "all"
        ? kindScoped
        : kindScoped.filter((asset) => asset.category === activeSubCategory),
    [activeSubCategory, kindScoped]
  )

  const filtering =
    activeQuery.trim().length > 0 || kind !== "all" || activeSubCategory !== "all"

  function updateQuery(next: string) {
    if (query === undefined) setInnerQuery(next)
    onQueryChange?.(next)
  }

  function handleKindChange(next: VisualAssetKindFilter) {
    setKind(next)
    setSubCategory("all")
  }

  return (
    <section
      {...props}
      data-slot="block-visual-asset-board"
      data-view={view}
      data-surface={wallSurface}
      aria-label={title}
      className={cn(
        "@container/board flex w-full min-w-0 flex-col gap-3 rounded-xl border bg-card p-3 text-card-foreground shadow-xs",
        className
      )}
    >
      <div className="flex min-w-0 flex-wrap items-start justify-between gap-2">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h3 className="truncate text-sm font-semibold text-foreground">{title}</h3>
          <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
            {description}
          </p>
        </div>
        {actions ? <div className="shrink-0">{actions}</div> : null}
      </div>

      <div className="flex min-w-0 flex-col gap-2 @3xl/board:flex-row @3xl/board:items-center">
        {searchable ? (
          <div className="relative min-w-0 flex-1">
            <label htmlFor={inputId} className="sr-only">
              搜索 Logo 或图像资源
            </label>
            <SearchIcon
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
            />
            <input
              id={inputId}
              type="search"
              value={activeQuery}
              placeholder="搜索角色、LLM 厂商、客户端或别名（如 gemini / claude / 科研）"
              onChange={(event) => updateQuery(event.target.value)}
              className="h-8 w-full min-w-0 rounded-md border border-input bg-transparent pr-2.5 pl-8 text-xs outline-none transition-[color,box-shadow] motion-reduce:transition-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50"
            />
          </div>
        ) : null}

        <div
          className="flex min-w-0 flex-wrap items-center gap-1"
          role="group"
          aria-label="按资源分类筛选"
        >
          {KINDS.map((entry) => {
            const count = assets.filter(
              (asset) =>
                (entry === "all" || asset.kind === entry) &&
                matchVisualAsset(asset, activeQuery)
            ).length
            return (
              <Button
                key={entry}
                type="button"
                size="xs"
                variant={kind === entry ? "secondary" : "ghost"}
                aria-pressed={kind === entry}
                onClick={() => handleKindChange(entry)}
              >
                {entry === "all" ? "全部" : VISUAL_ASSET_KIND_LABEL[entry]}
                <span className="font-mono text-muted-foreground tabular-nums">
                  {count}
                </span>
              </Button>
            )
          })}
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-1.5">
          {/* 整墙底色检视：跟随主题 / 亮色底 / 暗色底 */}
          <div
            className="flex items-center rounded-md border bg-background p-0.5"
            role="group"
            aria-label="整墙背景底色"
          >
            <Button
              type="button"
              size="xs"
              variant={wallSurface === "auto" ? "secondary" : "ghost"}
              aria-pressed={wallSurface === "auto"}
              title="跟随当前主题背景"
              onClick={() => setWallSurface("auto")}
            >
              自动
            </Button>
            <Button
              type="button"
              size="icon-xs"
              variant={wallSurface === "light" ? "secondary" : "ghost"}
              aria-label="亮色底检视"
              aria-pressed={wallSurface === "light"}
              title="整墙亮色底对照"
              onClick={() => setWallSurface("light")}
            >
              <SunIcon aria-hidden="true" />
            </Button>
            <Button
              type="button"
              size="icon-xs"
              variant={wallSurface === "dark" ? "secondary" : "ghost"}
              aria-label="暗色底检视"
              aria-pressed={wallSurface === "dark"}
              title="整墙暗色底对照"
              onClick={() => setWallSurface("dark")}
            >
              <MoonIcon aria-hidden="true" />
            </Button>
          </div>

          <Button
            type="button"
            size="xs"
            variant={wallTone === "mono" ? "secondary" : "outline"}
            aria-pressed={wallTone === "mono"}
            title="切换整墙原色与单色预览"
            onClick={() =>
              setWallTone((current) => (current === "auto" ? "mono" : "auto"))
            }
          >
            {wallTone === "mono" ? "单色墙" : "原色墙"}
          </Button>

          <div
            className="flex shrink-0 items-center rounded-md border bg-background p-0.5"
            role="group"
            aria-label="切换资源布局"
          >
            <Button
              type="button"
              size="icon-xs"
              variant={view === "grid" ? "secondary" : "ghost"}
              aria-label="网格视图"
              aria-pressed={view === "grid"}
              onClick={() => setView("grid")}
            >
              <LayoutGridIcon aria-hidden="true" />
            </Button>
            <Button
              type="button"
              size="icon-xs"
              variant={view === "list" ? "secondary" : "ghost"}
              aria-label="列表视图"
              aria-pressed={view === "list"}
              onClick={() => setView("list")}
            >
              <ListIcon aria-hidden="true" />
            </Button>
          </div>
        </div>
      </div>

      {/* 二级分组胶囊（当选中某一大类且包含多个分组时展示） */}
      {subCategories.length > 1 ? (
        <div
          className="flex min-w-0 flex-wrap items-center gap-1"
          role="group"
          aria-label="按二级分组筛选"
        >
          <Button
            type="button"
            size="xs"
            variant={activeSubCategory === "all" ? "secondary" : "outline"}
            aria-pressed={activeSubCategory === "all"}
            onClick={() => setSubCategory("all")}
          >
            全部分组
            <span className="font-mono text-muted-foreground tabular-nums">
              {kindScoped.length}
            </span>
          </Button>
          {subCategories.map((entry) => (
            <Button
              key={entry.id}
              type="button"
              size="xs"
              variant={activeSubCategory === entry.id ? "secondary" : "outline"}
              aria-pressed={activeSubCategory === entry.id}
              onClick={() => setSubCategory(entry.id)}
            >
              {entry.label}
              <span className="font-mono text-muted-foreground tabular-nums">
                {entry.count}
              </span>
            </Button>
          ))}
        </div>
      ) : null}

      <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 border-t pt-2 text-xs text-muted-foreground">
        <p className="tabular-nums">
          {filtered.length} / {assets.length} 项资源
          {selected ? (
            <span className="text-foreground"> · 已选 {selected.name}</span>
          ) : null}
        </p>
        {filtering ? (
          <Button
            type="button"
            size="xs"
            variant="ghost"
            onClick={() => {
              updateQuery("")
              setKind("all")
              setSubCategory("all")
            }}
          >
            <XIcon aria-hidden="true" />
            清空筛选
          </Button>
        ) : null}
      </div>

      <div
        className={cn(
          "grid min-w-0 gap-4",
          selected && "@5xl/board:grid-cols-[minmax(0,1fr)_20rem]"
        )}
      >
        <div
          data-theme={wallSurface === "auto" ? undefined : "studio"}
          className={cn(
            "min-w-0",
            wallSurface !== "auto" &&
              "rounded-xl border bg-background p-3 text-foreground",
            wallSurface === "dark" && "dark"
          )}
        >
          {loading ? (
            <div
              role="status"
              aria-live="polite"
              aria-busy="true"
              className="grid grid-cols-3 gap-2 @sm/board:grid-cols-4 @2xl/board:grid-cols-6"
            >
              <span className="sr-only">正在加载图像资源</span>
              {Array.from({ length: 12 }).map((_, index) => (
                <div
                  key={index}
                  className="flex flex-col items-center gap-2 rounded-xl border p-3"
                >
                  <Skeleton className="size-12" />
                  <Skeleton className="h-3 w-14" />
                  <Skeleton className="h-3 w-16" />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <Empty className="rounded-lg border border-dashed py-10">
              <EmptyHeader>
                <EmptyTitle className="text-sm">{emptyTitle}</EmptyTitle>
                <EmptyDescription className="text-xs">
                  {emptyDescription}
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <div
              className={cn(
                view === "grid"
                  ? "grid grid-cols-3 gap-2 @sm/board:grid-cols-4 @2xl/board:grid-cols-6"
                  : "flex max-h-[36rem] flex-col gap-1.5 overflow-y-auto pr-1"
              )}
            >
              {filtered.map((asset) => (
                <VisualAssetCard
                  key={asset.id}
                  asset={asset}
                  view={view}
                  tone={wallTone}
                  selected={asset.id === selectedId}
                  onSelect={onSelect}
                />
              ))}
            </div>
          )}
        </div>

        {selected ? (
          <VisualAssetDetail
            key={selected.id}
            asset={selected}
            registryBaseUrl={registryBaseUrl}
          />
        ) : null}
      </div>
    </section>
  )
}

function VisualAssetDetail({
  asset,
  registryBaseUrl,
}: {
  asset: VisualAsset
  registryBaseUrl: string
}) {
  const [size, setSize] = React.useState(64)
  const [tone, setTone] = React.useState<"auto" | "mono">("auto")
  const [shape, setShape] = React.useState<ResearchAgentAvatarShape>("circle")
  const [status, setStatus] = React.useState<ResearchAgentAvatarStatus>("none")
  const [downloadSize, setDownloadSize] =
    React.useState<ResearchAgentAvatarSize>(256)
  const [copiedKey, setCopiedKey] = React.useState<string | null>(null)

  const jsxSnippet = getVisualAssetJsx(asset, {
    size,
    tone,
    avatarShape: shape,
    avatarStatus: status,
  })
  const cleanBase = registryBaseUrl.replace(/\/+$/, "")
  const cliCommand = `npx shadcn@latest add ${cleanBase}/r/${asset.registryName}.json`
  const svgSource = getVisualAssetSvg(asset, tone)
  const pngUrl = getVisualAssetPngUrl(asset, downloadSize)

  function copyText(key: string, value: string) {
    if (typeof navigator === "undefined" || !navigator.clipboard) return
    navigator.clipboard.writeText(value).then(() => {
      setCopiedKey(key)
      setTimeout(() => {
        setCopiedKey((current) => (current === key ? null : current))
      }, 1600)
    })
  }

  function handleDownload() {
    if (typeof document === "undefined") return
    if (svgSource) {
      const blob = new Blob([svgSource], { type: "image/svg+xml;charset=utf-8" })
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement("a")
      anchor.href = url
      anchor.download = `${asset.sourceId}${tone === "mono" ? "-mono" : ""}.svg`
      anchor.click()
      URL.revokeObjectURL(url)
      return
    }
    if (pngUrl) {
      const anchor = document.createElement("a")
      anchor.href = pngUrl
      anchor.download =
        asset.kind === "avatar"
          ? `${asset.sourceId}-${downloadSize}px.png`
          : `${asset.sourceId}.png`
      anchor.click()
    }
  }

  return (
    <aside
      aria-label={`${asset.name}资源详情`}
      className="flex min-w-0 flex-col gap-3 border-t pt-3 @5xl/board:border-t-0 @5xl/board:border-l @5xl/board:pt-0 @5xl/board:pl-4"
    >
      <div className="min-w-0">
        <div className="flex items-center justify-between gap-2">
          <h4 className="truncate text-sm font-semibold">{asset.name}</h4>
          <span className="shrink-0 rounded-md bg-muted px-1.5 py-0.5 text-2xs text-muted-foreground">
            {asset.categoryLabel}
          </span>
        </div>
        <code className="block truncate font-mono text-2xs text-muted-foreground">
          {asset.id}
        </code>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {(["light", "dark"] as const).map((surface) => (
          <div key={surface} className="flex flex-col items-center gap-1">
            <div className="max-w-full overflow-hidden rounded-lg border">
              <VisualAssetPreview
                asset={asset}
                size={size}
                tone={tone}
                avatarShape={shape}
                avatarStatus={status}
                surface={surface}
                className="max-w-full"
              />
            </div>
            <span className="text-2xs text-muted-foreground">
              {surface === "light" ? "亮色背景" : "暗色背景"} · {size}px
            </span>
          </div>
        ))}
      </div>

      <div
        className="flex flex-wrap items-center gap-1"
        role="group"
        aria-label="预览尺寸"
      >
        {([32, 64, 128] as const).map((entry) => (
          <Button
            key={entry}
            type="button"
            size="xs"
            variant={size === entry ? "secondary" : "outline"}
            aria-pressed={size === entry}
            onClick={() => setSize(entry)}
          >
            {entry}px
          </Button>
        ))}
        <Button
          type="button"
          size="xs"
          variant={tone === "mono" ? "secondary" : "outline"}
          aria-pressed={tone === "mono"}
          onClick={() =>
            setTone((current) => (current === "auto" ? "mono" : "auto"))
          }
        >
          {tone === "mono" ? "单色" : "原色"}
        </Button>
      </div>

      {asset.kind === "avatar" ? (
        <div className="grid grid-cols-2 gap-2">
          <label className="flex min-w-0 flex-col gap-1 text-2xs text-muted-foreground">
            外形
            <select
              value={shape}
              onChange={(event) =>
                setShape(event.target.value as ResearchAgentAvatarShape)
              }
              className="h-8 min-w-0 rounded-md border border-input bg-background px-2 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
            >
              <option value="circle">圆形</option>
              <option value="rounded">圆角</option>
              <option value="none">原始</option>
            </select>
          </label>
          <label className="flex min-w-0 flex-col gap-1 text-2xs text-muted-foreground">
            状态点
            <select
              value={status}
              onChange={(event) =>
                setStatus(event.target.value as ResearchAgentAvatarStatus)
              }
              className="h-8 min-w-0 rounded-md border border-input bg-background px-2 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
            >
              <option value="none">无</option>
              <option value="online">在线</option>
              <option value="offline">离线</option>
              <option value="busy">忙碌</option>
              <option value="error">异常</option>
            </select>
          </label>
        </div>
      ) : null}

      {/* 开发者快捷操作：复制 JSX / 安装命令 / SVG 与多尺寸原图下载 */}
      <div className="flex flex-col gap-2 border-t pt-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            type="button"
            size="xs"
            variant="outline"
            onClick={() => copyText("jsx", jsxSnippet)}
          >
            {copiedKey === "jsx" ? (
              <CheckIcon aria-hidden="true" />
            ) : (
              <Code2Icon aria-hidden="true" />
            )}
            <span>{copiedKey === "jsx" ? "已复制 JSX" : "复制 JSX"}</span>
          </Button>
          <Button
            type="button"
            size="xs"
            variant="outline"
            onClick={() => copyText("cli", cliCommand)}
          >
            {copiedKey === "cli" ? (
              <CheckIcon aria-hidden="true" />
            ) : (
              <TerminalIcon aria-hidden="true" />
            )}
            <span>{copiedKey === "cli" ? "已复制 CLI" : "复制安装命令"}</span>
          </Button>
          {svgSource ? (
            <Button
              type="button"
              size="xs"
              variant="outline"
              onClick={() => copyText("svg", svgSource)}
            >
              {copiedKey === "svg" ? (
                <CheckIcon aria-hidden="true" />
              ) : (
                <CopyIcon aria-hidden="true" />
              )}
              <span>{copiedKey === "svg" ? "已复制 SVG" : "复制 SVG"}</span>
            </Button>
          ) : null}
        </div>

        <div className="flex items-center gap-1.5">
          {asset.kind === "avatar" ? (
            <select
              aria-label="选择下载 PNG 尺寸"
              value={downloadSize}
              onChange={(event) =>
                setDownloadSize(
                  Number(event.target.value) as ResearchAgentAvatarSize
                )
              }
              className="h-7 rounded-md border border-input bg-background px-2 font-mono text-2xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
            >
              {RESEARCH_AGENT_AVATAR_SIZES.map((s) => (
                <option key={s} value={s}>
                  {s}px PNG
                </option>
              ))}
            </select>
          ) : null}
          {svgSource || pngUrl ? (
            <Button
              type="button"
              size="xs"
              variant="secondary"
              onClick={handleDownload}
            >
              <DownloadIcon aria-hidden="true" />
              <span>{svgSource ? "下载 SVG" : "下载 PNG"}</span>
            </Button>
          ) : null}
        </div>

        <pre className="overflow-x-auto rounded-md border bg-muted/40 px-2.5 py-2 font-mono text-2xs leading-relaxed text-foreground">
          <code>{jsxSnippet}</code>
        </pre>
      </div>

      <p className="text-xs leading-relaxed text-muted-foreground">
        {asset.description}
      </p>
      <dl className="grid grid-cols-[4rem_minmax(0,1fr)] gap-x-2 gap-y-1.5 border-t pt-3 text-2xs">
        <dt className="text-muted-foreground">格式 / 尺寸</dt>
        <dd className="min-w-0 break-words">
          {asset.format}
          {asset.sizes.length > 0
            ? ` · ${asset.sizes.join(" / ")}px`
            : " · 矢量缩放"}
        </dd>
        <dt className="text-muted-foreground">组件包</dt>
        <dd className="min-w-0 break-words font-mono">{asset.registryName}</dd>
        <dt className="text-muted-foreground">版本</dt>
        <dd className="min-w-0 break-words">{asset.version}</dd>
        <dt className="text-muted-foreground">来源</dt>
        <dd className="min-w-0 break-words">{asset.source}</dd>
        <dt className="text-muted-foreground">许可 / 商标</dt>
        <dd className="min-w-0 break-words">{asset.license}</dd>
      </dl>
    </aside>
  )
}
