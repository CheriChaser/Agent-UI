"use client"

import * as React from "react"
import {
  AlertCircleIcon,
  ArrowLeftIcon,
  ArrowUpRightIcon,
  CheckCircle2Icon,
  CheckIcon,
  ChevronDownIcon,
  CopyIcon,
  DownloadIcon,
  Grid2x2Icon,
  HistoryIcon,
  LayoutGridIcon,
  PaletteIcon,
  RefreshCwIcon,
  SparklesIcon,
} from "lucide-react"

import { Badge } from "@/registry/ui/badge"
import { Button } from "@/registry/ui/button"
import { Carousel, CarouselItem } from "@/registry/ui/carousel"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/registry/ui/collapsible"
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/ui/popover"
import type { DemoObjectId, DemoObjectSpec } from "./reading-demo-catalog"
import { MiniAblationChart, MiniHeatChart } from "./reading-demo-experiment"

const JOURNAL_PRESETS = [
  { id: "nature.double", label: "Nature 双栏", size: "183×90 mm" },
  { id: "nature.single", label: "Nature 单栏", size: "89×64 mm" },
  { id: "science.double", label: "Science 双栏", size: "184×78 mm" },
  { id: "ieee.double", label: "IEEE 双栏", size: "181.8×70 mm" },
  { id: "cngb_zh.double", label: "中文核心双栏", size: "165×75 mm" },
] as const

const PALETTE_PRESETS = [
  { id: "charter", label: "论文语义色宪章", note: "本文=主色 · 均匀对照=灰 · 失效=红（全篇统一）", inherited: true },
  { id: "okabe_ito", label: "Wong-CVD", note: "色盲与灰度双安全", inherited: false },
  { id: "npg", label: "NPG 顶刊", note: "Nature 经典稳重色", inherited: false },
  { id: "tol_muted", label: "Tol Muted", note: "低饱和学术分组", inherited: false },
  { id: "batlow", label: "Batlow 连续", note: "感知均匀热图", inherited: false },
] as const

const PLOT_TEMPLATES_PREVIEW = [
  { id: "line.ci_band", name: "置信带折线图", category: "趋势", kind: "原子图", size: "89×64 mm", device: "add_gap_callout" },
  { id: "dist.raincloud", name: "云雨分布图", category: "对比", kind: "原子图", size: "89×64 mm", device: "focus_palette" },
  { id: "bar.grouped_sig", name: "显著性分组柱图", category: "对比", kind: "原子图", size: "89×64 mm", device: "add_direction_hint" },
  { id: "area.pareto_front", name: "Pareto 前沿权衡图", category: "权衡", kind: "原子图", size: "120×60 mm", device: "focus_palette" },
  { id: "flow.waterfall", name: "消融增量瀑布图", category: "归因", kind: "原子图", size: "89×64 mm", device: "add_gap_callout" },
  { id: "composite.violin_corr_matrix", name: "小提琴相关矩阵复合图", category: "复合", kind: "复合大图", size: "183×110 mm", device: "panel_labels_8pt" },
] as const

export interface TavottoSessionTarget {
  readonly objectId: DemoObjectId
  readonly figCode: string
  readonly title: string
  readonly journalLabel: string
  readonly journalSize: string
  readonly paletteLabel: string
  readonly mode: "live" | "skeleton" | "schematic" | "microscopy" | "draft"
  readonly initialSubview?: "canvas" | "templates" | "palettes"
  readonly initialCategory?: string
}

function SchematicVectorPlate() {
  return (
    <svg viewBox="0 0 340 116" role="img" aria-label="展向非均匀钝化热流与转捩解耦机理示意图" className="h-auto w-full">
      <rect x="10" y="18" width="84" height="78" rx="6" className="fill-card stroke-border" strokeWidth="1" />
      <text x="52" y="42" textAnchor="middle" className="fill-muted-foreground text-3xs">Ma 6 高超声速来流</text>
      <path d="M22 56 L78 56 M22 68 L78 68 M22 80 L78 80" className="stroke-muted-foreground" strokeWidth="1.2" strokeDasharray="3 2" />
      <path d="M98 57 L116 57" className="stroke-foreground" strokeWidth="1.5" />
      <polygon points="116,54 122,57 116,60" className="fill-foreground" />
      <rect x="124" y="14" width="102" height="86" rx="6" className="fill-card stroke-primary" strokeWidth="1.4" />
      <text x="175" y="32" textAnchor="middle" className="fill-foreground text-3xs font-semibold">展向调制 R(z)</text>
      <path d="M136 62 Q150 40 164 62 T192 62 T214 62" fill="none" className="stroke-primary" strokeWidth="2" />
      <text x="175" y="88" textAnchor="middle" className="fill-muted-foreground text-3xs">R̄ + A·cos(kz)</text>
      <path d="M230 42 L246 34 M230 72 L246 80" className="stroke-foreground" strokeWidth="1.4" />
      <polygon points="245,31 251,33 247,37" className="fill-foreground" />
      <polygon points="247,77 251,81 245,83" className="fill-foreground" />
      <rect x="252" y="16" width="78" height="36" rx="5" className="fill-card stroke-border" strokeWidth="1" />
      <text x="291" y="31" textAnchor="middle" className="fill-foreground text-3xs font-semibold">驻点热流 ↓</text>
      <text x="291" y="44" textAnchor="middle" className="fill-muted-foreground text-3xs">−15.2%</text>
      <rect x="252" y="62" width="78" height="36" rx="5" className="fill-card stroke-border" strokeWidth="1" />
      <text x="291" y="77" textAnchor="middle" className="fill-foreground text-3xs font-semibold">肩部转捩 ↑</text>
      <text x="291" y="90" textAnchor="middle" className="fill-muted-foreground text-3xs">+18.4%</text>
    </svg>
  )
}

