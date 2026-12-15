"use client"

import * as React from "react"
import { BarChart3Icon, CheckIcon, CopyIcon, GitCompareIcon, LayersIcon, PlusIcon, SearchIcon, TagIcon, XIcon } from "lucide-react"
import { cn } from "@/registry/lib/utils"
import { Button } from "@/registry/ui/button"
import type {
  ResearchExperimentCompareInput,
  ResearchExperimentCompareRow,
  ResearchExperimentCreateInput,
  ResearchExperimentEntry,
  ResearchExperimentLandscape,
  ResearchExperimentMetricDirection,
  ResearchSentenceDetailPayload,
  ResearchTextMaterialEntry,
} from "./research-types"

export type ExperimentSubView = "landscape" | "metrics" | "compare"

function directionSymbol(dir: ResearchExperimentMetricDirection): "↑" | "↓" | "—" {
  if (dir === "higher_better") return "↑"
  if (dir === "lower_better") return "↓"
  return "—"
}

function buildLocalLandscape(entries: readonly ResearchExperimentEntry[]): ResearchExperimentLandscape {
  const domainMap = new Map<string, Map<string, ResearchExperimentEntry[]>>()
  for (const entry of entries) {
    const dom = entry.taskDomain || "General"
    const ds = entry.dataset || "Benchmark"
    let dsMap = domainMap.get(dom)
    if (!dsMap) {
      dsMap = new Map()
      domainMap.set(dom, dsMap)
    }
    const arr = dsMap.get(ds) ?? []
    arr.push(entry)
    dsMap.set(ds, arr)
  }
  return {
    totalEntries: entries.length,
    domains: [...domainMap.entries()].map(([taskDomain, dsMap]) => ({
      taskDomain,
      datasets: [...dsMap.entries()].map(([dataset, list]) => {
        const sorted = [...list].sort((a, b) => b.publishedYm.localeCompare(a.publishedYm))
        const bestByMetric = new Map<string, { metricName: string; bestValue: number; unit?: string; direction: ResearchExperimentMetricDirection; methodName: string; publishedYm: string }>()
        for (const item of sorted) {
          for (const m of item.metrics) {
            const cur = bestByMetric.get(m.metricName)
            const better =
              !cur ||
              (m.direction === "lower_better" ? m.value < cur.bestValue : m.value > cur.bestValue)
            if (better) {
              bestByMetric.set(m.metricName, {
                metricName: m.metricName,
                bestValue: m.value,
                ...(m.unit ? { unit: m.unit } : {}),
                direction: m.direction,
                methodName: item.methodName,
                publishedYm: item.publishedYm,
              })
            }
          }
        }
        return {
          dataset,
          entryCount: list.length,
          latestYm: sorted[0]?.publishedYm ?? "",
          representativeMethods: sorted.slice(0, 4),
          topMetrics: [...bestByMetric.values()].slice(0, 3),
        }
      }),
    })),
  }
}

function computeLocalCompareRows(
  entries: readonly ResearchExperimentEntry[],
  input: ResearchExperimentCompareInput
): ResearchExperimentCompareRow[] {
  const dsNeedle = input.dataset.trim().toLowerCase()
  const candidates = entries.filter((e) => !dsNeedle || e.dataset.toLowerCase().includes(dsNeedle))
  return candidates.slice(0, input.limit ?? 12).map((entry) => ({
    entryId: entry.entryId,
    paperId: entry.paperId,
    paperTitle: entry.paperTitle,
    methodName: entry.methodName,
    dataset: entry.dataset,
    setting: entry.setting,
    publishedYm: entry.publishedYm,
    sentenceId: entry.sentenceId,
    sentenceQuote: entry.sentenceQuote,
    page: entry.page,
    provenanceStatus: entry.provenanceStatus,
    metrics: entry.metrics,
    deltas: input.myMetrics.flatMap((my) => {
      const base = entry.metrics.find((m) => m.metricName.toLowerCase() === my.metricName.toLowerCase())
      if (!base) return []
      const dir = my.direction ?? base.direction
      const delta = Number((my.value - base.value).toFixed(4))
      const formattedDelta = delta === 0 ? "0" : `${delta > 0 ? "+" : ""}${delta}`
      let outcome: "win" | "loss" | "tie" | "neutral" = "neutral"
      if (dir === "higher_better") outcome = delta > 0 ? "win" : delta < 0 ? "loss" : "tie"
      else if (dir === "lower_better") outcome = delta < 0 ? "win" : delta > 0 ? "loss" : "tie"
      const badge: "↑" | "↓" | "—" = delta > 0 ? "↑" : delta < 0 ? "↓" : "—"
      return [{
        metricName: base.metricName,
        myValue: my.value,
        baselineValue: base.value,
        delta,
        formattedDelta,
        ...(base.unit ? { unit: base.unit } : {}),
        direction: dir,
        outcome,
        badge,
      }]
    }),
  }))
}

