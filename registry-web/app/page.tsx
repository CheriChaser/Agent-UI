"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowRightIcon, ExternalLinkIcon } from "lucide-react"

import {
  GalleryShell,
  PreviewBooth,
  SingleComponentCard,
  SingleComponentInspectorSheet,
  type GalleryView,
} from "@/app/_components/gallery-shell"
import { CatalogAssetCard } from "@/app/_components/catalog-asset-card"
import {
  COMPOUND_BLOCK_ENTRIES,
  SINGLE_CATEGORY_LABELS,
  SINGLE_COMPONENT_ITEMS,
  tokensTypographyDemo,
  type ShowcaseEntry,
  type SingleComponentCategory,
  type SingleComponentItem,
} from "@/app/_demos"
import { BATCH_SLICES } from "@/app/_demos/batch-slices"
import { VisualAssetGalleryDemo } from "@/app/_demos/visual-assets.demo"
import {
  GALLERY_ASSETS,
  GALLERY_PLACEMENTS,
  PLACEMENT_BY_ID,
  type GalleryAsset,
  type GalleryPlacement,
} from "@/app/_lib/gallery-index"
import {
  batchSliceHref,
  readGalleryHash,
  replaceGalleryHash,
  scrollToElement,
} from "@/app/_lib/gallery-hash"
import { Button } from "@/registry/ui/button"
import { VISUAL_ASSETS } from "@/registry/ui/visual-assets"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/registry/ui/empty"

/* ============================================================================
 * 组件画廊：四个顶级板块
 *
 *  ① 单一组件  ② 组合组件  ③ 设计底座  ④ 图像资源
 * 图像资源板有独立搜索与分类；它的批量页只用于交互验收，不重复并入组合组件。
 * 计数全部来自 demo 数组、VISUAL_ASSETS 与 GALLERY_ASSETS，页面不写死总数。
 * ============================================================================ */

const PAGE_PLACEMENT_BY_ASSET = new Map<string, GalleryPlacement>()
const BATCH_PLACEMENT_BY_ASSET = new Map<string, GalleryPlacement>()
for (const placement of GALLERY_PLACEMENTS) {
  const bucket =
    placement.surface === "page"
      ? PAGE_PLACEMENT_BY_ASSET
      : BATCH_PLACEMENT_BY_ASSET
  if (!bucket.has(placement.asset)) bucket.set(placement.asset, placement)
}

/** 批量画廊里的单件卡（16 张）：并入「单一组件」 */
const BATCH_ITEMS = BATCH_SLICES.flatMap((slice) => slice.items ?? [])

/** 按 id 去重后再合并，避免同一个组件在卡片墙上出现两次 */
const ALL_SINGLES: SingleComponentItem[] = (() => {
  const seen = new Set<string>()
  const merged: SingleComponentItem[] = []
  for (const item of [...SINGLE_COMPONENT_ITEMS, ...BATCH_ITEMS]) {
    const key = item.registryName || item.id
    if (seen.has(key)) continue
    seen.add(key)
    merged.push(item)
  }
  return merged
})()

/** 批量画廊里带展位的切片：并入「组合组件」，图像资源有独立板块不重复计入。 */
const BATCH_BOOTH_GROUPS = BATCH_SLICES.filter(
  (slice) => slice.id !== "visual-assets" && (slice.entries?.length ?? 0) > 0
)

const PAGE_COMPOUNDS = COMPOUND_BLOCK_ENTRIES
const BATCH_BOOTH_COUNT = BATCH_BOOTH_GROUPS.reduce(
  (total, slice) => total + (slice.entries?.length ?? 0),
  0
)
const COMPOUND_COUNT = PAGE_COMPOUNDS.length + BATCH_BOOTH_COUNT

const SINGLE_CATEGORY_ORDER: Array<"all" | SingleComponentCategory> = [
  "all",
  "agent",
  "motion",
  "form-glue",
  "feedback-display",
  "nav-overlay",
]

const SCENE_LINKS = [
  { href: "research-canvas/", label: "研究画布整页", hint: "节点、选区与产物" },
  { href: "research-workbench/", label: "研究工作台整页", hint: "问答 + 证据链" },
  { href: "template/", label: "工作台模板整页", hint: "侧边栏 + 内容区骨架" },
]

/** demo 里的 sourcePath 带 `registry-web/` 前缀，资产 path 不带；比对前先归一 */
/** 依赖关系来自 registry.json 的 registryDependencies，不用目录推断（同目录常常放多个无关块） */
const ASSET_BY_NAME = new Map(GALLERY_ASSETS.map((asset) => [asset.name, asset]))

