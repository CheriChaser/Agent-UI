"use client"

import * as React from "react"
import {
  AlertCircleIcon,
  ArrowUpRightIcon,
  CheckIcon,
  ChevronDownIcon,
  CopyIcon,
  HistoryIcon,
  LockIcon,
  PencilLineIcon,
  RefreshCwIcon,
  SlidersHorizontalIcon,
} from "lucide-react"

import { Badge } from "@/registry/ui/badge"
import { Button } from "@/registry/ui/button"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/registry/ui/collapsible"
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/ui/popover"
import { SegmentedControl, SegmentedControlItem } from "@/registry/ui/segmented-control"
import {
  ComparisonMatrix,
  type ComparisonColumn,
  type ComparisonRow,
} from "@/registry/blocks/agent-ui/research-workbench/research-surface"
import type { DemoObjectId, DemoObjectSpec } from "./reading-demo-catalog"

interface NumericTableRow {
  readonly id: string
  readonly label: string
  readonly isBaseline?: boolean
  readonly isBest?: boolean
  readonly stale?: boolean
  readonly cells: Record<string, string | number>
}

function fmtNum(val: string | number, decimals: 1 | 2): string {
  if (typeof val === "number") return val.toFixed(decimals)
  return val
}

function buildLatexBooktabs(
  code: string,
  caption: string,
  footnote: string,
  rowHeader: string,
  cols: readonly { key: string; label: string }[],
  rows: readonly NumericTableRow[],
  decimals: 1 | 2,
): string {
  const align = `l${"r".repeat(cols.length)}`
  const headerLine = [rowHeader, ...cols.map((c) => c.label)].join(" & ") + " \\\\"
  const bodyLines = rows.map((row) => {
    const vals = cols.map((c) => {
      const text = fmtNum(row.cells[c.key] ?? "—", decimals)
      return row.isBest && c.key === "delta" ? `\\textbf{${text}}` : text
    })
    return `${row.label} & ${vals.join(" & ")} \\\\`
  })
  return [
    "\\begin{table}[t]",
    "\\centering",
    `\\caption{${code}: ${caption}}`,
    `\\begin{tabular}{${align}}`,
    "\\toprule",
    headerLine,
    "\\midrule",
    ...bodyLines,
    "\\bottomrule",
    "\\end{tabular}",
    `\\\\[2pt]{\\footnotesize ${footnote}}`,
    "\\end{table}",
  ].join("\n")
}

