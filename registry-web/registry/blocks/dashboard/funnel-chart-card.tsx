"use client"

import * as React from "react"
import { type CSSProperties, useEffect, useRef, useState } from "react"

import { cn } from "@/registry/lib/utils"
import {
  ChartCard,
  ChartHeader,
  MONO_TONE,
  describeDelta,
  formatNumber,
  resolveTone,
  useChartRange,
  type ChartRange,
} from "@/registry/ui/chart-card"

/**
 * 横向流转漏斗卡：每个阶段一列，列内色带从自身高度收拢到下一阶段高度。
 * `shape="curved"` 先走一段平直再以 S 曲线收口，背后叠两层半透明描边形成管道感；
 * `shape="sharp"` 是直线梯形（额外垫一条浅色底带，避免极窄阶段看不清）。
 * 每列中央带一枚占首阶段比例的药丸，列下方是「色块 · 名称 / 数值」统计砖。
 *
 * `stages` 是扁平的 `{ label, value, color? }` 列表 —— 加一项就多一列，
 * 颜色默认循环主题 chart token；`mono` 用单一墨色。悬浮某阶段时加深该列，
 * 顶部标题与数字切换为它的读数。
 */

export type FunnelStage = {
  label: string
  value: number
  /** 任意 CSS 颜色；缺省按索引取主题图表色。 */
  color?: string
  activeColor?: string
}

export type FunnelShape = "curved" | "sharp"

/** 可选周期：胶囊文案 + 其覆盖的字段。 */
export type FunnelRange = ChartRange<{
  stages: FunnelStage[]
  delta: number
  headline: number
}>

export interface FunnelChartCardProps {
  /** S 曲线收口 + 多层描边（默认），或直线梯形。 */
  shape?: FunnelShape
  /** 单墨色观感：所有色带同一灰阶，不按 stage 取色。 */
  mono?: boolean
  /** 顶部标题；悬浮时切换为该阶段名称。 */
  title?: string
  stages?: FunnelStage[]
  /** 静止时的大号读数；默认取首个阶段的值。 */
  headline?: number
  /** 涨跌比例，如 `0.052` → "+5.2%"。 */
  delta?: number
  /** 静态周期胶囊（"近 30 天"）。存在 `ranges` 时忽略。 */
  range?: string
  /** 可选周期 —— 胶囊变下拉，选中周期覆盖顶层 props。 */
  ranges?: FunnelRange[]
  /** 初始选中周期 id（默认第一个）。 */
  defaultRange?: string
  onRangeChange?: (id: string) => void
  format?: (n: number) => string
  className?: string
}

const DEFAULT_STAGES: FunnelStage[] = [
  { label: "打开链接", value: 197 },
  { label: "开始填写", value: 110 },
  { label: "完成提交", value: 77 },
  { label: "转化付费", value: 38 },
]

const stagesOf = (values: number[]): FunnelStage[] =>
  DEFAULT_STAGES.map((stage, index) => ({ label: stage.label, value: values[index] }))

/** 既没给 stages 也没给 range 时的演示周期。 */
const DEFAULT_RANGES: FunnelRange[] = [
  { id: "7d", label: "近 7 天", stages: DEFAULT_STAGES, delta: 0.052 },
  {
    id: "30d",
    label: "近 30 天",
    stages: stagesOf([842, 463, 301, 152]),
    delta: 0.034,
  },
  {
    id: "90d",
    label: "近 90 天",
    stages: stagesOf([2510, 1380, 902, 455]),
    delta: -0.018,
  },
]

/** 漏斗列之间的间隙，px。 */
const COL_GAP = 3
/** curved 列中保持平直的比例，之后才开始 S 曲线收口。 */
const FLAT = 0.42
/** curved 色带背后的两层描边：外扩像素与不透明度。 */
const LAYERS: { pad: number; opacity: number }[] = [
  { pad: 12, opacity: 0.1 },
  { pad: 6, opacity: 0.22 },
]
/** 仅 sharp：每列背后的浅色底带，保证极窄阶段依然读得出列。 */
const BACKING_H = 36
const BACKING_OPACITY = 0.14
/** 悬浮某一阶段时，其余列的不透明度。 */
const DIM = 0.3
const DIM_CLASS = "transition-opacity duration-200 ease-out motion-reduce:transition-none"
/** 比例药丸的尺寸推导参数。 */
const PILL_H = 20
const PILL_PAD = 8
const PILL_CHAR = 7.2

