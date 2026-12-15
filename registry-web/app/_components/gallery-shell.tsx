"use client"

import * as React from "react"
import {
  BlocksIcon,
  CheckIcon,
  Code2Icon,
  CompassIcon,
  CopyIcon,
  EyeIcon,
  ImageIcon,
  LayersIcon,
  MonitorIcon,
  MoonIcon,
  PaletteIcon,
  SearchIcon,
  SmartphoneIcon,
  SunIcon,
  TabletIcon,
  TerminalIcon,
} from "lucide-react"

import { REGISTRY_BASE_URL } from "@/app/_lib/registry-base"
import {
  DENSITY_PRESETS,
  THEME_PRESETS,
  useThemeConfig,
} from "@/registry/hooks/use-theme-config"
import { cn } from "@/registry/lib/utils"
import { Badge } from "@/registry/ui/badge"
import { Button } from "@/registry/ui/button"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/registry/ui/input-group"
import { Separator } from "@/registry/ui/separator"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/registry/ui/sheet"
import type { SingleComponentItem } from "@/app/_demos/types"

/* ============================================================================
 * 1. 错误边界隔离器
 * ============================================================================ */
export class ComponentErrorBoundary extends React.Component<
  { children: React.ReactNode; name: string },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode; name: string }) {
    super(props)
    this.state = { hasError: false, message: "" }
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message }
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-xs text-destructive">
          渲染异常 ({this.props.name}): {this.state.message}
        </div>
      )
    }
    return this.props.children
  }
}

/* ============================================================================
 * 2. ① 单一组件走廊卡片 (SingleComponentCard) —— 1 行 4 列高颜值微舞台卡片
 *    上部：干净居中的实时交互微舞台；下部：中文标题 + 一句话描述 + 悬停查看代码/复制命令
 * ============================================================================ */
export function SingleComponentCard({
  item,
  onInspect,
}: {
  item: SingleComponentItem
  onInspect: (item: SingleComponentItem) => void
}) {
  const [copied, setCopied] = React.useState(false)
  const [variantIndex, setVariantIndex] = React.useState(0)
  const previews = item.variants ?? []
  const variantCount = previews.length
  const activeVariant =
    variantCount > 1 ? previews[variantIndex % variantCount] : undefined

  function handleQuickCopy(e: React.MouseEvent) {
    e.stopPropagation()
    const cmd = `npx shadcn@latest add ${REGISTRY_BASE_URL}/r/${item.registryName}.json`
    navigator.clipboard.writeText(cmd).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    })
  }

  function cycleVariant(event: React.MouseEvent) {
    event.stopPropagation()
    setVariantIndex((current) => (current + 1) % variantCount)
  }

  return (
    <article
      data-slot="single-component-card"
      className="group relative flex flex-col justify-between rounded-3xl border border-border/75 bg-card p-6 text-card-foreground shadow-2xs transition-all duration-200 hover:border-border hover:shadow-sm"
    >
      {/* 右上角：大图变体常驻切换；复制命令和源码仍在悬停时出现在它左侧 */}
      <div className="absolute top-3.5 right-3.5 z-20">
        <div className="pointer-events-none absolute top-0 right-full mr-1 flex items-center gap-1 opacity-0 transition-opacity duration-150 group-focus-within:pointer-events-auto group-focus-within:opacity-100 group-hover:pointer-events-auto group-hover:opacity-100">
          <Button
            type="button"
            variant="outline"
            size="icon-xs"
            className="bg-background/90 backdrop-blur-xs"
            aria-label={`复制 ${item.registryName} 安装命令`}
            title={`复制安装命令: add ${item.registryName}`}
            onClick={handleQuickCopy}
          >
            {copied ? (
              <CheckIcon className="text-success" />
            ) : (
              <TerminalIcon />
            )}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon-xs"
            className="bg-background/90 backdrop-blur-xs"
            aria-label={`查看 ${item.title} 调用代码`}
            title="查看源码路径与调用示例"
            onClick={() => onInspect(item)}
          >
            <Code2Icon />
          </Button>
        </div>
        {activeVariant ? (
          <Button
            type="button"
            variant="outline"
            size="xs"
            className="max-w-32"
            title={`下一变体。当前 ${activeVariant.label}`}
            aria-label={`切换 ${item.title} 的变体，当前 ${activeVariant.label}`}
            onClick={cycleVariant}
          >
            <span className="truncate font-mono">{activeVariant.label}</span>
          </Button>
        ) : null}
      </div>

      {/* 上部：独立留白微舞台（无套娃灰底，transform-gpu 封闭局部定位，组件可直接交互） */}
      <div className="relative flex min-h-[196px] w-full flex-1 transform-gpu items-center justify-center overflow-hidden px-1 py-3">
        <ComponentErrorBoundary
          key={activeVariant?.id ?? "default"}
          name={item.id}
        >
          <div className="flex w-full items-center justify-center">
            {activeVariant ? activeVariant.render() : item.render()}
          </div>
        </ComponentErrorBoundary>
      </div>

      {/* 下部：左下角标题 + 来源微标 + 一句话精炼说明 */}
      <div
        onClick={() => onInspect(item)}
        className="mt-3 flex cursor-pointer flex-col gap-1 pt-1"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-baseline gap-2">
            <h3 className="truncate text-sm font-semibold text-foreground">
              {item.title}
            </h3>
            <code className="truncate font-mono text-[11px] text-muted-foreground">
              {item.registryName}
            </code>
          </div>
          {item.sourceOrigin === "custom-fx" && (
            <span className="shrink-0 rounded-full border border-glow/30 bg-glow/12 px-2 py-0.5 text-[11px] font-medium text-foreground">
              动效
            </span>
          )}
        </div>
        <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
          {item.description}
        </p>
      </div>
    </article>
  )
}