const BOOTH_REGISTRY_NAMES = [
  ...new Set(
    GALLERY_PLACEMENTS.filter((placement) => placement.kind === "booth").map(
      (placement) => placement.asset
    )
  ),
]

/** 从所有展位块出发沿依赖闭包走一遍，得到「只要逛这块就一定能看到」的资产 */
const REACHABLE_FROM_BOOTHS = (() => {
  const seen = new Set<string>()
  const queue = [...BOOTH_REGISTRY_NAMES]
  while (queue.length > 0) {
    const name = queue.pop()
    if (!name || seen.has(name)) continue
    seen.add(name)
    for (const dep of ASSET_BY_NAME.get(name)?.dependencies ?? []) {
      if (ASSET_BY_NAME.has(dep)) queue.push(dep)
    }
  }
  return seen
})()

/** 依赖闭包里找不到的内部源码：收进页尾折叠区，不让它凭空消失 */
const UNATTACHED_SOURCE = GALLERY_ASSETS.filter(
  (asset) =>
    asset.coverage === "internal" && !REACHABLE_FROM_BOOTHS.has(asset.name)
)

/** 单个展位最多列 6 个直接依赖，剩下的折叠成 +N */
const MAX_VISIBLE_DEPS = 6

function matchesText(query: string, ...fields: Array<string | undefined>) {
  return fields.some((field) => (field ?? "").toLowerCase().includes(query))
}

function dependenciesOf(entry: ShowcaseEntry) {
  if (!entry.registryName) return []
  const asset = ASSET_BY_NAME.get(entry.registryName)
  if (!asset) return []
  return asset.dependencies
    .map((name) => ASSET_BY_NAME.get(name))
    .filter((dep): dep is GalleryAsset => Boolean(dep) && dep?.type !== "theme")
}

