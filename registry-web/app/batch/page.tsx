"use client"

import * as React from "react"
import { ArrowLeftIcon, MoonIcon, SunIcon } from "lucide-react"

import {
  PreviewBooth,
  SingleComponentCard,
  SingleComponentInspectorSheet,
} from "@/app/_components/gallery-shell"
import { BATCH_SLICES, BLOCK_SLICES } from "@/app/_demos/batch-slices"
import { readGalleryHash, replaceGalleryHash } from "@/app/_lib/gallery-hash"
import type { SingleComponentItem } from "@/app/_demos/types"
import { THEME_PRESETS, useThemeConfig } from "@/registry/hooks/use-theme-config"
import { cn } from "@/registry/lib/utils"
import { Button } from "@/registry/ui/button"

/**
 * 批量组件画廊：按 slice 平铺，一屏内只渲染一组，
 * 方便逐片核对暗色对比度与容器查询断点，而不被十几个展位同时抢注意力。
 *
 * 片数、组件数与副标题里的分类计数全部由 demo 数组求和得出，
 * 新增一个 slice 不需要再改文案。
 *
 * 深链：/batch/#slice-q1 直接落到对应切片，切换切片时用 replaceState 同步，
 * 从总览页「查看批量画廊」跳过来不会丢上下文。
 *
 * 切片表在 app/_demos/batch-slices.ts：总览页的「单一组件 / 组合组件」也读同一份，
 * 两个页面不会出现「这边有、那边没有」的漂移。
 */
const SLICES = BATCH_SLICES

function sliceCount(slice: (typeof SLICES)[number]) {
  return (slice.entries?.length ?? 0) + (slice.items?.length ?? 0)
}

const SLICE_COUNT = SLICES.length
/** 展位数与单件卡数分开统计：品牌片两者都有，按 slice 计数会让「组」相加超出总数 */
const BOOTH_COUNT = SLICES.reduce(
  (total, slice) => total + (slice.entries?.length ?? 0),
  0
)
const CARD_COUNT = SLICES.reduce(
  (total, slice) => total + (slice.items?.length ?? 0),
  0
)
const COMPONENT_COUNT = BOOTH_COUNT + CARD_COUNT

export default function BatchGalleryPage() {
  const [activeId, setActiveId] = React.useState<string>(BLOCK_SLICES[0].id)
  const [inspectingItem, setInspectingItem] =
    React.useState<SingleComponentItem | null>(null)
  const active = SLICES.find((slice) => slice.id === activeId) ?? SLICES[0]
  const { mode, skin, setSkin, toggleMode, mounted } = useThemeConfig()

  // 支持 /batch/#slice-q1：从总览页跳过来时直接落到对应切片
  React.useEffect(() => {
    const target = readGalleryHash()
    if (target?.kind !== "slice") return
    if (SLICES.some((slice) => slice.id === target.id)) setActiveId(target.id)
  }, [])

  function selectSlice(sliceId: string) {
    setActiveId(sliceId)
    replaceGalleryHash(`slice-${sliceId}`)
  }

  const entries = active.entries ?? []
  const items = active.items ?? []

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border/70 bg-background/85 backdrop-blur-sm">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon-xs" asChild aria-label="返回组件画廊">
                <a href="../" title="返回组件画廊（单一组件 / 组合组件 / 设计底座 / 图像资源）">
                  <ArrowLeftIcon />
                </a>
              </Button>
              <h1 className="truncate text-base font-semibold tracking-tight">
                批量组件画廊 · {COMPONENT_COUNT} 件
              </h1>
            </div>
            <p className="truncate text-xs text-muted-foreground">
              {SLICE_COUNT} 个 slice · {BOOTH_COUNT} 个展位 + {CARD_COUNT} 张单件卡 ·
              数据全部来自确定性 fixtures
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* 皮肤与亮暗分开：暗色对比度是这批组件的主要验收项，单键切换最省事 */}
            <div className="flex items-center gap-1 rounded-full border border-border/70 p-0.5">
              {THEME_PRESETS.map((preset) => (
                <Button
                  key={preset.value}
                  size="xs"
                  variant={skin === preset.value ? "secondary" : "ghost"}
                  aria-pressed={skin === preset.value}
                  title={preset.description}
                  onClick={() => setSkin(preset.value)}
                >
                  {preset.label}
                </Button>
              ))}
            </div>
            <Button
              size="xs"
              variant="outline"
              onClick={toggleMode}
              aria-label={mode === "dark" ? "切换到浅色模式" : "切换到深色模式"}
            >
              {mode === "dark" ? <SunIcon /> : <MoonIcon />}
              <span>{mounted ? (mode === "dark" ? "浅色" : "深色") : "主题"}</span>
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:items-start">
        <nav
          aria-label="批次切片"
          className="flex shrink-0 gap-1 overflow-x-auto pb-1 lg:sticky lg:top-20 lg:w-56 lg:flex-col lg:overflow-visible lg:pb-0"
        >
          {SLICES.map((slice) => {
            const selected = slice.id === active.id
            return (
              <button
                key={slice.id}
                type="button"
                aria-current={selected ? "true" : undefined}
                onClick={() => selectSlice(slice.id)}
                className={cn(
                  "flex shrink-0 flex-col items-start gap-0.5 rounded-xl px-3 py-2 text-left transition-colors",
                  "focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none",
                  selected
                    ? "bg-primary/12 text-foreground"
                    : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                )}
              >
                <span className="flex w-full items-center gap-2">
                  <span className="text-sm font-medium">{slice.label}</span>
                  <span className="ml-auto text-xs tabular-nums text-muted-foreground">
                    {sliceCount(slice)}
                  </span>
                </span>
                <span className="hidden max-w-full truncate text-xs text-muted-foreground lg:block">
                  {slice.hint}
                </span>
              </button>
            )
          })}
        </nav>

        <main className="flex min-w-0 flex-1 flex-col gap-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border/60 pb-3">
            {/* 可见切片标签只是导航状态，不参与大纲：层级交给 booth（h2）与卡片（h3） */}
            <p className="text-sm font-semibold">
              {active.label}
              <span className="ml-2 font-mono text-xs text-muted-foreground">
                batch-{active.id}
              </span>
            </p>
            <p className="text-xs text-muted-foreground">{active.hint}</p>
          </div>

          {entries.map((entry) => (
            <PreviewBooth
              key={entry.id}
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
          ))}

          {items.length > 0 ? (
            <div className="flex flex-col gap-4">
              {/* 单件卡片标题是共享卡片组件里的 h3，这里补一个组级 h2，
                  否则单件片会从 h1 直接跳到 h3；混合片也用它把两组分开 */}
              <h2 className="sr-only">
                {entries.length > 0 ? `${active.label} · 单件原子` : active.label}
              </h2>
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {items.map((item) => (
                  <SingleComponentCard
                    key={item.id}
                    item={item}
                    onInspect={setInspectingItem}
                  />
                ))}
              </div>
            </div>
          ) : null}
        </main>
      </div>

      {/* 与总览页共用同一个抽屉：卡片上的「查看代码」不再是死链接 */}
      <SingleComponentInspectorSheet
        item={inspectingItem}
        onClose={() => setInspectingItem(null)}
      />
    </div>
  )
}