/* ============================================================================
 * 3. 单一组件点击滑出详情抽屉 (查看 CLI 命令、源码路径与调用代码)
 * ============================================================================ */
export function SingleComponentInspectorSheet({
  item,
  onClose,
}: {
  item: SingleComponentItem | null
  onClose: () => void
}) {
  const [copiedCmd, setCopiedCmd] = React.useState(false)
  const [copiedCode, setCopiedCode] = React.useState(false)

  const cliCmd = item
    ? `npx shadcn@latest add ${REGISTRY_BASE_URL}/r/${item.registryName}.json`
    : ""

  return (
    <Sheet open={!!item} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="flex w-full flex-col gap-5 overflow-y-auto sm:max-w-lg">
        {item && (
          <>
            <SheetHeader>
              <div className="flex items-center gap-2">
                <SheetTitle>{item.title}</SheetTitle>
                <Badge variant="secondary" className="font-mono text-xs">
                  {item.registryName}
                </Badge>
              </div>
              <SheetDescription>{item.description}</SheetDescription>
            </SheetHeader>

            {/* 实时预览复现 */}
            <div className="flex min-h-44 transform-gpu items-center justify-center rounded-2xl border bg-muted/30 p-6">
              <ComponentErrorBoundary name={item.id}>
                {item.render()}
              </ComponentErrorBoundary>
            </div>

            {/* CLI 安装命令 */}
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-muted-foreground">
                CLI 安装命令（业务项目一键拉取）
              </span>
              <div className="flex items-center justify-between gap-2 rounded-xl border bg-muted/40 px-3 py-2 font-mono text-xs">
                <span className="truncate">{cliCmd}</span>
                <Button
                  variant="ghost"
                  size="icon-xs"
                  aria-label="复制 CLI 命令"
                  onClick={() => {
                    navigator.clipboard.writeText(cliCmd)
                    setCopiedCmd(true)
                    setTimeout(() => setCopiedCmd(false), 1600)
                  }}
                >
                  {copiedCmd ? (
                    <CheckIcon className="text-success" />
                  ) : (
                    <CopyIcon />
                  )}
                </Button>
              </div>
            </div>

            {/* 本地文件路径 */}
            <div className="flex flex-col gap-1">
              <span className="text-xs font-medium text-muted-foreground">
                本地仓库源码位置
              </span>
              <code className="rounded-lg border bg-background px-3 py-2 font-mono text-xs">
                {item.sourcePath}
              </code>
            </div>

            {/* 标准调用示例 */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">
                  标准调用代码
                </span>
                <Button
                  variant="ghost"
                  size="xs"
                  onClick={() => {
                    navigator.clipboard.writeText(item.usageSnippet)
                    setCopiedCode(true)
                    setTimeout(() => setCopiedCode(false), 1600)
                  }}
                >
                  {copiedCode ? (
                    <CheckIcon className="text-success" />
                  ) : (
                    <CopyIcon />
                  )}
                  <span>{copiedCode ? "已复制" : "复制代码"}</span>
                </Button>
              </div>
              <pre className="overflow-x-auto rounded-xl border bg-muted/40 p-4 font-mono text-xs leading-relaxed">
                <code>{item.usageSnippet}</code>
              </pre>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}

/* ============================================================================
 * 4. ② 组合组件大展位卡片 (PreviewBooth) —— 供复合业务块与大布局使用
 * ============================================================================ */
export interface PreviewBoothProps {
  id: string
  title: string
  registryName?: string
  sourceOrigin: "official-v4" | "custom-fx" | "custom-block" | "tokens"
  sourcePath: string
  description: string
  children: React.ReactNode
  usageSnippet: string
}

type ViewportPreset = "full" | "split" | "mobile"

const ORIGIN_BADGE: Record<
  PreviewBoothProps["sourceOrigin"],
  { label: string; className: string }
> = {
  tokens: {
    label: "L0 令牌底座",
    className: "bg-info/12 text-info border-info/25",
  },
  "official-v4": {
    label: "官方组合范式",
    className: "bg-secondary text-secondary-foreground",
  },
  "custom-fx": {
    label: "L1-B 动效组合",
    className: "bg-glow/15 text-foreground border-glow/30",
  },
  "custom-block": {
    label: "L2 复合业务块",
    className: "bg-success/15 text-success border-success/30",
  },
}

const VIEWPORT_META: Record<ViewportPreset, { label: string; widthCls: string }> =
  {
    full: { label: "100%", widthCls: "max-w-full" },
    split: { label: "560px 分屏", widthCls: "max-w-[560px]" },
    mobile: { label: "375px 手机", widthCls: "max-w-[375px]" },
  }

export function PreviewBooth({
  id,
  title,
  registryName,
  sourceOrigin,
  sourcePath,
  description,
  children,
  usageSnippet,
}: PreviewBoothProps) {
  const [tab, setTab] = React.useState<"preview" | "code">("preview")
  const [viewport, setViewport] = React.useState<ViewportPreset>("full")
  const [copiedCmd, setCopiedCmd] = React.useState(false)

  const cliCommand = registryName
    ? `npx shadcn@latest add ${REGISTRY_BASE_URL}/r/${registryName}.json`
    : ""

  function copyInstall() {
    if (!cliCommand) return
    navigator.clipboard.writeText(cliCommand).then(() => {
      setCopiedCmd(true)
      setTimeout(() => setCopiedCmd(false), 1800)
    })
  }

  const originMeta = ORIGIN_BADGE[sourceOrigin]

  return (
    <section
      id={id}
      data-slot="preview-booth"
      className="flex scroll-mt-20 flex-col overflow-hidden rounded-3xl border bg-card text-card-foreground shadow-2xs"
    >
      <div className="flex flex-col gap-2 border-b bg-muted/25 px-5 py-3.5 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-sm font-semibold text-foreground">{title}</h2>
            <Badge
              variant="outline"
              className={cn("shrink-0 text-xs", originMeta.className)}
            >
              {originMeta.label}
            </Badge>
            {registryName && (
              <code className="shrink-0 rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-muted-foreground">
                {registryName}
              </code>
            )}
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            {description}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 self-start">
          <div className="hidden items-center rounded-lg border bg-background p-0.5 md:flex">
            <Button
              variant={viewport === "full" ? "secondary" : "ghost"}
              size="icon-xs"
              aria-label="100% 全宽视口"
              title="100% 全宽视口"
              onClick={() => setViewport("full")}
            >
              <MonitorIcon />
            </Button>
            <Button
              variant={viewport === "split" ? "secondary" : "ghost"}
              size="icon-xs"
              aria-label="560px 分屏窄栏"
              title="560px 分屏窄栏 (@container 测试)"
              onClick={() => setViewport("split")}
            >
              <TabletIcon />
            </Button>
            <Button
              variant={viewport === "mobile" ? "secondary" : "ghost"}
              size="icon-xs"
              aria-label="375px 手机视口"
              title="375px 手机视口"
              onClick={() => setViewport("mobile")}
            >
              <SmartphoneIcon />
            </Button>
          </div>

          {cliCommand && (
            <Button
              variant="outline"
              size="xs"
              onClick={copyInstall}
              className="font-mono text-xs"
            >
              {copiedCmd ? (
                <CheckIcon className="text-success" />
              ) : (
                <TerminalIcon />
              )}
              <span>{copiedCmd ? "已复制" : `add ${registryName}`}</span>
            </Button>
          )}

          <div className="flex items-center rounded-lg border bg-background p-0.5">
            <Button
              variant={tab === "preview" ? "secondary" : "ghost"}
              size="xs"
              onClick={() => setTab("preview")}
            >
              <EyeIcon />
              <span>预览</span>
            </Button>
            <Button
              variant={tab === "code" ? "secondary" : "ghost"}
              size="xs"
              onClick={() => setTab("code")}
            >
              <Code2Icon />
              <span>源码</span>
            </Button>
          </div>
        </div>
      </div>

      {tab === "preview" ? (
        <div className="bg-muted/10 p-4 md:p-6">
          {viewport !== "full" && (
            <div className="mb-3 flex items-center justify-center">
              <span className="rounded-full border bg-background px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                当前模拟容器宽度：{VIEWPORT_META[viewport].label}
              </span>
            </div>
          )}
          <div
            className={cn(
              "@container/main relative mx-auto w-full transform-gpu overflow-hidden transition-[max-width] duration-200",
              VIEWPORT_META[viewport].widthCls
            )}
          >
            <ComponentErrorBoundary name={id}>{children}</ComponentErrorBoundary>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-3 bg-muted/15 p-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 text-muted-foreground">
            <span>
              本地源码路径：<code className="text-foreground">{sourcePath}</code>
            </span>
            {cliCommand && (
              <span>
                注册表端点：
                <code className="text-foreground">/r/{registryName}.json</code>
              </span>
            )}
          </div>
          <pre className="overflow-x-auto rounded-xl border bg-background p-4 font-mono text-xs leading-relaxed text-foreground">
            <code>{usageSnippet}</code>
          </pre>
        </div>
      )}
    </section>
  )
}

/* ============================================================================
 * 5. 顶栏四入口导航外壳：单一组件 / 组合组件 / 设计底座 / 图像资源
 * ============================================================================ */
export type GalleryView = "singles" | "compounds" | "tokens" | "assets"

/** 旧命名别名：页面已在 PR3 切换到 GalleryView，保留以免外部引用断裂 */
export type CorridorView = GalleryView

export function GalleryShell({
  activeView,
  onViewChange,
  singleCount,
  compoundCount,
  visualAssetCount,
  totalRegistryCount,
  searchQuery,
  onSearchChange,
  subToolbar,
  children,
}: {
  activeView: GalleryView
  onViewChange: (view: GalleryView) => void
  singleCount: number
  compoundCount: number
  visualAssetCount: number
  totalRegistryCount: number
  searchQuery: string
  onSearchChange: (q: string) => void
  subToolbar?: React.ReactNode
  children: React.ReactNode
}) {
  const { skin, setSkin, mode, toggleMode, density, setDensity } =
    useThemeConfig()

  return (
    <div className="flex min-h-svh flex-col bg-background text-foreground">
      {/* 吸顶主控栏 */}
      <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1600px] flex-col gap-2.5 px-4 py-2.5 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* 品牌与核心一级板块切换（单一组件 vs 组合组件） */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <div className="flex size-8 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                  <LayersIcon className="size-4" />
                </div>
                <span className="text-sm font-semibold">Agent UI 组件走廊</span>
                <Badge variant="secondary" className="tabular-nums">
                  {totalRegistryCount} 项已编译
                </Badge>
              </div>

              <Separator
                orientation="vertical"
                className="hidden data-[orientation=vertical]:h-5 sm:block"
              />

              {/* 四个顶级板块：单一组件 → 组合组件 → 设计底座 → 图像资源 */}
              <nav
                aria-label="组件画廊入口"
                className="flex items-center rounded-xl border bg-muted/40 p-0.5"
              >
                <Button
                  variant={activeView === "singles" ? "default" : "ghost"}
                  size="xs"
                  onClick={() => onViewChange("singles")}
                  title="原子组件卡片墙：一行四列，可直接交互"
                >
                  <CompassIcon className="size-3.5" />
                  <span>单一组件</span>
                  <span className="font-mono text-xs opacity-80 tabular-nums">
                    ({singleCount})
                  </span>
                </Button>
                <Button
                  variant={activeView === "compounds" ? "default" : "ghost"}
                  size="xs"
                  onClick={() => onViewChange("compounds")}
                  title="复合块与整块页面的全宽预览，含该块的源码附件"
                >
                  <BlocksIcon className="size-3.5" />
                  <span>组合组件</span>
                  <span className="font-mono text-xs opacity-80 tabular-nums">
                    ({compoundCount})
                  </span>
                </Button>
                <Button
                  variant={activeView === "tokens" ? "default" : "ghost"}
                  size="xs"
                  onClick={() => onViewChange("tokens")}
                  title="L0 令牌、中文混排与多皮肤主题"
                >
                  <PaletteIcon className="size-3.5" />
                  <span>设计底座</span>
                </Button>
                <Button
                  variant={activeView === "assets" ? "default" : "ghost"}
                  size="xs"
                  onClick={() => onViewChange("assets")}
                  title="科研角色、LLM 服务商与智能体客户端的统一图像资源目录"
                >
                  <ImageIcon className="size-3.5" />
                  <span>图像资源</span>
                  <span className="font-mono text-xs opacity-80 tabular-nums">
                    ({visualAssetCount})
                  </span>
                </Button>
              </nav>
            </div>

            {/* 右侧：检索 + 9 皮肤/密度/亮暗实时切换（9 × 2 × 3 = 54 态） */}
            <div className="flex flex-wrap items-center gap-2">
              <InputGroup className="h-8 w-44 sm:w-56">
                <InputGroupAddon align="inline-start">
                  <SearchIcon className="size-3.5 text-muted-foreground" />
                </InputGroupAddon>
                <InputGroupInput
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="搜索组件名、标签或功能…"
                  className="h-7 text-xs"
                />
              </InputGroup>

              <div className="flex items-center gap-1.5 rounded-lg border bg-muted/40 p-0.5 pl-2">
                <span className="text-2xs text-muted-foreground">皮肤</span>
                <div
                  role="group"
                  aria-label="切换主题皮肤"
                  className="flex items-center gap-0.5"
                >
                  {THEME_PRESETS.map((preset) => (
                    <button
                      key={preset.value}
                      type="button"
                      aria-label={`${preset.label}：${preset.description}`}
                      aria-pressed={skin === preset.value}
                      title={`${preset.label} — ${preset.description}`}
                      onClick={() => setSkin(preset.value)}
                      className="grid size-6 place-items-center rounded-full transition-colors hover:bg-muted"
                    >
                      <span
                        data-theme={preset.value}
                        className="flex items-center justify-center"
                      >
                        <span
                          className={cn(
                            "size-3 rounded-full border border-foreground/15",
                            skin === preset.value &&
                              "ring-2 ring-ring ring-offset-1 ring-offset-background"
                          )}
                          style={{ backgroundColor: "var(--primary)" }}
                        />
                      </span>
                    </button>
                  ))}
                </div>
                <span className="min-w-14 pr-1.5 text-xs font-medium">
                  {THEME_PRESETS.find((preset) => preset.value === skin)?.label ??
                    skin}
                </span>
              </div>

              <div
                role="group"
                aria-label="切换间距密度"
                className="hidden items-center rounded-lg border bg-muted/40 p-0.5 md:flex"
              >
                {DENSITY_PRESETS.map((d) => (
                  <Button
                    key={d.value}
                    variant={density === d.value ? "secondary" : "ghost"}
                    size="xs"
                    title={`Spacing 缩放 ${d.scale}`}
                    onClick={() => setDensity(d.value)}
                  >
                    {d.label}
                  </Button>
                ))}
              </div>

              <Button
                variant="outline"
                size="icon-sm"
                aria-label="切换亮暗模式"
                onClick={toggleMode}
              >
                {mode === "dark" ? (
                  <SunIcon className="size-4" />
                ) : (
                  <MoonIcon className="size-4" />
                )}
              </Button>
            </div>
          </div>

          {/* 二级分类筛选栏（如单一组件下的分类胶囊） */}
          {subToolbar && <div className="pt-0.5">{subToolbar}</div>}
        </div>
      </header>

      {/* 主内容画布：无左侧挤压，给一行 4 列卡片充足呼吸空间！ */}
      <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-6 lg:px-8">
        {children}
      </main>
    </div>
  )
}