export default function GalleryHomePage() {
  const [view, setView] = React.useState<GalleryView>("singles")
  const [query, setQuery] = React.useState("")
  const [inspectingItem, setInspectingItem] =
    React.useState<SingleComponentItem | null>(null)

  // ① 单一组件
  const [activeCategory, setActiveCategory] = React.useState<
    "all" | SingleComponentCategory
  >("all")

  // ② 组合组件：总览复合块 + 批量画廊切片
  const [activeCompoundGroup, setActiveCompoundGroup] =
    React.useState<string>("page")

  // 深链待滚动目标 + 批量画廊提示
  const [pendingScroll, setPendingScroll] = React.useState<string | null>(null)
  const [batchNotice, setBatchNotice] = React.useState<{
    slice: string
    from: "placement" | "slice"
  } | null>(null)

  const q = query.trim().toLowerCase()

  /* ---------------------------- 搜索与筛选 ---------------------------- */

  const searchedSingles = React.useMemo(() => {
    if (!q) return ALL_SINGLES
    return ALL_SINGLES.filter((item) =>
      matchesText(q, item.title, item.registryName, item.description, item.keywords)
    )
  }, [q])

  const groupEntries: ShowcaseEntry[] = React.useMemo(() => {
    if (activeCompoundGroup === "page") return PAGE_COMPOUNDS
    const slice = BATCH_BOOTH_GROUPS.find((s) => s.id === activeCompoundGroup)
    return slice?.entries ?? []
  }, [activeCompoundGroup])

  const visibleSingles = React.useMemo(() => {
    if (activeCategory === "all") return searchedSingles
    return searchedSingles.filter((item) => item.category === activeCategory)
  }, [searchedSingles, activeCategory])

  const categoryCounts = React.useMemo(() => {
    const counts: Record<"all" | SingleComponentCategory, number> = {
      all: searchedSingles.length,
      agent: 0,
      motion: 0,
      "form-glue": 0,
      "feedback-display": 0,
      "nav-overlay": 0,
    }
    for (const item of searchedSingles) counts[item.category] += 1
    return counts
  }, [searchedSingles])

  const visibleCompounds = React.useMemo(() => {
    if (!q) return groupEntries
    return groupEntries.filter((entry) =>
      matchesText(
        q,
        entry.title,
        entry.navTitle,
        entry.description,
        entry.keywords,
        entry.registryName
      )
    )
  }, [groupEntries, q])

  const themeAssets = React.useMemo(
    () => GALLERY_ASSETS.filter((asset) => asset.type === "theme"),
    []
  )

  const matchedSingles = searchedSingles.length
  const matchedCompounds = React.useMemo(() => {
    if (!q) return COMPOUND_COUNT
    const pageHits = PAGE_COMPOUNDS.filter((entry) =>
      matchesText(q, entry.title, entry.navTitle, entry.description, entry.keywords)
    ).length
    const batchHits = BATCH_BOOTH_GROUPS.reduce(
      (total, slice) =>
        total +
        (slice.entries ?? []).filter((entry) =>
          matchesText(q, entry.title, entry.navTitle, entry.description, entry.keywords)
        ).length,
      0
    )
    return pageHits + batchHits
  }, [q])

  /* ------------------------------- 深链 ------------------------------- */

  const goToPlacement = React.useCallback((placement: GalleryPlacement) => {
    if (placement.surface === "batch") {
      setBatchNotice({ slice: placement.slice, from: "placement" })
      return
    }
    setBatchNotice(null)
    if (placement.slice === "compounds") {
      setView("compounds")
      setActiveCompoundGroup("page")
    } else if (placement.slice === "singles") {
      setView("singles")
      setActiveCategory("all")
    } else if (placement.slice === "assets") {
      setView("assets")
    } else {
      setView("tokens")
    }
    setPendingScroll(placement.id)
    replaceGalleryHash(placement.id)
  }, [])

  const applyGalleryHash = React.useCallback(() => {
    const target = readGalleryHash()
    if (!target) return

    if (target.kind === "slice") {
      const slice = BATCH_BOOTH_GROUPS.find((s) => s.id === target.id)
      if (slice) {
        setView("compounds")
        setActiveCompoundGroup(slice.id)
        setPendingScroll(`group-${slice.id}`)
      }
      return
    }
    if (target.kind === "card") {
      // 只有主题卡还在卡片墙外；其余资产的卡片已并入三个板块
      const asset = GALLERY_ASSETS.find((item) => item.name === target.id)
      if (asset?.type === "theme") {
        setView("tokens")
        setPendingScroll(`card-${target.id}`)
      } else {
        replaceGalleryHash("")
      }
      return
    }

    const placement = PLACEMENT_BY_ID.get(target.id)
    if (placement) {
      goToPlacement(placement)
      return
    }
    replaceGalleryHash("")
  }, [goToPlacement])

  React.useEffect(() => {
    applyGalleryHash()
    window.addEventListener("hashchange", applyGalleryHash)
    return () => window.removeEventListener("hashchange", applyGalleryHash)
  }, [applyGalleryHash])

  React.useEffect(() => {
    if (!pendingScroll) return
    const raf = requestAnimationFrame(() => {
      scrollToElement(pendingScroll)
      setPendingScroll(null)
    })
    return () => cancelAnimationFrame(raf)
  }, [pendingScroll, view, activeCategory, activeCompoundGroup])

  /* ------------------------------ 交互 ------------------------------ */

  function changeView(next: GalleryView) {
    setView(next)
    setBatchNotice(null)
    setPendingScroll(null)
    replaceGalleryHash("")
  }

  /* ---------------------------- 二级工具栏 ---------------------------- */

  const singlesToolbar = (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div
        role="group"
        aria-label="单一组件分类"
        className="flex flex-wrap items-center gap-1.5"
      >
        {SINGLE_CATEGORY_ORDER.map((cat) => {
          const label = cat === "all" ? "全部组件" : SINGLE_CATEGORY_LABELS[cat]
          const selected = activeCategory === cat
          return (
            <Button
              key={cat}
              variant={selected ? "secondary" : "ghost"}
              size="xs"
              aria-pressed={selected}
              onClick={() => setActiveCategory(cat)}
            >
              <span>{label}</span>
              <span className="font-mono text-xs text-muted-foreground tabular-nums">
                {categoryCounts[cat]}
              </span>
            </Button>
          )
        })}
      </div>

      <span className="hidden text-xs text-muted-foreground xl:inline">
        卡片内组件均可直接交互 · 点击标题或右上角图标查看源码与 CLI 安装命令
      </span>
    </div>
  )

  const compoundsToolbar = (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div
        role="group"
        aria-label="组合组件分组"
        className="flex flex-wrap items-center gap-1.5"
      >
        <Button
          variant={activeCompoundGroup === "page" ? "secondary" : "ghost"}
          size="xs"
          aria-pressed={activeCompoundGroup === "page"}
          onClick={() => setActiveCompoundGroup("page")}
        >
          <span>整页与复合块</span>
          <span className="font-mono text-xs text-muted-foreground tabular-nums">
            {PAGE_COMPOUNDS.length}
          </span>
        </Button>
        {BATCH_BOOTH_GROUPS.map((slice) => {
          const selected = activeCompoundGroup === slice.id
          return (
            <Button
              key={slice.id}
              variant={selected ? "secondary" : "ghost"}
              size="xs"
              aria-pressed={selected}
              title={slice.hint}
              onClick={() => setActiveCompoundGroup(slice.id)}
            >
              <span>{slice.label}</span>
              <span className="font-mono text-xs text-muted-foreground tabular-nums">
                {slice.entries?.length ?? 0}
              </span>
            </Button>
          )
        })}
      </div>

      <span className="hidden text-xs text-muted-foreground lg:inline">
        支持右上角切换 100% / 560px 分屏 / 375px 手机视口，验证 @container 容器自适应
      </span>
    </div>
  )

  const batchNoticeSlice = batchNotice
    ? BATCH_SLICES.find((slice) => slice.id === batchNotice.slice)
    : undefined
  const batchNoticeBar = batchNotice ? (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-info/30 bg-info/8 px-3 py-2 text-xs">
      <span className="text-muted-foreground">
        {batchNotice.from === "slice"
          ? `批量画廊切片「${batchNoticeSlice?.label ?? batchNotice.slice}」：`
          : `该组件在批量画廊的「${batchNoticeSlice?.label ?? batchNotice.slice}」切片里：`}
      </span>
      <Button variant="outline" size="xs" asChild>
        <a href={batchSliceHref(batchNotice.slice)}>
          打开 /batch/#slice-{batchNotice.slice}
          <ArrowRightIcon />
        </a>
      </Button>
    </div>
  ) : null

  const subToolbar =
    view === "singles"
      ? singlesToolbar
      : view === "compounds"
        ? compoundsToolbar
        : undefined

  /* ------------------------------ 渲染 ------------------------------ */

  return (
    <>
      <GalleryShell
        activeView={view}
        onViewChange={changeView}
        singleCount={ALL_SINGLES.length}
        compoundCount={COMPOUND_COUNT}
        visualAssetCount={VISUAL_ASSETS.length}
        totalRegistryCount={GALLERY_ASSETS.length}
        searchQuery={query}
        onSearchChange={setQuery}
        subToolbar={
          <>
            {batchNoticeBar}
            {subToolbar}
          </>
        }
      >
        {/* ① 单一组件 ------------------------------------------------ */}
        {view === "singles" &&
          (visibleSingles.length === 0 ? (
            <Empty className="rounded-3xl border py-16">
              <EmptyHeader>
                <EmptyTitle>没有匹配的单一组件</EmptyTitle>
                <EmptyDescription>
                  试试「会话」「审批」「画布」「动效」，或清空分类筛选。
                </EmptyDescription>
              </EmptyHeader>
              {matchedCompounds > 0 && (
                <EmptyContent>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setView("compounds")
                      setPendingScroll(null)
                    }}
                  >
                    在「组合组件」中找到 {matchedCompounds} 个匹配项 →
                  </Button>
                </EmptyContent>
              )}
            </Empty>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {visibleSingles.map((item) => (
                <div key={item.id} id={item.id} className="grid min-w-0 scroll-mt-28">
                  <SingleComponentCard item={item} onInspect={setInspectingItem} />
                </div>
              ))}
            </div>
          ))}

        {/* ② 组合组件 ------------------------------------------------ */}
        {view === "compounds" && (
          <div className="flex flex-col gap-6">
            <div className="flex flex-wrap items-center gap-2 rounded-2xl border bg-muted/20 px-4 py-3 text-xs text-muted-foreground">
              <span>整页场景：</span>
              {SCENE_LINKS.map((scene) => (
                <Button key={scene.href} variant="outline" size="xs" asChild>
                  <a href={scene.href} title={scene.hint}>
                    {scene.label}
                    <ExternalLinkIcon />
                  </a>
                </Button>
              ))}
              <span className="mx-1 hidden h-4 w-px bg-border sm:block" />
              <span>批量画廊独立页：</span>
              <Button variant="outline" size="xs" asChild>
                <a href="batch/">
                  /batch
                  <ExternalLinkIcon />
                </a>
              </Button>
            </div>

            {visibleCompounds.length === 0 ? (
              <Empty className="rounded-3xl border py-16">
                <EmptyHeader>
                  <EmptyTitle>这一组没有匹配的组合组件</EmptyTitle>
                  <EmptyDescription>
                    {q
                      ? "换个关键词，或切到其它分组。"
                      : "试试「workbench」「composer」「审批」，或切到其它分组。"}
                  </EmptyDescription>
                </EmptyHeader>
                {matchedSingles > 0 && (
                  <EmptyContent>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setView("singles")
                        setPendingScroll(null)
                      }}
                    >
                      在「单一组件」中找到 {matchedSingles} 个匹配项 →
                    </Button>
                  </EmptyContent>
                )}
              </Empty>
            ) : (
              <div
                id={`group-${activeCompoundGroup}`}
                className="flex scroll-mt-28 flex-col gap-6"
              >
                {visibleCompounds.map((entry) => {
                  const attachments = dependenciesOf(entry)
                  return (
                    <div key={entry.id} className="flex flex-col gap-2">
                      <PreviewBooth
                        id={entry.id}
                        title={entry.title}
                        registryName={entry.registryName}
                        sourceOrigin={entry.sourceOrigin}
                        sourcePath={entry.sourcePath}
                        description={entry.description}
                        usageSnippet={entry.usageSnippet}
                      >
                        {entry.render()}
                      </PreviewBooth>
                      {attachments.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 px-1 text-xs text-muted-foreground">
                          <span>依赖</span>
                          {attachments.slice(0, MAX_VISIBLE_DEPS).map((dep) => (
                            <code
                              key={dep.name}
                              className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs"
                              title={`registry-web/${dep.path}`}
                            >
                              {dep.name}
                            </code>
                          ))}
                          {attachments.length > MAX_VISIBLE_DEPS && (
                            <span className="tabular-nums">
                              +{attachments.length - MAX_VISIBLE_DEPS}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}

            {UNATTACHED_SOURCE.length > 0 && (
              <details className="rounded-2xl border border-dashed px-4 py-3 text-xs text-muted-foreground">
                <summary className="cursor-pointer select-none">
                  依赖闭包里找不到的内部源码 · {UNATTACHED_SOURCE.length} 项
                </summary>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {UNATTACHED_SOURCE.map((asset) => (
                    <code
                      key={asset.name}
                      className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs"
                      title={`registry-web/${asset.path}`}
                    >
                      {asset.name}
                    </code>
                  ))}
                </div>
              </details>
            )}
          </div>
        )}

        {/* ③ 设计底座 ------------------------------------------------ */}
        {view === "tokens" && (
          <div className="flex flex-col gap-6">
            <PreviewBooth
              id={tokensTypographyDemo.id}
              title={tokensTypographyDemo.title}
              registryName={tokensTypographyDemo.registryName}
              sourceOrigin={tokensTypographyDemo.sourceOrigin}
              sourcePath={tokensTypographyDemo.sourcePath}
              description={tokensTypographyDemo.description}
              usageSnippet={tokensTypographyDemo.usageSnippet}
            >
              {tokensTypographyDemo.render()}
            </PreviewBooth>

            <section className="flex flex-col gap-3">
              <div className="flex flex-wrap items-baseline gap-2">
                <h2 className="text-sm font-semibold text-foreground">主题皮肤</h2>
                <span className="text-xs text-muted-foreground">
                  九套皮肤共用同一组语义变量；顶栏可实时切换
                </span>
                <a
                  href="/themes/"
                  className="ml-auto inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  亮暗并排对照
                  <ArrowRightIcon className="size-3" />
                </a>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {themeAssets.map((asset) => (
                  <div key={asset.name} id={`card-${asset.name}`} className="scroll-mt-28">
                    <CatalogAssetCard asset={asset} previewLabel="使用这套主题" />
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* ④ 图像资源 / 独立 Logo 组件库 ------------------------------------------------ */}
        {view === "assets" && (
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border bg-card px-4 py-3 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-foreground">
                  独立 Logo 组件库（自研头像 + LLM 厂商 + 客户端）
                </span>
                <span className="text-muted-foreground">
                  可单独访问纯净走廊页或通过 <code className="rounded bg-muted px-1 py-0.5 font-mono">logo-kit</code> 一键安装
                </span>
              </div>
              <Link
                href="/logos/"
                className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted"
              >
                打开独立 Logo 走廊
                <ArrowRightIcon className="size-3" />
              </Link>
            </div>
            <PreviewBooth
              id="block-visual-asset-board"
              title="统一图像资源库"
              registryName="block-visual-asset-board"
              sourceOrigin="custom-block"
              sourcePath="registry-web/registry/blocks/assets/visual-asset-board.tsx"
              description="自研头像、LLM 与服务商、智能体客户端共用目录；支持二级分组、整墙亮暗底对照、JSX/SVG 一键复制与多尺寸原图下载。"
              usageSnippet={`import { VisualAssetBoard } from "@/components/blocks/assets/visual-asset-board"

<VisualAssetBoard />`}
            >
              <VisualAssetGalleryDemo query={query} searchable={false} />
            </PreviewBooth>
          </div>
        )}
      </GalleryShell>

      <SingleComponentInspectorSheet
        item={inspectingItem}
        onClose={() => setInspectingItem(null)}
      />
    </>
  )
}