function CompositeOverviewPlate({ staleB = false }: { staleB?: boolean }) {
  return (
    <svg viewBox="0 0 340 124" role="img" aria-label="多子板合图总览（a 主热流 / b 消融边界 / c 机理示意）" className="h-auto w-full">
      <rect x="4" y="4" width="154" height="116" rx="5" className="fill-card stroke-border" strokeWidth="1" />
      <text x="12" y="18" className="fill-foreground text-3xs font-semibold">a</text>
      <line x1="22" y1="98" x2="146" y2="98" className="stroke-border" strokeWidth="1" />
      <line x1="22" y1="26" x2="22" y2="98" className="stroke-border" strokeWidth="1" />
      <path d="M30 40 L68 42 L106 43 L140 41" fill="none" className="stroke-muted-foreground" strokeWidth="1.2" strokeDasharray="3 2" />
      <path d="M30 40 L68 62 L106 84 L140 72" fill="none" className="stroke-primary" strokeWidth="2" />
      <circle cx="106" cy="84" r="3" className="fill-primary" />
      <text x="106" y="75" textAnchor="middle" className="fill-foreground text-3xs font-semibold">−15.2%</text>

      <rect
        x="166"
        y="4"
        width="170"
        height="54"
        rx="5"
        className={staleB ? "fill-card stroke-destructive" : "fill-card stroke-border"}
        strokeWidth={staleB ? "1.3" : "1"}
      />
      <text x="174" y="18" className={staleB ? "fill-destructive text-3xs font-semibold" : "fill-foreground text-3xs font-semibold"}>
        {staleB ? "b · 待刷新" : "b"}
      </text>
      <path d="M184 48 L224 44 L268 34 L320 20" fill="none" className="stroke-destructive" strokeWidth="1.8" />

      <rect x="166" y="66" width="170" height="54" rx="5" className="fill-card stroke-border" strokeWidth="1" />
      <text x="174" y="80" className="fill-foreground text-3xs font-semibold">c</text>
      <path d="M188 98 Q206 80 224 98 T260 98 T296 98" fill="none" className="stroke-primary" strokeWidth="1.8" />
      <text x="312" y="100" textAnchor="middle" className="fill-muted-foreground text-3xs">R(z)</text>
    </svg>
  )
}

function SchlierenPlate({ focus }: { focus: "all" | "a" | "b" }) {
  return (
    <svg viewBox="0 0 340 112" role="img" aria-label="高超声速纹影流场拼版（带 5 mm 比例尺）" className="h-auto w-full">
      {focus !== "b" ? (
        <g>
          <rect x="4" y="4" width={focus === "a" ? 332 : 162} height="104" rx="5" className="fill-foreground/90 dark:fill-background" />
          <path
            d={focus === "a" ? "M42 52 Q120 20 310 24 M42 52 Q120 78 310 74" : "M24 52 Q68 22 156 26 M24 52 Q68 78 156 74"}
            fill="none"
            className="stroke-background/75 dark:stroke-foreground/75"
            strokeWidth="1.8"
          />
          <text x="14" y="20" className="fill-background text-3xs font-semibold dark:fill-foreground">a · 均匀对照 R̄=9</text>
          <line x1={focus === "a" ? 276 : 114} y1="96" x2={focus === "a" ? 320 : 152} y2="96" className="stroke-background dark:stroke-foreground" strokeWidth="2" />
          <text x={focus === "a" ? 298 : 133} y="91" textAnchor="middle" className="fill-background/80 text-3xs dark:fill-foreground/80">5 mm</text>
        </g>
      ) : null}
      {focus !== "a" ? (
        <g>
          <rect x={focus === "b" ? 4 : 174} y="4" width={focus === "b" ? 332 : 162} height="104" rx="5" className="fill-foreground/90 dark:fill-background" />
          <path
            d={focus === "b" ? "M42 52 Q135 28 310 34 M42 52 Q135 78 310 74" : "M194 52 Q244 30 326 36 M194 52 Q244 78 326 74"}
            fill="none"
            className="stroke-primary"
            strokeWidth="2"
          />
          <text x={focus === "b" ? 14 : 184} y="20" className="fill-background text-3xs font-semibold dark:fill-foreground">b · 相位调制 A=0.4</text>
          <line x1={focus === "b" ? 276 : 284} y1="96" x2={focus === "b" ? 320 : 322} y2="96" className="stroke-background dark:stroke-foreground" strokeWidth="2" />
          <text x={focus === "b" ? 298 : 303} y="91" textAnchor="middle" className="fill-background/80 text-3xs dark:fill-foreground/80">5 mm</text>
        </g>
      ) : null}
    </svg>
  )
}

function CheckRow({
  label,
  value,
  failed = false,
  action,
}: {
  label: string
  value: string
  failed?: boolean
  action?: React.ReactNode
}) {
  return (
    <div className="flex items-center justify-between gap-2 py-2.5 text-xs">
      <span className="inline-flex min-w-0 items-center gap-2 text-foreground">
        {failed ? (
          <AlertCircleIcon className="size-3.5 shrink-0 text-destructive" aria-hidden />
        ) : (
          <CheckCircle2Icon className="size-3.5 shrink-0 text-foreground/75" aria-hidden />
        )}
        <span className="truncate">{label}</span>
      </span>
      <span className="inline-flex shrink-0 items-center gap-1.5">
        <span
          className={
            failed
              ? "font-mono font-medium whitespace-nowrap text-destructive tabular-nums"
              : "font-mono whitespace-nowrap text-muted-foreground tabular-nums"
          }
        >
          {value}
        </span>
        {action}
      </span>
    </div>
  )
}