function buildMarkdownTable(
  rowHeader: string,
  cols: readonly { key: string; label: string }[],
  rows: readonly NumericTableRow[],
  decimals: 1 | 2,
): string {
  const head = `| ${rowHeader} | ${cols.map((c) => c.label).join(" | ")} |`
  const sep = `| --- | ${cols.map(() => "---:").join(" | ")} |`
  const body = rows.map(
    (row) => `| ${row.label} | ${cols.map((c) => fmtNum(row.cells[c.key] ?? "—", decimals)).join(" | ")} |`,
  )
  return [head, sep, ...body].join("\n")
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

const MAIN_ROWS: readonly NumericTableRow[] = [
  {
    id: "u",
    label: "均匀对照 R̄=9",
    isBaseline: true,
    cells: { seeds: "5", qmax: 4.17, delta: "−3.5%", xtr: "+4.1%" },
  },
  {
    id: "p",
    label: "展向渐变 A=0.4",
    isBest: true,
    cells: { seeds: "5", qmax: 3.53, delta: "−15.2%*", xtr: "+18.4%" },
  },
  {
    id: "wt",
    label: "风洞 A2 校核",
    cells: { seeds: "3", qmax: 3.59, delta: "−13.8%", xtr: "+16.2%" },
  },
]

const ABLATION_ROWS: readonly NumericTableRow[] = [
  { id: "a0", label: "α = 0°", isBest: true, cells: { amp: 0.4, delta: "−15.2%", note: "最优区" } },
  { id: "a4", label: "α = 4°", cells: { amp: 0.4, delta: "−7.1%", note: "收益衰减" } },
  { id: "a6", label: "α = 6°", stale: true, cells: { amp: 0.4, delta: "−2.3%", note: "待刷新" } },
]

const INITIAL_LIT_ROWS: readonly NumericTableRow[] = [
  { id: "l1", label: "Chen 2019", cells: { method: "风洞", ma: "6.0", shift: "+18–30%" } },
  { id: "l2", label: "Li 2021", cells: { method: "LES", ma: "6.0", shift: "+12–22%" } },
  { id: "l3", label: "Novak 2023", cells: { method: "LES", ma: "8.0", shift: "饱和" } },
]

export function TableDemoContent({
  spec,
  tab,
  onOpenObject,
  onAsk,
}: {
  spec: DemoObjectSpec
  tab: string
  onOpenObject: (id: DemoObjectId, opts?: { newTab?: boolean }) => void
  onAsk: (refLabel: string, prompt?: string) => void
}) {
  const mode = spec.mode as "main" | "ablation" | "manual"
  const isStale = mode === "ablation"
  const isManual = mode === "manual"

  const [view, setView] = React.useState<"structured" | "booktabs">("structured")
  const [decimals, setDecimals] = React.useState<1 | 2>(2)
  const [highlightBest, setHighlightBest] = React.useState(true)
  const [captionOpen, setCaptionOpen] = React.useState(false)
  const [copiedKind, setCopiedKind] = React.useState<"latex" | "md" | "caption" | null>(null)
  const [manualRows, setManualRows] = React.useState<readonly NumericTableRow[]>(INITIAL_LIT_ROWS)
  const [editingCell, setEditingCell] = React.useState<{ rowId: string; colKey: string } | null>(null)
  const [editDraft, setEditDraft] = React.useState("")
  const [manualDirty, setManualDirty] = React.useState(false)

  React.useEffect(() => {
    setView("structured")
    setCaptionOpen(false)
    setEditingCell(null)
  }, [spec.id])

  const code = isManual ? "Tab.3" : isStale ? "Tab.2" : "Tab.1"
  const rowHeader = isManual ? "代表文献" : isStale ? "攻角" : "工况组"
  const cols = isManual
    ? [
        { key: "method", label: "手段" },
        { key: "ma", label: "Ma" },
        { key: "shift", label: "转捩后移" },
      ]
    : isStale
      ? [
          { key: "amp", label: "幅值 A" },
          { key: "delta", label: "q̇_max 降幅" },
          { key: "note", label: "状态" },
        ]
      : [
          { key: "seeds", label: "种子" },
          { key: "qmax", label: "q̇_max" },
          { key: "delta", label: "降幅" },
          { key: "xtr", label: "Δx_tr" },
        ]

  const rows: readonly NumericTableRow[] = isManual
    ? manualRows
    : isStale
      ? ABLATION_ROWS
      : MAIN_ROWS

  const findingHeadline = isManual
    ? "小半径（R < 10 mm）下风洞与数值一致呈后移趋势，Ma 8 大半径区转为横流主导。"
    : isStale
      ? "迎角 α > 4° 时热流收益由 15.2% 衰减至 7.1%，α = 6° 工况待 RUN-11 刷新。"
      : "展向渐变 A=0.4 将峰值热流压低 15.2 ± 0.8%（p = 0.004），风洞 A2 实测复核一致。"

  const captionText = isManual
    ? "代表性高超声速钝体转捩实验与数值研究口径对照表。"
    : isStale
      ? "不同攻角下展向相位调制（A = 0.4）峰值热流降幅消融汇总。"
      : "Ma 6 等平均半径（R̄ = 9 mm）条件下主工况峰值热流与转捩后移对比。"

  const footnoteText = isManual
    ? "注：数据整理自文献调研精读卡片，手工校核录入；饱和阈值均在 R ≈ 12 mm 附近。"
    : isStale
      ? "注：均在固定网格量与 CFL 下运行 5 种子；α = 6° 行因 RUN-11 重跑暂标待刷新。"
      : "注：q̇_max 单位 MW/m²；* 表示相对均匀对照配对 t 检验 p < 0.01，粗体为同列最优值。"

  const copyText = (kind: "latex" | "md" | "caption", text: string) => {
    void navigator.clipboard?.writeText(text)
    setCopiedKind(kind)
    setTimeout(() => setCopiedKind(null), 1500)
  }

  const commitManualEdit = () => {
    if (!editingCell) return
    const nextVal = editDraft.trim()
    if (nextVal) {
      setManualRows((prev) =>
        prev.map((row) =>
          row.id === editingCell.rowId
            ? { ...row, cells: { ...row.cells, [editingCell.colKey]: nextVal } }
            : row,
        ),
      )
      setManualDirty(true)
    }
    setEditingCell(null)
  }

  /* ---------------------------- Tab 2: 溯源与引用 ---------------------------- */
  if (tab === "lineage") {
    return (
      <div className="flex min-w-0 flex-col gap-5">
        <section className="flex flex-col">
          <div className="flex items-center justify-between gap-2 border-b pb-2 text-xs">
            <span className="font-medium text-muted-foreground">加工溯源</span>
            <span className="font-mono text-muted-foreground">{isManual ? "手工录入" : "v2"}</span>
          </div>
          <div className="flex flex-col divide-y">
            <MetaRow
              label="来源对象"
              value={
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={() => onOpenObject(isManual ? "survey-whale-1" : "exp-conf-1")}
                >
                  {isManual ? "钝化半径全景调研" : "等平均半径对照"}
                  <ArrowUpRightIcon aria-hidden />
                </Button>
              }
            />
            <MetaRow
              label="加工方式"
              value={isManual ? "手工整理录入（无脚本指纹）" : isStale ? "脚本聚合 · agg_abl.py" : "脚本聚合 · agg_main.py"}
              mono={!isManual}
            />
            {!isManual ? (
              <>
                <MetaRow label="关联运行" value={isStale ? "RUN-01 · RUN-11*" : "RUN-01 · RUN-02 · RUN-06"} mono />
                <MetaRow label="输入指纹" value="sha256:e5f0…3a" mono />
              </>
            ) : (
              <MetaRow label="引文锚点" value="Chen 2019 · Li 2021 · Novak 2023" />
            )}
          </div>
        </section>

        <section className="flex flex-col">
          <div className="flex items-center justify-between gap-2 border-b pb-2 text-xs">
            <span className="font-medium text-muted-foreground">下游引用对象</span>
            <span className="font-mono text-muted-foreground tabular-nums">{isManual ? 1 : 2}</span>
          </div>
          <div className="flex flex-col divide-y text-xs">
            {!isManual ? (
              <div className="flex items-center justify-between gap-2 py-2.5">
                <div className="flex min-w-0 flex-col gap-0.5">
                  <span className="truncate font-medium text-foreground">
                    {isStale ? "Fig.4 · 攻角与相位消融边界图" : "Fig.3 · 相位调制对峰值热流的影响"}
                  </span>
                  <span className={isStale ? "text-destructive" : "text-muted-foreground"}>
                    {isStale ? "上游运行变更 · 同步过期" : "已对齐最新表快照"}
                  </span>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={() => onOpenObject(isStale ? "fig-skel-1" : "fig-live-1", { newTab: true })}
                >
                  打开
                  <ArrowUpRightIcon aria-hidden />
                </Button>
              </div>
            ) : null}
            <div className="flex items-center justify-between gap-2 py-2.5">
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="truncate font-medium text-foreground">
                  {isManual ? "论文手稿 · §2 相关工作" : "论文手稿 · §3 实验结果"}
                </span>
                <span className={isStale ? "text-destructive" : "text-muted-foreground"}>
                  {isStale ? "触发投稿一致性阻断" : "已生成 LaTeX 三线表绑定"}
                </span>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => onOpenObject(isStale ? "ms-blocked-1" : "ms-clean-1", { newTab: true })}
              >
                打开
                <ArrowUpRightIcon aria-hidden />
              </Button>
            </div>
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
                note: isManual ? "补入 Novak 2023 Ma 8 饱和口径" : isStale ? "RUN-11 重跑后待重算 α=6° 行" : "补入风洞 A2 批次 0712 校核行",
                author: isManual ? "研究者手工校核" : "agg_main.py",
                time: "2 小时前",
                latest: true,
              },
              {
                ver: "v1",
                note: isManual ? "从鲸吞调研卡片初始化文献表" : "首次由聚合脚本落盘生成",
                author: isManual ? "小准 · 文献分身" : "werden_experiment",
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

  /* ---------------------------- Tab 1: 数据与交付 ---------------------------- */
  const matrixCols: ComparisonColumn[] = cols.map((c) => ({ key: c.key, label: c.label }))
  const matrixRows: ComparisonRow[] = rows.map((row) => ({
    id: row.id,
    label: highlightBest && row.isBest ? `${row.label} ★` : row.label,
    values: Object.fromEntries(
      cols.map((col) => {
        const raw = row.cells[col.key] ?? "—"
        const text = fmtNum(raw, decimals)
        const isEditing =
          isManual && editingCell?.rowId === row.id && editingCell?.colKey === col.key

        if (isEditing) {
          return [
            col.key,
            {
              text,
              status: "reported" as const,
              nowrap: true,
              node: (
                <input
                  autoFocus
                  value={editDraft}
                  onChange={(e) => setEditDraft(e.target.value)}
                  onBlur={commitManualEdit}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") commitManualEdit()
                    if (e.key === "Escape") setEditingCell(null)
                  }}
                  aria-label={`编辑 ${row.label} ${col.label}`}
                  className="w-full min-w-12 max-w-20 rounded-sm border bg-background px-1 py-0.5 font-mono text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              ),
            },
          ]
        }

        const isBoldBest = highlightBest && row.isBest && (col.key === "delta" || col.key === "qmax")
        return [
          col.key,
          {
            text,
            status: row.stale ? ("pending" as const) : ("reported" as const),
            nowrap: true,
            node: isManual ? (
              <button
                type="button"
                title="点击修改单元格（手工录入表）"
                onClick={() => {
                  setEditingCell({ rowId: row.id, colKey: col.key })
                  setEditDraft(text)
                }}
                className="cursor-pointer rounded-sm px-1 py-0.5 text-left font-mono text-foreground underline decoration-border decoration-dashed underline-offset-2 hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {text}
              </button>
            ) : isBoldBest ? (
              <span className="font-mono font-semibold text-foreground tabular-nums">{text}</span>
            ) : row.isBaseline ? (
              <span className="font-mono text-muted-foreground tabular-nums">{text}</span>
            ) : undefined,
          },
        ]
      }),
    ),
  }))

  const latexSource = buildLatexBooktabs(
    code,
    captionText,
    footnoteText,
    rowHeader,
    cols,
    rows,
    decimals,
  )
  const mdSource = buildMarkdownTable(rowHeader, cols, rows, decimals)

  return (
    <div className="flex min-w-0 flex-col gap-4">
      {/* Zone 1: 紧凑单行控制条（来源可信标 + [结构表 | 三线表] + 呈现精度） */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex min-w-0 items-center gap-1.5">
          <span className="rounded-sm bg-muted px-1.5 py-0.5 font-mono font-semibold text-foreground">
            {code}
          </span>
          {isManual ? (
            <Badge variant="outline">
              <PencilLineIcon aria-hidden />
              {manualDirty ? "手工录入 · 已改" : "手工录入"}
            </Badge>
          ) : (
            <span className="inline-flex items-center gap-1 text-muted-foreground">
              <LockIcon className="size-3 shrink-0" aria-hidden />
              <span>脚本只读</span>
            </span>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <div className="w-32">
            <SegmentedControl
              selectedKeys={[view]}
              onSelectionChange={(keys) => {
                const next = Array.from(keys)[0]
                if (next === "structured" || next === "booktabs") setView(next)
              }}
            >
              <SegmentedControlItem id="structured">结构表</SegmentedControlItem>
              <SegmentedControlItem id="booktabs">三线表</SegmentedControlItem>
            </SegmentedControl>
          </div>
          {!isManual ? (
            <Popover>
              <PopoverTrigger asChild>
                <Button type="button" variant="outline" size="icon-xs" aria-label="呈现精度与高亮设置">
                  <SlidersHorizontalIcon aria-hidden />
                </Button>
              </PopoverTrigger>
              <PopoverContent align="end">
                <div className="flex w-44 flex-col gap-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-muted-foreground">小数位</span>
                    <div className="flex gap-1">
                      {([1, 2] as const).map((d) => (
                        <Button
                          key={d}
                          type="button"
                          variant={decimals === d ? "secondary" : "ghost"}
                          size="xs"
                          onClick={() => setDecimals(d)}
                        >
                          {d} 位
                        </Button>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-muted-foreground">最优项加粗</span>
                    <Button
                      type="button"
                      variant={highlightBest ? "secondary" : "ghost"}
                      size="xs"
                      onClick={() => setHighlightBest((v) => !v)}
                    >
                      {highlightBest ? "开" : "关"}
                    </Button>
                  </div>
                </div>
              </PopoverContent>
            </Popover>
          ) : null}
        </div>
      </div>

      {/* 仅过期时出现单行功能红警示 */}
      {isStale ? (
        <div className="flex items-center justify-between gap-2 rounded-lg bg-destructive/10 px-3 py-2 text-xs">
          <span className="inline-flex min-w-0 items-center gap-1.5 text-destructive">
            <AlertCircleIcon className="size-3.5 shrink-0" aria-hidden />
            <span className="truncate">上游运行 RUN-11 已重跑，α = 6° 汇总值过期</span>
          </span>
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={() =>
              onAsk("Tab.2 · 重跑聚合刷新", "重跑 agg_abl.py 同步 RUN-11 最新结果并刷新 Tab.2。")
            }
          >
            <RefreshCwIcon aria-hidden />
            重跑
          </Button>
        </div>
      ) : null}

      {/* Zone 2: 结构表（默认） vs 学术三线表（Booktabs 实时预览） */}
      {view === "booktabs" ? (
        <div className="flex flex-col gap-2.5 rounded-lg bg-muted/35 p-3.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-muted-foreground">LaTeX booktabs 预览</span>
            <div className="flex shrink-0 items-center gap-1">
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => copyText("md", mdSource)}
              >
                {copiedKind === "md" ? <CheckIcon aria-hidden /> : <CopyIcon aria-hidden />}
                {copiedKind === "md" ? "已复制" : "Markdown"}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() => copyText("latex", latexSource)}
              >
                {copiedKind === "latex" ? <CheckIcon aria-hidden /> : <CopyIcon aria-hidden />}
                {copiedKind === "latex" ? "已复制 LaTeX" : "复制 LaTeX"}
              </Button>
            </div>
          </div>

          <div className="flex flex-col gap-2 rounded-md bg-card px-3 py-3 text-foreground">
            <p className="text-center font-medium leading-snug">
              <span className="font-semibold">{code}</span> {captionText}
            </p>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr className="border-t-2 border-b border-foreground/80">
                    <th scope="col" className="py-1.5 pr-2 text-left font-semibold whitespace-nowrap">
                      {rowHeader}
                    </th>
                    {cols.map((col) => (
                      <th
                        key={col.key}
                        scope="col"
                        className="px-2 py-1.5 text-right font-semibold whitespace-nowrap last:pr-0"
                      >
                        {col.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="border-b-2 border-foreground/80">
                  {rows.map((row) => (
                    <tr key={row.id}>
                      <th scope="row" className="py-1.5 pr-2 text-left font-normal whitespace-nowrap">
                        {row.label}
                      </th>
                      {cols.map((col) => {
                        const text = fmtNum(row.cells[col.key] ?? "—", decimals)
                        const bold = highlightBest && row.isBest && (col.key === "delta" || col.key === "qmax")
                        return (
                          <td
                            key={col.key}
                            className={
                              bold
                                ? "px-2 py-1.5 text-right font-mono font-semibold whitespace-nowrap tabular-nums last:pr-0"
                                : "px-2 py-1.5 text-right font-mono whitespace-nowrap tabular-nums last:pr-0"
                            }
                          >
                            {text}
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="leading-relaxed text-muted-foreground">{footnoteText}</p>
          </div>
        </div>
      ) : (
        <ComparisonMatrix
          rowHeaderLabel={rowHeader}
          columns={matrixCols}
          rows={matrixRows}
        />
      )}

      {/* Zone 3: 核心发现与表题/统计表注草稿（与 Figure 对称） */}
      <div className="flex flex-col gap-1.5 text-xs">
        <p className="text-sm font-semibold leading-snug text-foreground">{findingHeadline}</p>
        <Collapsible open={captionOpen} onOpenChange={setCaptionOpen}>
          <div className="flex items-center justify-between gap-2">
            <CollapsibleTrigger asChild>
              <Button type="button" variant="ghost" size="xs">
                {captionOpen ? "收起表题与统计表注" : "展开表题与统计表注"}
                <ChevronDownIcon aria-hidden />
              </Button>
            </CollapsibleTrigger>
            <div className="flex shrink-0 items-center gap-1">
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => copyText("caption", `${code} ${captionText}\n${footnoteText}`)}
              >
                {copiedKind === "caption" ? <CheckIcon aria-hidden /> : <CopyIcon aria-hidden />}
                {copiedKind === "caption" ? "已复制" : "复制"}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => onAsk(`${code} · 带入手稿`, `将 ${code} 以 LaTeX 三线表连同表题表注插入论文手稿。`)}
              >
                带入手稿
              </Button>
            </div>
          </div>
          <CollapsibleContent className="mt-1.5 flex flex-col gap-1 rounded-md bg-muted/35 p-2.5 leading-relaxed text-muted-foreground">
            <p className="font-medium text-foreground">{code} {captionText}</p>
            <p>{footnoteText}</p>
          </CollapsibleContent>
        </Collapsible>
      </div>

      {/* Zone 4: 通栏 3 栏规格条 */}
      <div className="grid grid-cols-3 divide-x border-y text-xs">
        <div className="flex flex-col gap-0.5 py-2.5 pr-3">
          <span className="text-muted-foreground">规模</span>
          <span className="font-mono font-semibold text-foreground tabular-nums">
            {rows.length} 行 × {cols.length + 1} 列
          </span>
        </div>
        <div className="flex flex-col gap-0.5 px-3 py-2.5">
          <span className="text-muted-foreground">统计口径</span>
          <span className="truncate font-semibold text-foreground">
            {isManual ? "文献整理口径" : "配对 t · 95% CI"}
          </span>
        </div>
        <div className="flex flex-col gap-0.5 py-2.5 pl-3">
          <span className="text-muted-foreground">溯源指纹</span>
          <span className="font-mono font-semibold text-foreground tabular-nums">
            {isManual ? "手工录入" : "e5f0…3a"}
          </span>
        </div>
      </div>

      {/* Zone 5: 双键动作底栏 */}
      <div className="grid grid-cols-2 gap-2 border-t pt-3">
        {isStale ? (
          <Button
            type="button"
            size="xs"
            onClick={() =>
              onAsk("Tab.2 · 重跑聚合刷新", "重跑 agg_abl.py 同步 RUN-11 最新结果并刷新 Tab.2。")
            }
          >
            <RefreshCwIcon aria-hidden />
            重跑聚合刷新
          </Button>
        ) : (
          <Button
            type="button"
            size="xs"
            onClick={() => copyText("latex", latexSource)}
          >
            {copiedKind === "latex" ? <CheckIcon aria-hidden /> : <CopyIcon aria-hidden />}
            {copiedKind === "latex" ? "已复制 LaTeX" : "复制 LaTeX 三线表"}
          </Button>
        )}
        <Button
          type="button"
          variant="outline"
          size="xs"
          onClick={() =>
            onAsk(
              `${code} · 派生科研图表`,
              `基于 ${code} 启动 werden-plotting 慢车道，提炼论点并提出 2–3 套科研图表方案。`,
            )
          }
        >
          派生科研图表 →
        </Button>
      </div>
    </div>
  )
}