function toSentenceEntry(entry: ResearchExperimentEntry): ResearchTextMaterialEntry {
  return {
    entryId: `exp-src-${entry.entryId}`,
    paperId: entry.paperId,
    paperTitle: entry.paperTitle || entry.sourceCitation || "外部快录文献",
    parseId: entry.parseId,
    sentenceId: entry.sentenceId,
    documentChecksum: entry.documentChecksum,
    originalText: entry.sentenceQuote,
    zhTranslation: entry.conclusionZh,
    sectionTag: "Results",
    intentTag: "实验涨点归因",
    topicTags: entry.tags.length > 0 ? entry.tags : [entry.dataset, entry.methodName],
    page: entry.page,
    rects: null,
    provenanceStatus: entry.provenanceStatus,
    createdAt: entry.updatedAt,
    updatedAt: entry.updatedAt,
  }
}

export interface ExperimentLibraryPanelProps {
  experiments?: readonly ResearchExperimentEntry[]
  landscape?: ResearchExperimentLandscape
  statusPill?: React.ReactNode
  onSelectProvenance?: (payload: ResearchSentenceDetailPayload) => void
  onCreateExperiment?: (input: ResearchExperimentCreateInput) => Promise<ResearchExperimentEntry>
  onUpdateExperimentTags?: (entryId: string, tags: readonly string[]) => Promise<ResearchExperimentEntry>
  onCompareExperiments?: (input: ResearchExperimentCompareInput) => Promise<readonly ResearchExperimentCompareRow[]>
}