function MetaRow({
  label,
  value,
  mono = false,
}: {
  label: string
  value: React.ReactNode
  mono?: boolean
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-2.5 text-xs">
      <span className="shrink-0 text-muted-foreground">{label}</span>
      <span
        className={
          mono
            ? "min-w-0 truncate rounded-sm bg-muted px-1.5 py-0.5 font-mono text-foreground tabular-nums"
            : "min-w-0 truncate text-right font-medium text-foreground tabular-nums"
        }
      >
        {value}
      </span>
    </div>
  )
}

/** 点击「Tavotto 精修 / 换图型 / 58 模板库直选」进入的 Tavotto 精修与模板库工作台 */
export function TavottoRefinementPage({
  target,
  onBack,
  onAsk,
}: {
  target: TavottoSessionTarget
  onBack: () => void
  onAsk: (refLabel: string, prompt?: string) => void
}) {
  const [subview, setSubview] = React.useState<"canvas" | "templates" | "palettes">(
    target.initialSubview ?? "canvas",
  )
  const [catFilter, setCatFilter] = React.useState<string>(target.initialCategory ?? "全部")
  const [snapGrid, setSnapGrid] = React.useState(true)

  const filteredTemplates = PLOT_TEMPLATES_PREVIEW.filter(
    (tpl) => catFilter === "全部" || tpl.category === catFilter,
  )

  const renderCanvasVisual = () => {
    if (target.mode === "schematic") return <SchematicVectorPlate />
    if (target.mode === "microscopy") return <SchlierenPlate focus="all" />
    if (target.mode === "draft") {
      return (
        <div className="flex flex-col items-center gap-2 py-6 text-center text-muted-foreground">
          <p className="font-medium text-foreground">当前图件尚无矢量初稿</p>
          <p>可切换到「图型库 (58)」直选模板生成脚本，或返回按论点由小准提案。</p>
        </div>
      )
    }
    return <CompositeOverviewPlate staleB={target.mode === "skeleton"} />
  }

  return (
    <div data-slot="tavotto-refinement-page" className="flex h-full min-h-0 flex-col bg-background text-foreground">
      {/* 顶部返回栏 */}
      <header className="flex shrink-0 items-center justify-between gap-2 border-b px-3 py-2 text-xs">
        <div className="flex min-w-0 items-center gap-2">
          <Button type="button" variant="ghost" size="xs" onClick={onBack}>
            <ArrowLeftIcon aria-hidden />
            返回图面预检
          </Button>
          <span className="text-border" aria-hidden>|</span>
          <span className="rounded-sm bg-muted px-1.5 py-0.5 font-mono font-semibold text-foreground">
            Tavotto
          </span>
          <span className="truncate font-medium text-foreground">{target.figCode}</span>
        </div>
        <span className="shrink-0 font-mono text-muted-foreground tabular-nums">{target.journalSize}</span>
      </header>

      {/* 子视图切换栏（对接 TavottoDetailPane 的画布 / 58 模板库 / 32 调色板结构） */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b bg-muted/20 px-3 py-1.5 text-xs">
        <div role="tablist" aria-label="Tavotto 精修视图" className="inline-flex items-center gap-1">
          {(
            [
              { id: "canvas", label: "矢量画布", icon: Grid2x2Icon },
              { id: "templates", label: "图型库 (58)", icon: LayoutGridIcon },
              { id: "palettes", label: "调色板 (32)", icon: PaletteIcon },
            ] as const
          ).map((item) => {
            const Icon = item.icon
            const active = subview === item.id
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSubview(item.id)}
                className={
                  active
                    ? "inline-flex h-6 cursor-pointer items-center gap-1 rounded-md bg-card px-2 font-medium text-foreground shadow-xs"
                    : "inline-flex h-6 cursor-pointer items-center gap-1 rounded-md px-2 text-muted-foreground transition-colors hover:text-foreground"
                }
              >
                <Icon className="size-3 shrink-0" aria-hidden />
                <span>{item.label}</span>
              </button>
            )
          })}
        </div>
        {subview === "canvas" ? (
          <Button
            type="button"
            variant={snapGrid ? "secondary" : "ghost"}
            size="xs"
            aria-pressed={snapGrid}
            onClick={() => setSnapGrid((v) => !v)}
          >
            毫米吸附 {snapGrid ? "开" : "关"}
          </Button>
        ) : null}
      </div>

      {/* 主工作区 */}
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 text-xs">
        {subview === "canvas" ? (
          <>
            <div className="flex items-center justify-between gap-2 font-mono text-muted-foreground">
              <span className="truncate">objects/{target.objectId}/draft/{target.figCode.toLowerCase()}.svg</span>
              <span className="shrink-0">exact_size · Type 42</span>
            </div>

            <div className="flex flex-col gap-2 rounded-lg bg-muted/35 p-4">
              <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                <span className="font-mono tabular-nums">0 mm</span>
                <span className="font-mono tabular-nums">{target.journalLabel} · {target.journalSize}</span>
                <span className="font-mono tabular-nums">100%</span>
              </div>
              <div className="rounded-md bg-card p-3">{renderCanvasVisual()}</div>
            </div>

            <div className="grid grid-cols-3 divide-x border-y">
              <div className="flex flex-col gap-0.5 py-2.5 pr-3">
                <span className="text-muted-foreground">期刊规格</span>
                <span className="truncate font-semibold text-foreground">{target.journalLabel}</span>
              </div>
              <div className="flex flex-col gap-0.5 px-3 py-2.5">
                <span className="text-muted-foreground">语义色宪章</span>
                <span className="truncate font-semibold text-foreground">{target.paletteLabel}</span>
              </div>
              <div className="flex flex-col gap-0.5 py-2.5 pl-3">
                <span className="text-muted-foreground">尺寸误差</span>
                <span className="font-mono font-semibold text-foreground tabular-nums">0.08 mm</span>
              </div>
            </div>
          </>
        ) : subview === "templates" ? (
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap gap-1 border-b pb-2">
              {["全部", "趋势", "对比", "权衡", "归因", "复合"].map((cat) => (
                <Button
                  key={cat}
                  type="button"
                  variant={catFilter === cat ? "secondary" : "ghost"}
                  size="xs"
                  onClick={() => setCatFilter(cat)}
                >
                  {cat}
                </Button>
              ))}
            </div>
            <div className="flex flex-col divide-y">
              {filteredTemplates.map((tpl) => (
                <div key={tpl.id} className="flex items-start justify-between gap-2 py-2.5">
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <div className="flex items-center gap-1.5">
                      <span className="rounded-sm bg-muted px-1.5 py-0.5 font-mono text-muted-foreground">
                        {tpl.id}
                      </span>
                      <span className="truncate font-medium text-foreground">{tpl.name}</span>
                      <Badge variant="outline">{tpl.kind}</Badge>
                    </div>
                    <span className="font-mono text-muted-foreground">
                      {tpl.size} · 机关 {tpl.device}
                    </span>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    onClick={() =>
                      onAsk(
                        `${target.figCode} · 选用模板 ${tpl.id}`,
                        `调用 werden_plot_scaffold(templateId="${tpl.id}", journal="${target.journalLabel}") 为 ${target.figCode} 生成可复现脚本并叠加 ${tpl.device} 视觉机关。`,
                      )
                    }
                  >
                    选用 →
                  </Button>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-col divide-y">
            {PALETTE_PRESETS.map((pal) => (
              <div key={pal.id} className="flex items-center justify-between gap-2 py-2.5">
                <div className="flex min-w-0 flex-col gap-0.5">
                  <div className="flex items-center gap-1.5">
                    <span className="font-medium text-foreground">{pal.label}</span>
                    {pal.inherited ? <Badge variant="secondary">全篇推荐</Badge> : null}
                  </div>
                  <span className="text-muted-foreground">{pal.note}</span>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  onClick={() =>
                    onAsk(
                      `${target.figCode} · 应用色板 ${pal.label}`,
                      `在 Tavotto 中将 ${target.figCode} 切换为「${pal.label}」并复查 OKLab / CVD 色盲安全。`,
                    )
                  }
                >
                  应用
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 底部保存与冻结栏 */}
      <footer className="grid shrink-0 grid-cols-2 gap-2 border-t bg-muted/15 px-3 py-2.5">
        <Button
          type="button"
          variant="outline"
          size="xs"
          onClick={() =>
            onAsk(
              `${target.figCode} · 冻结新版本`,
              `调用 werden_figure_freeze 冻结 ${target.figCode} 在 Tavotto 中的最新精修稿并记录审计。`,
            )
          }
        >
          保存并冻结快照
        </Button>
        <Button
          type="button"
          size="xs"
          onClick={() =>
            onAsk(
              `${target.figCode} · 导出投稿终稿`,
              `从 Tavotto 导出 ${target.figCode} 的精确毫米矢量 SVG 与 600 DPI PDF 终稿。`,
            )
          }
        >
          <DownloadIcon aria-hidden />
          导出终稿
        </Button>
      </footer>
    </div>
  )
}

export function FigureDemoContent({
  spec,
  tab,
  onOpenObject,
  onOpenTavotto,
  onAsk,
}: {
  spec: DemoObjectSpec
  tab: string
  onOpenObject: (id: DemoObjectId, opts?: { newTab?: boolean }) => void
  onOpenTavotto: (target: TavottoSessionTarget) => void
  onAsk: (refLabel: string, prompt?: string) => void
}) {
  const mode = spec.mode as "live" | "skeleton" | "schematic" | "microscopy" | "draft"
  const isStale = mode === "skeleton"
  const isSchematic = mode === "schematic"
  const isMicroscopy = mode === "microscopy"
  const isDraft = mode === "draft"

  const [slideIndex, setSlideIndex] = React.useState(0)
  const [captionOpen, setCaptionOpen] = React.useState(false)
  const [copied, setCopied] = React.useState(false)
  const [journalId, setJournalId] = React.useState<string>("nature.double")
  const [paletteId, setPaletteId] = React.useState<string>("charter")
  const [journalPop, setJournalPop] = React.useState(false)
  const [palettePop, setPalettePop] = React.useState(false)

  React.useEffect(() => {
    setSlideIndex(0)
    setCaptionOpen(false)
  }, [spec.id])

  const currentJournal = JOURNAL_PRESETS.find((j) => j.id === journalId) ?? JOURNAL_PRESETS[0]
  const currentPalette = PALETTE_PRESETS.find((p) => p.id === paletteId) ?? PALETTE_PRESETS[0]

  const figCode = isSchematic
    ? "Fig.1"
    : isMicroscopy
      ? "Fig.2"
      : isStale
        ? "Fig.4"
        : isDraft
          ? "Fig.5"
          : "Fig.3"
  const rhetoricalRole = isSchematic
    ? "prior-vs-ours"
    : isMicroscopy
      ? "before-after"
      : isStale
        ? "regime.failure_onset"
        : isDraft
          ? "tradeoff.pareto"
          : "compare.superiority_gap"

  const singleClaim = isSchematic
    ? "展向周期非均匀钝化将驻点峰值热流与肩部转捩解耦，无需气源增重。"
    : isMicroscopy
      ? "纹影证实 90° 相位调制下激波脱体平滑，边界层转捩位置明显后移。"
      : isStale
        ? "攻角 α > 4° 时横流抬升导致收益衰减（子板 b 数据待按 RUN-11 刷新）。"
        : isDraft
          ? "在防热增重与峰值热流降幅的权衡平面上，展向非均匀钝化推进非支配前沿。"
          : "相位调制将 Ma 6 峰值热流压低 15.2 ± 0.8%，显著优于等平均半径对照。"

  const captionBody = isSchematic
    ? "图 1 展向周期非均匀钝化 R(z) = R̄ + A·cos(kz) 机理总览。局部大曲率区分散驻点峰值热流，同时展向相位梯度抑制边界层第二模态放大。"
    : isMicroscopy
      ? "图 2 Ma 6 静风洞纹影对比（比例尺 5 mm，A2 批次 0712）。(a) 均匀对照 R̄ = 9 mm；(b) 展向相位调制 A = 0.4，肩部转捩后移 16.2%。"
      : isStale
        ? "图 4 攻角 α ∈ [0°, 6°] 与相位幅值消融边界。(a) 基准趋势；(b) 高攻角横流抬升区（关联 RUN-11 已重跑，待重新聚合 Tab.2 刷新）。"
        : "图 3 Ma 6 等平均半径条件下峰值热流与转捩对比（n = 5 随机扰动种子，配对 t 检验 p = 0.004）。(a) 主热流降幅；(b) 攻角消融边界；(c) 展向调制几何示意。"

  const panels = isSchematic
    ? [
        {
          id: "a" as const,
          title: "热流与转捩解耦机理",
          kind: "概念示意",
          templateId: "emit_schematic_svg",
          device: "prior-vs-ours",
          category: "全部",
          sourceLabel: "构想 H₁",
          sourceId: "idea-refine-1" as DemoObjectId,
          stale: false,
        },
      ]
    : isMicroscopy
      ? [
          {
            id: "a" as const,
            title: "均匀对照 R̄=9 纹影",
            kind: "实拍原图",
            templateId: "microscopy_panel",
            device: "scale_bar_5mm",
            category: "全部",
            sourceLabel: "素材 0712-A",
            sourceId: "exp-conf-1" as DemoObjectId,
            stale: false,
          },
          {
            id: "b" as const,
            title: "相位调制 A=0.4 纹影",
            kind: "实拍原图",
            templateId: "microscopy_panel",
            device: "scale_bar_5mm",
            category: "全部",
            sourceLabel: "素材 0712-B",
            sourceId: "exp-conf-1" as DemoObjectId,
            stale: false,
          },
        ]
      : isStale
        ? [
            {
              id: "a" as const,
              title: "基准攻角响应",
              kind: "定量图",
              templateId: "line.ci_band",
              device: "add_gap_callout",
              category: "趋势",
              sourceLabel: "Tab.1",
              sourceId: "tbl-main-1" as DemoObjectId,
              stale: false,
            },
            {
              id: "b" as const,
              title: "α=6° 高攻角消融",
              kind: "定量图",
              templateId: "line.error_band",
              device: "add_regime_band",
              category: "趋势",
              sourceLabel: "Tab.2",
              sourceId: "tbl-abl-1" as DemoObjectId,
              stale: true,
            },
          ]
        : isDraft
          ? [
              {
                id: "a" as const,
                title: "热流-增重 Pareto 前沿（待出图）",
                kind: "定量图",
                templateId: "area.pareto_front",
                device: "focus_palette",
                category: "权衡",
                sourceLabel: "Tab.1",
                sourceId: "tbl-main-1" as DemoObjectId,
                stale: false,
              },
            ]
          : [
              {
                id: "a" as const,
                title: "主工况峰值热流对比",
                kind: "定量图",
                templateId: "line.ci_band",
                device: "add_gap_callout",
                category: "趋势",
                sourceLabel: "Tab.1",
                sourceId: "tbl-main-1" as DemoObjectId,
                stale: false,
              },
              {
                id: "b" as const,
                title: "攻角与相位消融边界",
                kind: "定量图",
                templateId: "line.error_band",
                device: "add_regime_band",
                category: "趋势",
                sourceLabel: "Tab.2",
                sourceId: "tbl-abl-1" as DemoObjectId,
                stale: false,
              },
              {
                id: "c" as const,
                title: "展向调制几何示意",
                kind: "概念示意",
                templateId: "emit_schematic_svg",
                device: "focus_palette",
                category: "全部",
                sourceLabel: "构想 H₁",
                sourceId: "idea-refine-1" as DemoObjectId,
                stale: false,
              },
            ]

  const slides: readonly { id: string; tag: string; label: string; stale?: boolean; visual: React.ReactNode }[] =
    isSchematic
      ? [{ id: "s-main", tag: figCode, label: "机理总览示意", visual: <SchematicVectorPlate /> }]
      : isMicroscopy
        ? [
            { id: "s-all", tag: figCode, label: "双板纹影总览", visual: <SchlierenPlate focus="all" /> },
            { id: "s-a", tag: `${figCode}a`, label: "均匀对照 R̄=9 纹影", visual: <SchlierenPlate focus="a" /> },
            { id: "s-b", tag: `${figCode}b`, label: "相位调制 A=0.4 纹影", visual: <SchlierenPlate focus="b" /> },
          ]
        : isStale
          ? [
              { id: "s-all", tag: figCode, label: "多子板合图总览", stale: true, visual: <CompositeOverviewPlate staleB /> },
              { id: "s-a", tag: `${figCode}a`, label: "基准攻角响应", visual: <MiniHeatChart /> },
              { id: "s-b", tag: `${figCode}b`, label: "α=6° 高攻角消融", stale: true, visual: <MiniAblationChart /> },
            ]
          : [
              { id: "s-all", tag: figCode, label: "三子板合图总览", visual: <CompositeOverviewPlate /> },
              { id: "s-a", tag: `${figCode}a`, label: "主工况峰值热流对比", visual: <MiniHeatChart /> },
              { id: "s-b", tag: `${figCode}b`, label: "攻角与相位消融边界", visual: <MiniAblationChart /> },
              { id: "s-c", tag: `${figCode}c`, label: "展向调制几何示意", visual: <SchematicVectorPlate /> },
            ]

  const handleCopyCaption = () => {
    void navigator.clipboard?.writeText(captionBody)
    setCopied(true)
    setTimeout(() => setCopied(false), 1400)
  }

  const openTavottoStudio = (
    opts: { initialSubview?: "canvas" | "templates" | "palettes"; initialCategory?: string } = {},
  ) => {
    onOpenTavotto({
      objectId: spec.id,
      figCode,
      title: spec.title,
      journalLabel: currentJournal.label,
      journalSize: currentJournal.size,
      paletteLabel: currentPalette.label,
      mode,
      ...opts,
    })
  }

  /* ---------------------------- Tab 2: 子板与溯源 ---------------------------- */
  if (tab === "spec") {
    return (
      <div className="flex min-w-0 flex-col gap-5">
        <section className="flex flex-col">
          <div className="flex items-center justify-between gap-2 border-b pb-2 text-xs">
            <span className="font-medium text-muted-foreground">子板映射与模板机关</span>
            <span className="font-mono text-muted-foreground tabular-nums">{panels.length}</span>
          </div>
          <div className="flex flex-col divide-y text-xs">
            {panels.map((p) => (
              <div key={p.id} className="flex items-start justify-between gap-2 py-2.5">
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <div className="flex items-center gap-1.5">
                    <span className="rounded-sm bg-muted px-1.5 py-0.5 font-mono font-semibold text-foreground">
                      {p.id}
                    </span>
                    <span className="truncate font-medium text-foreground">{p.title}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 font-mono text-muted-foreground">
                    <span>{p.templateId}</span>
                    <span>·</span>
                    <span>{p.device}</span>
                  </div>
                  <span className={p.stale ? "text-destructive" : "text-muted-foreground"}>
                    {p.stale ? "RUN-11 已重跑 · 待重绘同步" : `来源：${p.sourceLabel} · 已同步`}
                  </span>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    onClick={() => onOpenObject(p.sourceId, { newTab: true })}
                  >
                    {p.sourceLabel}
                    <ArrowUpRightIcon aria-hidden />
                  </Button>
                  {p.kind === "定量图" ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="xs"
                      onClick={() =>
                        openTavottoStudio({
                          initialSubview: "templates",
                          initialCategory: p.category,
                        })
                      }
                    >
                      换图型
                    </Button>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="flex flex-col">
          <div className="flex items-center justify-between gap-2 border-b pb-2 text-xs">
            <span className="font-medium text-muted-foreground">生成规格与引用</span>
            <span className="font-mono text-muted-foreground">{rhetoricalRole}</span>
          </div>
          <div className="flex flex-col divide-y">
            <MetaRow label="期刊规格" value={`${currentJournal.label} · ${currentJournal.size}`} />
            <MetaRow label="语义色宪章" value="charter:hypersonic-v1" mono />
            <MetaRow
              label="入口脚本"
              value={isSchematic ? "fig1_schematic.svg" : isMicroscopy ? "panel_schlieren.py" : isStale ? "plot_fig4.py" : isDraft ? "尚未生成" : "plot_fig3.py"}
              mono
            />
            <MetaRow label="构图参考素材" value="mat_chen2019_fig4" mono />
            <MetaRow
              label="下游手稿"
              value={
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={() => onOpenObject(isStale ? "ms-blocked-1" : "ms-clean-1", { newTab: true })}
                >
                  AIAA J. · §3
                  <ArrowUpRightIcon aria-hidden />
                </Button>
              }
            />
          </div>
        </section>

        <section className="flex flex-col gap-3">
          <div className="flex items-center gap-1.5 border-b pb-2 text-xs font-medium text-muted-foreground">
            <HistoryIcon className="size-3.5" aria-hidden />
            <span>版本历史</span>
          </div>
          <div className="flex flex-col gap-3 text-xs">
            {[
              {
                ver: "v2",
                note: isStale ? "待按 RUN-11 重绘子板 b" : "微调标注字号并通过 wp.preflight()",
                author: "小准 · 绘图分身",
                time: "2 小时前",
                latest: true,
              },
              {
                ver: "v1",
                note: isMicroscopy ? "原始纹影扫描件锁定哈希入库" : "首次矢量初稿落盘",
                author: isMicroscopy ? "林川 · 风洞 A2" : "werden_plot",
                time: "昨天",
                latest: false,
              },
            ].map((item, idx) => (
              <div key={item.ver} className="relative flex items-start justify-between gap-2 pl-4">
                <span
                  aria-hidden
                  className={
                    item.latest
                      ? "absolute top-1 left-0 size-2 rounded-full bg-foreground"
                      : "absolute top-1 left-0 size-2 rounded-full bg-muted-foreground/40"
                  }
                />
                {idx === 0 ? (
                  <span aria-hidden className="absolute top-3.5 -bottom-3.5 left-1 w-px bg-border" />
                ) : null}
                <div className="flex min-w-0 flex-col gap-0.5">
                  <span className="truncate">
                    <span className="font-mono font-semibold text-foreground">{item.ver}</span>
                    <span className="mx-1 text-muted-foreground">·</span>
                    <span className={item.latest ? "text-foreground" : "text-muted-foreground"}>
                      {item.note}
                    </span>
                  </span>
                  <span className="text-muted-foreground">{item.author}</span>
                </div>
                <span className="shrink-0 text-muted-foreground tabular-nums">{item.time}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    )
  }

  /* ---------------------------- Tab 1: 未出图双车道骨架态 ---------------------------- */
  if (isDraft) {
    return (
      <div className="flex min-w-0 flex-col gap-4 text-xs">
        <div className="flex flex-col gap-3 rounded-lg border border-dashed bg-muted/20 p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-sm bg-muted px-1.5 py-0.5 font-mono font-semibold text-foreground">
              {figCode}
            </span>
            <span className="rounded-sm bg-muted px-1.5 py-0.5 font-mono text-muted-foreground">
              {rhetoricalRole}
            </span>
          </div>
          <p className="text-sm font-semibold leading-snug text-foreground">{singleClaim}</p>
          <p className="leading-relaxed text-muted-foreground">
            尚未生成矢量图稿。可走慢车道让小准按修辞论点给出 2–3 套版式与 ASCII 骨架，或直接进 58 套模板库选用具体图型。
          </p>
          <div className="grid grid-cols-2 gap-2 pt-1">
            <Button
              type="button"
              size="xs"
              onClick={() =>
                onAsk(
                  `${figCode} · 修辞提案（慢车道）`,
                  `按 werden-plotting 慢车道为「${singleClaim}」路由修辞角色（${rhetoricalRole}），给出 2–3 套版式方案与 ASCII 骨架，确认后再生成脚本。`,
                )
              }
            >
              <SparklesIcon aria-hidden />
              按论点出方案
            </Button>
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() =>
                openTavottoStudio({ initialSubview: "templates", initialCategory: "权衡" })
              }
            >
              <LayoutGridIcon aria-hidden />
              从 58 模板直选
            </Button>
          </div>
        </div>

        <div className="flex flex-col divide-y border-t">
          <MetaRow label="待绑定数据" value="Tab.1 · 主工况峰值热流对比表" />
          <MetaRow label="继承语义色" value="charter:hypersonic-v1" mono />
          <MetaRow label="目标期刊" value={`${currentJournal.label} · ${currentJournal.size}`} />
        </div>
      </div>
    )
  }

  /* ---------------------------- Tab 1: 图面与预检 ---------------------------- */
  return (
    <div className="flex min-w-0 flex-col gap-4">
      {/* Zone 1: 直接使用 Agent-UI 已有 Carousel 图片轮播组件展示整图与各子板 */}
      <Carousel
        aria-label={`${figCode} 图面与子板轮播`}
        showArrows={slides.length > 1}
        showDots={slides.length > 1}
        gap={12}
        index={slideIndex}
        onIndexChange={setSlideIndex}
      >
        {slides.map((slide) => (
          <CarouselItem key={slide.id}>
            <div className="flex flex-col gap-2.5 rounded-lg bg-muted/35 p-3">
              <div className="flex items-center justify-between gap-2 text-xs">
                <div className="flex min-w-0 items-center gap-1.5">
                  <span className="rounded-sm bg-card px-1.5 py-0.5 font-mono font-semibold text-foreground">
                    {slide.tag}
                  </span>
                  <span className="truncate font-medium text-foreground">{slide.label}</span>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  {slide.stale ? <Badge variant="destructive">待刷新</Badge> : null}
                  <span className="font-mono text-muted-foreground tabular-nums">{currentJournal.size}</span>
                </div>
              </div>
              <div className="min-w-0">{slide.visual}</div>
            </div>
          </CarouselItem>
        ))}
      </Carousel>

      {/* Zone 2: 修辞角色 + 一句话核心论点与可折叠图注草稿 */}
      <div className="flex flex-col gap-1.5 text-xs">
        <div className="flex items-center gap-1.5">
          <span className="rounded-sm bg-muted px-1.5 py-0.5 font-mono text-muted-foreground">
            {rhetoricalRole}
          </span>
        </div>
        <p className="text-sm font-semibold leading-snug text-foreground">{singleClaim}</p>
        <Collapsible open={captionOpen} onOpenChange={setCaptionOpen}>
          <div className="flex items-center justify-between gap-2">
            <CollapsibleTrigger asChild>
              <Button type="button" variant="ghost" size="xs">
                {captionOpen ? "收起图注草稿" : "展开图注草稿（Caption）"}
                <ChevronDownIcon aria-hidden />
              </Button>
            </CollapsibleTrigger>
            <div className="flex shrink-0 items-center gap-1">
              <Button type="button" variant="ghost" size="xs" onClick={handleCopyCaption}>
                {copied ? <CheckIcon aria-hidden /> : <CopyIcon aria-hidden />}
                {copied ? "已复制" : "复制"}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => onAsk(`${figCode} · 带入手稿`, `将 ${figCode} 及其图注草稿插入论文手稿 Results 章节。`)}
              >
                带入手稿
              </Button>
            </div>
          </div>
          <CollapsibleContent className="mt-1.5 rounded-md bg-muted/35 p-2.5 leading-relaxed text-muted-foreground">
            {captionBody}
          </CollapsibleContent>
        </Collapsible>
      </div>

      {/* Zone 3: 通栏 3 栏规格与轻量预设切换（消费 plot-catalog 15 期刊 + 32 色板与论文语义色宪章） */}
      <div className="grid grid-cols-3 divide-x border-y text-xs">
        <div className="flex min-w-0 flex-col gap-0.5 py-2.5 pr-2">
          <span className="text-muted-foreground">期刊画幅</span>
          <Popover open={journalPop} onOpenChange={setJournalPop}>
            <PopoverTrigger asChild>
              <button
                type="button"
                className="inline-flex min-w-0 cursor-pointer items-center gap-0.5 text-left font-semibold text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="truncate">{currentJournal.label}</span>
                <ChevronDownIcon className="size-3 shrink-0 text-muted-foreground" aria-hidden />
              </button>
            </PopoverTrigger>
            <PopoverContent align="start">
              <div className="flex w-52 flex-col gap-1 text-xs">
                {JOURNAL_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setJournalId(preset.id)
                      setJournalPop(false)
                      onAsk(
                        `${figCode} · 切换画幅 ${preset.label}`,
                        `按「${preset.label}（${preset.size}）」重跑 werden_plot 重绘 ${figCode}，锁定 exact_size=True 并复跑 wp.preflight()。`,
                      )
                    }}
                    className="flex cursor-pointer items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left transition-colors hover:bg-muted"
                  >
                    <span className="font-medium text-foreground">{preset.label}</span>
                    <span className="font-mono text-muted-foreground tabular-nums">{preset.size}</span>
                  </button>
                ))}
              </div>
            </PopoverContent>
          </Popover>
        </div>

        <div className="flex min-w-0 flex-col gap-0.5 px-2.5 py-2.5">
          <span className="text-muted-foreground">色板宪章</span>
          <Popover open={palettePop} onOpenChange={setPalettePop}>
            <PopoverTrigger asChild>
              <button
                type="button"
                className="inline-flex min-w-0 cursor-pointer items-center gap-0.5 text-left font-semibold text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="truncate">{currentPalette.label}</span>
                <ChevronDownIcon className="size-3 shrink-0 text-muted-foreground" aria-hidden />
              </button>
            </PopoverTrigger>
            <PopoverContent align="center">
              <div className="flex w-56 flex-col gap-1 text-xs">
                {PALETTE_PRESETS.map((pal) => (
                  <button
                    key={pal.id}
                    type="button"
                    onClick={() => {
                      setPaletteId(pal.id)
                      setPalettePop(false)
                      onAsk(
                        `${figCode} · 换色板 ${pal.label}`,
                        `将 ${figCode} 切换至「${pal.label}」（遵守论文语义色宪章 charter:hypersonic-v1），重绘并复查 CVD 色盲安全。`,
                      )
                    }}
                    className="flex cursor-pointer flex-col gap-0.5 rounded-md px-2 py-1.5 text-left transition-colors hover:bg-muted"
                  >
                    <span className="font-medium text-foreground">{pal.label}</span>
                    <span className="text-muted-foreground">{pal.note}</span>
                  </button>
                ))}
              </div>
            </PopoverContent>
          </Popover>
        </div>

        <div className="flex min-w-0 flex-col gap-0.5 py-2.5 pl-2.5">
          <span className="text-muted-foreground">出版预检</span>
          <span
            className={
              isStale
                ? "truncate font-semibold text-destructive tabular-nums"
                : "truncate font-semibold text-foreground tabular-nums"
            }
          >
            {isStale ? "3 / 4 · 1 过期" : "4 / 4 通过"}
          </span>
        </div>
      </div>

      {/* Zone 4: 按子形态自适应的极简线条预检轨 */}
      <div className="flex flex-col divide-y">
        {isMicroscopy ? (
          <>
            <CheckRow label="比例尺与标定完整（5 mm）" value="已核实" />
            <CheckRow label="原图哈希锁定（防局部篡改）" value="sha 8c41…e2" />
            <CheckRow label="导出分辨率（≥ 300 DPI）" value="600 DPI" />
            <CheckRow label="双子板原图来源一致" value="风洞 A2 0712" />
          </>
        ) : isSchematic ? (
          <>
            <CheckRow label="视觉流向与层级自检" value="通过" />
            <CheckRow label="色盲与灰度安全（OKLab / CVD）" value="pass" />
            <CheckRow label="最小字号与线宽（≥ 7 pt）" value="Type 42" />
            <CheckRow label="矢量分组可编辑（Tavotto SVG）" value="无位图嵌套" />
          </>
        ) : (
          <>
            <CheckRow label="色盲与灰度安全（OKLab / CVD）" value="pass" />
            <CheckRow label="物理画幅与字号（误差 0.1 mm）" value="≥ 7 pt · T42" />
            <CheckRow label="视觉自检（无遮挡 / 诚实坐标）" value="已核查" />
            <CheckRow
              label={isStale ? "子板 b 上游数据过期（Tab.2）" : `${panels.length} 个子板数据源新鲜度`}
              value={isStale ? "RUN-11 已重跑" : "全部同步"}
              failed={isStale}
              action={
                isStale ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    onClick={() =>
                      onAsk("Fig.4 · 重绘子板 b", "基于最新 RUN-11 与 Tab.2 重绘 Fig.4 子板 b 并复跑 wp.preflight()。")
                    }
                  >
                    重绘同步
                  </Button>
                ) : undefined
              }
            />
          </>
        )}
      </div>

      {/* Zone 5: 双键动作底栏 — 点击「Tavotto 精修」直接进入 Tavotto 精修页面 */}
      <div className="grid grid-cols-2 gap-2 border-t pt-3">
        {isStale ? (
          <Button
            type="button"
            size="xs"
            onClick={() =>
              onAsk("Fig.4 · 重绘同步", "基于最新 RUN-11 与 Tab.2 重绘 Fig.4 并记录审计结果。")
            }
          >
            <RefreshCwIcon aria-hidden />
            重绘同步（1 过期）
          </Button>
        ) : (
          <Button
            type="button"
            size="xs"
            onClick={() =>
              onAsk(`${figCode} · 导出 SVG / PDF`, `导出 ${figCode} 出版级矢量 SVG 与 PDF，保留可编辑文字图层。`)
            }
          >
            <DownloadIcon aria-hidden />
            导出 SVG / PDF
          </Button>
        )}
        <Button type="button" variant="outline" size="xs" onClick={() => openTavottoStudio({ initialSubview: "canvas" })}>
          Tavotto 精修
        </Button>
      </div>
    </div>
  )
}