function useElementSize<T extends HTMLElement>() {
  const ref = useRef<T | null>(null)
  const [size, setSize] = useState({ width: 0, height: 0 })
  useEffect(() => {
    const element = ref.current
    if (!element) return
    const update = () => setSize({ width: element.clientWidth, height: element.clientHeight })
    update()
    const observer = new ResizeObserver(update)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  return { ref, ...size }
}

/**
 * 从 `x0` 处高度 `hL` 收拢到 `x1` 处高度 `hR` 的色带路径。
 * curved：先平直 `FLAT` 段，再用 S 曲线落到右缘；sharp：直线梯形。
 */
function bandPath(x0: number, x1: number, cy: number, hL: number, hR: number, shape: FunnelShape) {
  const topL = cy - hL / 2
  const botL = cy + hL / 2
  const topR = cy - hR / 2
  const botR = cy + hR / 2
  if (shape === "sharp") {
    return `M${x0},${topL} L${x1},${topR} L${x1},${botR} L${x0},${botL} Z`
  }
  const xf = x0 + (x1 - x0) * FLAT
  const c = (xf + x1) / 2
  return [
    `M${x0},${topL}`,
    `L${xf},${topL}`,
    `C${c},${topL} ${c},${topR} ${x1},${topR}`,
    `L${x1},${botR}`,
    `C${c},${botR} ${c},${botL} ${xf},${botL}`,
    `L${x0},${botL}`,
    "Z",
  ].join(" ")
}

export function FunnelChartCard({
  shape = "curved",
  mono = false,
  title = "转化漏斗",
  stages: stagesProp,
  headline: headlineProp,
  delta: deltaProp,
  range,
  ranges,
  defaultRange,
  onRangeChange,
  format = formatNumber,
  className,
}: FunnelChartCardProps = {}) {
  const [activeIndex, setActiveIndex] = React.useState<number | null>(null)
  const { ref, width, height } = useElementSize<HTMLDivElement>()

  // 既未给 ranges、也未给 range/stages 时，才使用内置演示周期。
  const demo = ranges === undefined && range === undefined && stagesProp === undefined
  const rangeList = ranges ?? (demo ? DEFAULT_RANGES : undefined)
  const { selected, selectedId, select } = useChartRange(rangeList, defaultRange, onRangeChange)
  const selectRange = (id: string) => {
    setActiveIndex(null)
    select(id)
  }

  const stages = selected?.stages ?? stagesProp ?? DEFAULT_STAGES
  const headline = selected?.headline ?? headlineProp
  const delta = selected?.delta ?? deltaProp

  const tones = stages.map((stage, index) =>
    mono ? MONO_TONE : resolveTone(index, stage.color, stage.activeColor),
  )
  const top = Math.max(1, stages[0]?.value ?? 1)
  const hovering = activeIndex !== null && activeIndex < stages.length
  const headerLabel = hovering ? stages[activeIndex].label : title
  const headlineValue = hovering ? stages[activeIndex].value : (headline ?? top)

  const count = Math.max(1, stages.length)
  const layered = shape === "curved"
  const bleed = layered ? LAYERS[0].pad : 0
  const columnWidth = Math.max(0, (width - COL_GAP * (count - 1)) / count)
  const usable = Math.max(0, height - bleed * 2)
  const cy = height / 2
  const heightOf = (value: number) => Math.max(2, (value / top) * usable)
  const columnX = (index: number) => {
    const x0 = index * (columnWidth + COL_GAP)
    return { x0, x1: x0 + columnWidth }
  }
  /** 非当前列的其它列整体压暗，让悬浮阶段像被托出漏斗。 */
  const dimOf = (index: number) => (hovering && activeIndex !== index ? DIM : 1)

  return (
    <ChartCard
      data-slot="block-funnel-chart-card"
      className={cn("h-[329px] min-h-[329px]", className)}
    >
      <ChartHeader
        label={headerLabel}
        value={headlineValue}
        format={format}
        delta={delta !== undefined ? describeDelta(delta) : undefined}
        hovering={hovering}
        fadeKey={`${selectedId ?? ""}:${activeIndex}`}
        range={range}
        ranges={rangeList}
        rangeId={selectedId}
        onRangeChange={selectRange}
      />

      {stages.length === 0 ? (
        <div className="flex min-h-0 flex-1 items-center justify-center rounded-lg border border-dashed border-border/70 text-xs text-muted-foreground">
          暂无漏斗阶段数据
        </div>
      ) : (
        <>
          <div ref={ref} className="relative min-h-0 w-full flex-1">
            {width > 0 && height > 0 && (
              <svg
                width={width}
                height={height}
                viewBox={`0 0 ${width} ${height}`}
                className="absolute inset-0 overflow-visible"
                role="img"
                aria-label={`${headerLabel}：${stages.length} 个阶段`}
                onMouseLeave={() => setActiveIndex(null)}
              >
                {/* sharp：每列背后的浅色底带，位于最底层。 */}
                {!layered &&
                  stages.map((stage, index) => {
                    const { x0, x1 } = columnX(index)
                    return (
                      <rect
                        key={`backing-${stage.label}`}
                        x={x0}
                        y={cy - BACKING_H / 2}
                        width={x1 - x0}
                        height={BACKING_H}
                        fill={tones[index].color}
                        fillOpacity={BACKING_OPACITY}
                        opacity={dimOf(index)}
                        className={cn("cursor-default", DIM_CLASS)}
                        onMouseEnter={() => setActiveIndex(index)}
                      />
                    )
                  })}

                {/* 描边层先画，保证所有色带都覆盖在它上面。 */}
                {layered &&
                  LAYERS.map((layer) =>
                    stages.map((stage, index) => {
                      const { x0, x1 } = columnX(index)
                      const hL = heightOf(stage.value)
                      const hR =
                        index < count - 1 ? heightOf(stages[index + 1].value) : hL
                      return (
                        <path
                          key={`layer-${layer.pad}-${stage.label}`}
                          d={bandPath(x0, x1, cy, hL + layer.pad * 2, hR + layer.pad * 2, shape)}
                          fill={tones[index].color}
                          fillOpacity={layer.opacity}
                          opacity={dimOf(index)}
                          className={cn("pointer-events-none", DIM_CLASS)}
                        />
                      )
                    }),
                  )}

                {stages.map((stage, index) => {
                  const { x0, x1 } = columnX(index)
                  const hL = heightOf(stage.value)
                  const hR = index < count - 1 ? heightOf(stages[index + 1].value) : hL
                  const active = activeIndex === index
                  return (
                    <path
                      key={stage.label}
                      d={bandPath(x0, x1, cy, hL, hR, shape)}
                      fill={active ? tones[index].activeColor : tones[index].color}
                      opacity={dimOf(index)}
                      className="cursor-default transition-[fill,opacity] duration-200 ease-out motion-reduce:transition-none"
                      onMouseEnter={() => setActiveIndex(index)}
                    />
                  )
                })}

                {/* 比例药丸，居中于每一列。 */}
                {stages.map((stage, index) => {
                  const { x0, x1 } = columnX(index)
                  const label = `${Math.round((stage.value / top) * 100)}%`
                  const width_ = label.length * PILL_CHAR + PILL_PAD * 2
                  const midX = (x0 + x1) / 2
                  if (width_ > columnWidth + COL_GAP) return null
                  return (
                    <g
                      key={`pill-${stage.label}`}
                      onMouseEnter={() => setActiveIndex(index)}
                      opacity={dimOf(index)}
                      className={cn("cursor-default", DIM_CLASS)}
                    >
                      <rect
                        x={midX - width_ / 2}
                        y={cy - PILL_H / 2}
                        width={width_}
                        height={PILL_H}
                        rx={PILL_H / 2}
                        fill="var(--secondary)"
                      />
                      <text
                        x={midX}
                        y={cy}
                        dy={4}
                        textAnchor="middle"
                        fontSize={12}
                        fontWeight={500}
                        fill="var(--foreground)"
                        className="pointer-events-none tabular-nums"
                      >
                        {label}
                      </text>
                    </g>
                  )
                })}
              </svg>
            )}
          </div>

          {/* 统计砖：色块 + 名称 / 数值，一列一块；在卡片内边距两侧各外扩一点。 */}
          <div
            className="-mx-2 -mb-1 grid grid-cols-2 gap-2 @sm/chart:[grid-template-columns:repeat(var(--funnel-tiles),minmax(0,1fr))]"
            style={{ "--funnel-tiles": count } as CSSProperties}
          >
            {stages.map((stage, index) => {
              const active = activeIndex === index
              const dimmed = hovering && !active
              return (
                <div
                  key={stage.label}
                  className={cn(
                    "flex min-w-0 flex-col items-start gap-px rounded-lg bg-muted/60 px-2.5 py-2 transition-opacity duration-200 ease-out motion-reduce:transition-none",
                    dimmed && "opacity-50",
                  )}
                  onMouseEnter={() => setActiveIndex(index)}
                  onMouseLeave={() => setActiveIndex(null)}
                >
                  <div className="flex min-w-0 max-w-full items-center gap-1.5">
                    {!mono && (
                      <span
                        className="size-3 shrink-0 rounded-sm transition-colors duration-150 ease-out motion-reduce:transition-none"
                        style={{
                          backgroundColor: active ? tones[index].activeColor : tones[index].color,
                        }}
                      />
                    )}
                    <span className="truncate text-xs text-muted-foreground">{stage.label}</span>
                  </div>
                  <span className="text-sm font-medium whitespace-nowrap text-foreground tabular-nums">
                    {format(stage.value)}
                  </span>
                </div>
              )
            })}
          </div>
        </>
      )}
    </ChartCard>
  )
}