export function ExperimentLibraryPanel({
  experiments = [],
  landscape,
  statusPill,
  onSelectProvenance,
  onCreateExperiment,
  onUpdateExperimentTags,
  onCompareExperiments,
}: ExperimentLibraryPanelProps) {
  const [localAdded, setLocalAdded] = React.useState<ResearchExperimentEntry[]>([])
  const [tagOverrides, setTagOverrides] = React.useState<Record<string, readonly string[]>>({})
  const mergedEntries = React.useMemo(() => {
    const map = new Map<string, ResearchExperimentEntry>()
    for (const item of [...localAdded, ...experiments]) {
      const tags = tagOverrides[item.entryId] ?? item.tags
      map.set(item.entryId, { ...item, tags })
    }
    return [...map.values()]
  }, [experiments, localAdded, tagOverrides])

  const [subView, setSubView] = React.useState<ExperimentSubView>("landscape")
  const [datasetFilter, setDatasetFilter] = React.useState("all")
  const [metricFilter, setMetricFilter] = React.useState("all")
  const [tagFilter, setTagFilter] = React.useState("all")
  const [ymFilter, setYmFilter] = React.useState("")
  const [searchQuery, setSearchQuery] = React.useState("")
  const [quickAddOpen, setQuickAddOpen] = React.useState(false)
  const [tagInputById, setTagInputById] = React.useState<Record<string, string>>({})
  const [compareRows, setCompareRows] = React.useState<readonly ResearchExperimentCompareRow[]>([])
  const [compareCopied, setCompareCopied] = React.useState(false)
  const [formError, setFormError] = React.useState("")
  const [panelError, setPanelError] = React.useState("")

  // Quick-add form state
  const [qaMethod, setQaMethod] = React.useState("")
  const [qaDataset, setQaDataset] = React.useState("")
  const [qaDomain, setQaDomain] = React.useState("General")
  const [qaSetting, setQaSetting] = React.useState("")
  const [qaYm, setQaYm] = React.useState(new Date().toISOString().slice(0, 7))
  const [qaMetricName, setQaMetricName] = React.useState("PSNR")
  const [qaMetricVal, setQaMetricVal] = React.useState("")
  const [qaMetricUnit, setQaMetricUnit] = React.useState("dB")
  const [qaMetricDir, setQaMetricDir] = React.useState<ResearchExperimentMetricDirection>("higher_better")
  const [qaTags, setQaTags] = React.useState("最新进展")
  const [qaQuote, setQaQuote] = React.useState("")
  const [qaCitation, setQaCitation] = React.useState("")

  // Compare form state
  const [myMethodName, setMyMethodName] = React.useState("Ours")
  const [compareDataset, setCompareDataset] = React.useState(() => mergedEntries[0]?.dataset ?? "")
  const [compareMetricName, setCompareMetricName] = React.useState(() => mergedEntries[0]?.metrics[0]?.metricName ?? "PSNR")
  const [compareMetricValue, setCompareMetricValue] = React.useState("30.0")
  const [compareDir, setCompareDir] = React.useState<ResearchExperimentMetricDirection>("higher_better")

  const effectiveLandscape = React.useMemo(
    () => (localAdded.length === 0 && landscape && landscape.totalEntries > 0 ? landscape : buildLocalLandscape(mergedEntries)),
    [landscape, localAdded.length, mergedEntries]
  )

  const datasets = React.useMemo(() => [...new Set(mergedEntries.map((e) => e.dataset).filter(Boolean))], [mergedEntries])
  const metricNames = React.useMemo(
    () => [...new Set(mergedEntries.flatMap((e) => e.metrics.map((m) => m.metricName)))],
    [mergedEntries]
  )
  const allTags = React.useMemo(() => [...new Set(mergedEntries.flatMap((e) => e.tags))], [mergedEntries])

  const filteredEntries = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const ym = ymFilter.trim()
    return mergedEntries.filter((e) => {
      if (datasetFilter !== "all" && e.dataset !== datasetFilter) return false
      if (metricFilter !== "all" && !e.metrics.some((m) => m.metricName === metricFilter)) return false
      if (tagFilter !== "all" && !e.tags.includes(tagFilter)) return false
      if (ym && !e.publishedYm.startsWith(ym)) return false
      if (!q) return true
      const hay = `${e.methodName} ${e.dataset} ${e.paperTitle} ${e.conclusionZh} ${e.tags.join(" ")}`.toLowerCase()
      return hay.includes(q)
    })
  }, [datasetFilter, mergedEntries, metricFilter, searchQuery, tagFilter, ymFilter])

  const handleOpenProvenance = (entry: ResearchExperimentEntry) => {
    onSelectProvenance?.({
      title: `${entry.methodName} · ${entry.dataset}`,
      entries: [toSentenceEntry(entry)],
    })
  }

  const handleAddTag = async (entry: ResearchExperimentEntry) => {
    const clean = (tagInputById[entry.entryId] ?? "").trim()
    if (!clean || entry.tags.includes(clean)) return
    setPanelError("")
    const prevTags = entry.tags
    const nextTags = [...entry.tags, clean]
    setTagOverrides((prev) => ({ ...prev, [entry.entryId]: nextTags }))
    setTagInputById((prev) => ({ ...prev, [entry.entryId]: "" }))
    if (onUpdateExperimentTags) {
      try {
        await onUpdateExperimentTags(entry.entryId, nextTags)
      } catch (err) {
        setTagOverrides((prev) => ({ ...prev, [entry.entryId]: prevTags }))
        setPanelError(err instanceof Error ? err.message : String(err))
      }
    }
  }

  const handleQuickCreate = async () => {
    setFormError("")
    setPanelError("")
    const val = Number(qaMetricVal)
    if (!qaMethod.trim() || !qaDataset.trim() || !qaQuote.trim() || !Number.isFinite(val)) {
      setFormError("请填写方法名、数据集、数值指标与原文依据句子。")
      return
    }
    const tags = qaTags.split(/[,，]/).map((t) => t.trim()).filter(Boolean)
    const input: ResearchExperimentCreateInput = {
      methodName: qaMethod.trim(),
      dataset: qaDataset.trim(),
      taskDomain: qaDomain.trim() || "General",
      setting: qaSetting.trim(),
      publishedYm: qaYm.trim() || new Date().toISOString().slice(0, 7),
      metrics: [{ metricName: qaMetricName.trim() || "Score", value: val, ...(qaMetricUnit.trim() ? { unit: qaMetricUnit.trim() } : {}), direction: qaMetricDir }],
      tags: tags.length > 0 ? tags : ["快录"],
      sentenceQuote: qaQuote.trim(),
      conclusionZh: `${qaMethod.trim()} 在 ${qaDataset.trim()} 上取得 ${qaMetricName.trim()}=${val}${qaMetricUnit.trim() ? ` ${qaMetricUnit.trim()}` : ""}。`,
      provenanceStatus: "unanchored",
      sourceCitation: qaCitation.trim() || "快速录入预印本/近期论文",
      unanchoredReason: "快速录入尚待关联完整解析 PDF",
    }
    try {
      if (onCreateExperiment) {
        const created = await onCreateExperiment(input)
        setLocalAdded((prev) => [created, ...prev])
      } else {
        setLocalAdded((prev) => [{
          entryId: `exp-local-${Date.now()}`,
          paperId: "",
          paperTitle: input.sourceCitation ?? "快速录入",
          parseId: "",
          sentenceId: "",
          sentenceQuote: input.sentenceQuote,
          page: null,
          documentChecksum: "",
          provenanceStatus: "unanchored",
          ...(input.sourceCitation ? { sourceCitation: input.sourceCitation } : {}),
          ...(input.unanchoredReason ? { unanchoredReason: input.unanchoredReason } : {}),
          publishedYm: input.publishedYm,
          updatedAt: Date.now(),
          taskDomain: input.taskDomain,
          methodName: input.methodName,
          dataset: input.dataset,
          setting: input.setting,
          metrics: input.metrics,
          tags: input.tags,
          conclusionZh: input.conclusionZh,
        }, ...prev])
      }
      setQuickAddOpen(false)
      setQaMethod("")
      setQaMetricVal("")
      setQaQuote("")
    } catch (err) {
      setFormError(err instanceof Error ? err.message : String(err))
    }
  }

  const handleRunCompare = async () => {
    setPanelError("")
    const val = Number(compareMetricValue)
    if (!myMethodName.trim() || !compareDataset.trim() || !compareMetricName.trim() || !Number.isFinite(val)) return
    const payload: ResearchExperimentCompareInput = {
      myMethodName: myMethodName.trim(),
      dataset: compareDataset.trim(),
      myMetrics: [{ metricName: compareMetricName.trim(), value: val, direction: compareDir }],
      limit: 12,
    }
    try {
      if (onCompareExperiments) {
        setCompareRows(await onCompareExperiments(payload))
      } else {
        setCompareRows(computeLocalCompareRows(mergedEntries, payload))
      }
      setCompareCopied(false)
    } catch (err) {
      setPanelError(err instanceof Error ? err.message : String(err))
    }
  }

  const copyCompareSummary = () => {
    if (compareRows.length === 0 || typeof navigator === "undefined" || !navigator.clipboard?.writeText) return
    const lines = compareRows.map((row) => {
      const d = row.deltas.map((x) => `${x.metricName} ${x.formattedDelta}${x.unit ? ` ${x.unit}` : ""} (${x.badge})`).join("，")
      return `- 对比 ${row.methodName}（${row.paperTitle || row.dataset}，${row.publishedYm}${row.page !== null ? ` P.${row.page}` : ""}）：${d}。依据：“${row.sentenceQuote}”`
    })
    const summary = `${myMethodName} 在 ${compareDataset} 上的基线对比摘要：\n${lines.join("\n")}`
    void navigator.clipboard.writeText(summary).then(() => setCompareCopied(true), () => setCompareCopied(false))
  }

  return (
    <div data-slot="experiment-library-panel" data-subview={subView} className="flex min-h-0 flex-1 flex-col">
      <div className="flex min-h-11 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 px-4 py-1.5">
        <div role="tablist" aria-label="实验库视图" data-slot="experiment-subview-tabs" className="inline-flex items-center rounded-lg bg-muted/65 p-0.5 ring-1 ring-border/60">
          {([
            { id: "landscape", label: "总览", icon: LayersIcon },
            { id: "metrics", label: "查指标", icon: BarChart3Icon },
            { id: "compare", label: "做对比", icon: GitCompareIcon },
          ] as const).map((tab) => {
            const Icon = tab.icon
            const active = subView === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-experiment-view={tab.id}
                onClick={() => setSubView(tab.id)}
                className={cn(
                  "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-xs transition-colors",
                  active ? "bg-card font-medium text-card-foreground shadow-2xs" : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon strokeWidth={1.5} className="size-3.5" aria-hidden />
                {tab.label}
              </button>
            )
          })}
        </div>
        <div className="flex items-center gap-2">
          {statusPill}
          <Button type="button" variant="outline" size="sm" data-slot="experiment-quick-add-toggle" onClick={() => setQuickAddOpen((v) => !v)}>
            {quickAddOpen ? <XIcon strokeWidth={1.5} className="size-3.5" aria-hidden /> : <PlusIcon strokeWidth={1.5} className="size-3.5" aria-hidden />}
            快速录入
          </Button>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-5">

      {panelError ? (
        <p role="alert" data-slot="experiment-error-alert" className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-foreground">
          {panelError}
        </p>
      ) : null}

      {quickAddOpen ? (
        <div data-slot="experiment-quick-add-drawer" className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 text-xs">
          <div className="flex items-center justify-between">
            <strong className="text-sm text-foreground">快速录入最新实验进展</strong>
            <span className="text-muted-foreground">保留句级依据、年月时效与结构化指标</span>
          </div>
          {formError ? <p role="alert" className="text-destructive">{formError}</p> : null}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-4">
            <input type="text" value={qaMethod} onChange={(e) => setQaMethod(e.target.value)} placeholder="方法名（必填）" aria-label="方法名" className="h-8 rounded-md border border-border bg-background px-2.5 outline-none" />
            <input type="text" value={qaDataset} onChange={(e) => setQaDataset(e.target.value)} placeholder="数据集（必填）" aria-label="数据集" className="h-8 rounded-md border border-border bg-background px-2.5 outline-none" />
            <input type="text" value={qaDomain} onChange={(e) => setQaDomain(e.target.value)} placeholder="研究领域" aria-label="研究领域" className="h-8 rounded-md border border-border bg-background px-2.5 outline-none" />
            <input type="text" value={qaYm} onChange={(e) => setQaYm(e.target.value)} placeholder="YYYY-MM" aria-label="发表年月" className="h-8 rounded-md border border-border bg-background px-2.5 outline-none" />
            <input type="text" value={qaMetricName} onChange={(e) => setQaMetricName(e.target.value)} placeholder="指标名" aria-label="指标名" className="h-8 rounded-md border border-border bg-background px-2.5 outline-none" />
            <input type="number" value={qaMetricVal} onChange={(e) => setQaMetricVal(e.target.value)} placeholder="指标数值" aria-label="指标数值" className="h-8 rounded-md border border-border bg-background px-2.5 outline-none" />
            <input type="text" value={qaMetricUnit} onChange={(e) => setQaMetricUnit(e.target.value)} placeholder="单位" aria-label="单位" className="h-8 rounded-md border border-border bg-background px-2.5 outline-none" />
            <select value={qaMetricDir} onChange={(e) => setQaMetricDir(e.target.value as ResearchExperimentMetricDirection)} aria-label="指标方向" className="h-8 rounded-md border border-border bg-background px-2 outline-none">
              <option value="higher_better">越高越好 ↑</option>
              <option value="lower_better">越低越好 ↓</option>
              <option value="neutral">中性 —</option>
            </select>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <input type="text" value={qaSetting} onChange={(e) => setQaSetting(e.target.value)} placeholder="实验设置（如 Mach 6）" aria-label="实验设置" className="h-8 rounded-md border border-border bg-background px-2.5 outline-none" />
            <input type="text" value={qaTags} onChange={(e) => setQaTags(e.target.value)} placeholder="标签（逗号分隔）" aria-label="标签" className="h-8 rounded-md border border-border bg-background px-2.5 outline-none" />
            <input type="text" value={qaCitation} onChange={(e) => setQaCitation(e.target.value)} placeholder="来源论文/预印本引文" aria-label="来源引文" className="h-8 rounded-md border border-border bg-background px-2.5 outline-none" />
          </div>
          <input type="text" value={qaQuote} onChange={(e) => setQaQuote(e.target.value)} placeholder="原文结果依据句子（必填，绝非纯摘录）" aria-label="原文结果依据句子" className="h-8 rounded-md border border-border bg-background px-2.5 outline-none" />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" size="xs" onClick={() => setQuickAddOpen(false)}>取消</Button>
            <Button type="button" variant="default" size="xs" data-slot="experiment-quick-add-submit" onClick={() => void handleQuickCreate()}>保存实验记录</Button>
          </div>
        </div>
      ) : null}

      {subView === "landscape" ? (
        <div data-slot="experiment-landscape-view" className="flex flex-col gap-6">
          {effectiveLandscape.domains.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border p-6 text-sm text-muted-foreground">暂无实验条目，可点击右上角「快速录入」或解析论文自动抽取。</p>
          ) : (
            effectiveLandscape.domains.map((dom) => (
              <section
                key={dom.taskDomain}
                className={cn("flex flex-col gap-3", dom.datasets.length === 1 && "max-w-2xl")}
              >
                <div className="flex items-center justify-between gap-2 px-0.5">
                  <h3 className="text-xs font-semibold tracking-wide text-muted-foreground">{dom.taskDomain}</h3>
                  <span className="text-xs text-muted-foreground tabular-nums">{dom.datasets.length} 个基准数据集</span>
                </div>
                <div
                  className={cn(
                    "grid grid-cols-1 gap-3",
                    dom.datasets.length > 1 && "@2xl/library:grid-cols-2"
                  )}
                >
                  {dom.datasets.map((ds) => (
                    <div key={ds.dataset} className="flex flex-col gap-3 rounded-xl border border-border/75 bg-card p-4 transition-colors hover:border-border">
                      <div className="flex items-center justify-between gap-2">
                        <strong className="truncate text-sm font-semibold text-foreground">{ds.dataset}</strong>
                        <span className="shrink-0 font-mono text-xs text-muted-foreground tabular-nums">{ds.latestYm || "近期"} · {ds.entryCount} 条</span>
                      </div>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {ds.topMetrics.map((tm) => (
                          <div key={tm.metricName} className="flex flex-col gap-1 rounded-lg bg-muted/45 px-3 py-2">
                            <span className="flex items-center gap-1 text-xs text-muted-foreground">
                              <span className="truncate">{tm.metricName}</span>
                              <span className={cn("font-mono", tm.direction === "lower_better" ? "text-info" : tm.direction === "higher_better" ? "text-success" : "text-muted-foreground")}>
                                {directionSymbol(tm.direction)}
                              </span>
                            </span>
                            <span className="flex items-baseline justify-between gap-2">
                              <span className="text-base font-semibold tracking-tight text-foreground tabular-nums">
                                {tm.bestValue}{tm.unit ? ` ${tm.unit}` : ""}
                              </span>
                              <span className="truncate text-xs text-muted-foreground">{tm.methodName}</span>
                            </span>
                          </div>
                        ))}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 border-t border-border/50 pt-2.5 text-xs">
                        {ds.representativeMethods.map((m) => (
                          <button key={m.entryId} type="button" onClick={() => handleOpenProvenance(m)} className="cursor-pointer rounded-md bg-muted/60 px-2 py-0.5 text-foreground/85 transition-colors hover:bg-accent hover:text-accent-foreground">
                            {m.methodName} <span className="text-muted-foreground tabular-nums">({m.publishedYm})</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ))
          )}
        </div>
      ) : null}

      {subView === "metrics" ? (
        <div data-slot="experiment-metrics-view" className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card p-3 text-xs">
            <select aria-label="按数据集筛选" value={datasetFilter} onChange={(e) => setDatasetFilter(e.target.value)} className="h-8 rounded-md border border-border bg-background px-2 outline-none">
              <option value="all">全部数据集</option>
              {datasets.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
            <select aria-label="按指标筛选" value={metricFilter} onChange={(e) => setMetricFilter(e.target.value)} className="h-8 rounded-md border border-border bg-background px-2 outline-none">
              <option value="all">全部指标</option>
              {metricNames.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
            <select aria-label="按实验标签筛选" value={tagFilter} onChange={(e) => setTagFilter(e.target.value)} className="h-8 rounded-md border border-border bg-background px-2 outline-none">
              <option value="all">全部标签</option>
              {allTags.map((t) => <option key={t} value={t}>#{t}</option>)}
            </select>
            <input type="text" value={ymFilter} onChange={(e) => setYmFilter(e.target.value)} placeholder="年月 YYYY-MM" aria-label="按年月筛选" className="h-8 w-28 rounded-md border border-border bg-background px-2 outline-none" />
            <label className="flex h-8 min-w-40 flex-1 items-center gap-1.5 rounded-md border border-border bg-background px-2">
              <SearchIcon className="size-3.5 text-muted-foreground" aria-hidden />
              <input type="search" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="搜方法、指标或结论…" className="min-w-0 flex-1 bg-transparent outline-none" />
            </label>
          </div>
          <div className="flex flex-col gap-3">
            {filteredEntries.map((entry) => (
              <article key={entry.entryId} data-slot="experiment-metric-row" className="flex flex-col gap-2.5 rounded-2xl border border-border bg-card p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex min-w-0 flex-wrap items-center gap-2">
                    <strong className="text-sm text-foreground">{entry.methodName}</strong>
                    <span className="rounded-md bg-secondary px-2 py-0.5 text-xs text-secondary-foreground">{entry.dataset}</span>
                    {entry.setting ? <span className="text-xs text-muted-foreground">{entry.setting}</span> : null}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-muted-foreground">{entry.publishedYm}</span>
                    <button
                      type="button"
                      data-slot="experiment-provenance-btn"
                      onClick={() => handleOpenProvenance(entry)}
                      className="cursor-pointer rounded-full border border-primary/40 bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-foreground hover:bg-primary/20"
                    >
                      {entry.page !== null ? `P.${entry.page} · 原句` : "原文 · 原句"}
                    </button>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {entry.metrics.map((m, idx) => (
                    <span key={`${m.metricName}-${idx}`} className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-medium">
                      <span>{m.metricName}</span>
                      <span className="font-mono">{m.value}{m.unit ? ` ${m.unit}` : ""}</span>
                      <span>{directionSymbol(m.direction)}</span>
                    </span>
                  ))}
                </div>
                <p className="text-xs/relaxed text-muted-foreground">{entry.conclusionZh}</p>
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  <TagIcon className="size-3 text-muted-foreground" aria-hidden />
                  {entry.tags.map((t) => <span key={t} className="rounded-full bg-muted px-2 py-0.5 text-muted-foreground">#{t}</span>)}
                  <input
                    type="text"
                    value={tagInputById[entry.entryId] ?? ""}
                    onChange={(e) => setTagInputById((prev) => ({ ...prev, [entry.entryId]: e.target.value }))}
                    onKeyDown={(e) => { if (e.key === "Enter") void handleAddTag(entry) }}
                    placeholder="+ 标签"
                    aria-label={`为 ${entry.methodName} 添加标签`}
                    className="h-6 w-20 rounded border border-border bg-background px-1.5 text-xs outline-none"
                  />
                </div>
              </article>
            ))}
          </div>
        </div>
      ) : null}

      {subView === "compare" ? (
        <div data-slot="experiment-compare-view" className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card p-3 text-xs">
            <input type="text" value={myMethodName} onChange={(e) => setMyMethodName(e.target.value)} placeholder="我的方法名" aria-label="我的方法名" className="h-8 w-28 rounded-md border border-border bg-background px-2 outline-none" />
            <input type="text" value={compareDataset} onChange={(e) => setCompareDataset(e.target.value)} placeholder="对比数据集" aria-label="对比数据集" className="h-8 w-32 rounded-md border border-border bg-background px-2 outline-none" />
            <input type="text" value={compareMetricName} onChange={(e) => setCompareMetricName(e.target.value)} placeholder="指标名" aria-label="对比指标名" className="h-8 w-28 rounded-md border border-border bg-background px-2 outline-none" />
            <input type="number" value={compareMetricValue} onChange={(e) => setCompareMetricValue(e.target.value)} placeholder="我的数值" aria-label="我的数值" className="h-8 w-24 rounded-md border border-border bg-background px-2 outline-none" />
            <select value={compareDir} onChange={(e) => setCompareDir(e.target.value as ResearchExperimentMetricDirection)} aria-label="对比指标方向" className="h-8 rounded-md border border-border bg-background px-2 outline-none">
              <option value="higher_better">越高越好 ↑</option>
              <option value="lower_better">越低越好 ↓</option>
            </select>
            <Button type="button" variant="default" size="xs" data-slot="experiment-compare-run" onClick={() => void handleRunCompare()}>
              对比基线
            </Button>
            {compareRows.length > 0 ? (
              <Button type="button" variant="outline" size="xs" data-slot="experiment-compare-copy" onClick={copyCompareSummary}>
                {compareCopied ? <CheckIcon aria-hidden /> : <CopyIcon aria-hidden />}
                {compareCopied ? "已复制对比摘要" : "复制对比摘要"}
              </Button>
            ) : null}
          </div>
          {compareRows.length > 0 ? (
            <div className="flex flex-col gap-2.5">
              {compareRows.map((row) => (
                <div key={row.entryId} data-slot="experiment-compare-row" className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card px-4 py-3 text-xs">
                  <div className="flex min-w-0 flex-wrap items-center gap-2">
                    <strong className="text-sm text-foreground">{row.methodName}</strong>
                    <span className="text-muted-foreground">{row.dataset} · {row.publishedYm}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {row.deltas.map((d) => (
                      <span
                        key={d.metricName}
                        className={cn(
                          "rounded-full px-2.5 py-0.5 font-mono font-medium",
                          d.outcome === "win" ? "bg-success/15 text-foreground" : d.outcome === "loss" ? "bg-warning/15 text-foreground" : "bg-muted text-muted-foreground"
                        )}
                      >
                        {d.metricName}: {d.myValue} vs {d.baselineValue} ({d.formattedDelta} {d.badge})
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
      </div>
    </div>
  )
}
