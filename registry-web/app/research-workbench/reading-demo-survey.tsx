"use client"

import * as React from "react"
import { PlusIcon } from "lucide-react"

import { Badge } from "@/registry/ui/badge"
import { Button } from "@/registry/ui/button"
import { Input } from "@/registry/ui/input"
import { MarkdownView } from "@/registry/ui/markdown-view"
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/ui/popover"
import { Steps } from "@/registry/ui/steps"
import {
  ComparisonMatrix,
  EvidenceComparison,
  MeceMatrix,
  ProportionBar,
  type ComparisonColumn,
  type ComparisonRow,
} from "@/registry/blocks/agent-ui/research-workbench/research-surface"
import type { DemoObjectId } from "./reading-demo-catalog"

const SURVEY_REPORT_MD = `### 1 小半径区间：转捩起始稳定后移

**在 R < 10 mm 区间，增大钝化半径会稳定推迟转捩起始，但后移幅度随半径递减。** [[cite:chen2019]] 的风洞数据在 Ma 6 下给出 18–30% 的后移；[[cite:li2021]] 用大涡模拟复现了同一趋势，幅值为 12–22%。两者在「递减」上一致，分歧只在幅值。

### 2 大半径区间：趋势饱和与模态切换

**半径越过约 12 mm 后，继续增大不再带来可分辨的后移。** [[cite:novak2023]] 在 Ma 8 下观察到这一现象，归因于横流模态转为主导。[[cite:wang2024]] 仅据摘要报告了类似趋势，尚不能作定论。

### 3 代表性实测口径汇总

| 文献 | 手段 | Ma | R / mm | 主要观察 |
| --- | --- | --- | --- | --- |
| Chen 2019 | 风洞 | 6 | 5–10 | 后移 18–30%，幅值递减 |
| Li 2021 | LES | 6 | 5–10 | 复现趋势，幅值 12–22% |
| Novak 2023 | LES | 8 | 15–24 | R ≥ 15 mm 饱和，横流主导 |

### 4 峰值热流与转捩并非同一参数主导

**峰值热流由驻点区曲率决定，转捩起始由肩部逆压梯度决定。** [[cite:chen2019]] 这为展向非均匀钝化留出了理论与实验空间。`

const SURVEY_CITATIONS = {
  chen2019: {
    id: "chen2019",
    index: 1,
    state: "verified" as const,
    paperTitle: "Effect of nose bluntness on boundary-layer transition at Mach 6",
    authorsYear: "Chen et al., 2019 · JFM",
    shortName: "Chen 2019 · L86",
    page: 4,
    quote: "Transition onset moves downstream by 18–30% as the nose radius grows from 5 to 10 mm.",
  },
  li2021: {
    id: "li2021",
    index: 2,
    state: "verified" as const,
    paperTitle: "Large-eddy simulation of bluntness effects on transition at Mach 6",
    authorsYear: "Li et al., 2021 · AIAA J",
    shortName: "Li 2021 · L142",
    page: 6,
    quote: "The downstream shift is 12–22%, smaller than the wind-tunnel correlation.",
  },
  novak2023: {
    id: "novak2023",
    index: 3,
    state: "located" as const,
    paperTitle: "Crossflow takeover beyond critical nose bluntness at Mach 8",
    authorsYear: "Novak et al., 2023 · PoF",
    shortName: "Novak 2023 · L204",
    page: 9,
    quote: "Crossflow instability overtakes second-mode amplification beyond R ≈ 12 mm.",
  },
  wang2024: {
    id: "wang2024",
    index: 4,
    state: "abstract_only" as const,
    paperTitle: "High-enthalpy bluntness reversal (abstract only)",
    authorsYear: "Wang et al., 2024 · Preprint",
    shortName: "Wang 2024 · 仅摘要",
    quote: "仅解析摘要，需补全全文以核实具体阈值。",
  },
}

const SURVEY_REFS = [
  { id: "chen2019", label: "Chen et al. 2019 · JFM", depth: "fulltext", note: "Ma 6 风洞 · R = 5–10 mm 后移 18–30%" },
  { id: "li2021", label: "Li et al. 2021 · AIAA J", depth: "fulltext", note: "Ma 6 LES · 复现递减趋势，幅值 12–22%" },
  { id: "novak2023", label: "Novak et al. 2023 · PoF", depth: "fulltext", note: "Ma 8 · 12 mm 饱和后横流模态主导" },
  { id: "wang2024", label: "Wang et al. 2024 · Preprint", depth: "abstract", note: "仅摘要 · 高焓反转趋势待补全文" },
  { id: "park2020", label: "Park 2020 · JSR", depth: "pending", note: "待精读 · 轴对称标度律基线" },
] as const

function AddColumnPopover({
  presets,
  existingKeys,
  onAdd,
}: {
  presets: readonly string[]
  existingKeys: readonly string[]
  onAdd: (name: string) => void
}) {
  const [open, setOpen] = React.useState(false)
  const [custom, setCustom] = React.useState("")
  const submit = (name: string) => {
    const clean = name.trim()
    if (!clean) return
    onAdd(clean)
    setCustom("")
    setOpen(false)
  }
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button type="button" variant="outline" size="xs">
          <PlusIcon aria-hidden />
          加列
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end">
        <div className="flex w-52 flex-col gap-2">
          <p className="text-xs font-medium text-muted-foreground">补充对比维度（交由小准核查补齐）</p>
          <div className="flex flex-wrap gap-1">
            {presets.map((col) => (
              <Button
                key={col}
                type="button"
                variant="secondary"
                size="xs"
                disabled={existingKeys.includes(col)}
                onClick={() => submit(col)}
              >
                + {col}
              </Button>
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            <Input
              value={custom}
              placeholder="自定义维度…"
              onChange={(e) => setCustom(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault()
                  submit(custom)
                }
              }}
            />
            <Button type="button" size="xs" onClick={() => submit(custom)}>
              添加
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}

export function SurveyDemoContent({
  mode,
  tab,
  onTabChange,
  onOpenObject,
  onAsk,
}: {
  mode: "whale" | "fishing" | "working"
  tab: "overview" | "report" | "refs"
  onTabChange: (tab: "overview" | "report" | "refs") => void
  onOpenObject: (id: DemoObjectId, opts?: { newTab?: boolean }) => void
  onAsk: (refLabel: string, prompt?: string) => void
}) {
  const [extraCols, setExtraCols] = React.useState<string[]>([])
  const [flashGap, setFlashGap] = React.useState<string | null>(null)
  const [refFilter, setRefFilter] = React.useState<"all" | "fulltext" | "abstract" | "pending">("all")
  const [scrollCite, setScrollCite] = React.useState<{ occurrence: number; seq: number } | null>(null)

  const whaleCols: ComparisonColumn[] = [
    { key: "mechanism", label: "物理机理" },
    { key: "range", label: "适用范围" },
    { key: "cost", label: "工程代价" },
    ...extraCols.map((c) => ({ key: c, label: c })),
  ]
  const whaleRows: ComparisonRow[] = [
    {
      id: "geom",
      label: "几何修形",
      values: {
        mechanism: { text: "调驻点曲率与熵层", status: "reported" },
        range: { text: "R < 10 mm", status: "reported" },
        cost: { text: "热流升或增重", status: "reported" },
        ...Object.fromEntries(extraCols.map((c) => [c, { text: "待小准补齐", status: "pending" as const }])),
      },
    },
    {
      id: "blow",
      label: "吹 / 吸气",
      values: {
        mechanism: { text: "抑第二模态增长", status: "reported" },
        range: { text: "Ma 5–7", status: "reported" },
        cost: { text: "气源管路复杂", status: "reported" },
        ...Object.fromEntries(extraCols.map((c) => [c, { text: "待小准补齐", status: "pending" as const }])),
      },
    },
    {
      id: "plasma",
      label: "等离子体",
      values: {
        mechanism: { text: "局部焦耳加热", status: "reported" },
        range: { text: "低动压工况", status: "uncertain" },
        cost: { text: "电源功耗高", status: "reported" },
        ...Object.fromEntries(extraCols.map((c) => [c, { text: "待小准补齐", status: "pending" as const }])),
      },
    },
  ]

  const addCol = (name: string) => {
    if (extraCols.includes(name)) return
    setExtraCols((prev) => [...prev, name])
    onAsk(`流派对比 · 补「${name}」列`, `请检索核查文献，补齐流派对比表中的「${name}」列（原文未报告项注明「未报告」）。`)
  }

  if (tab === "report") {
    if (mode === "working") {
      return (
        <div className="flex flex-col gap-3 rounded-lg border border-dashed p-4 text-xs">
          <p className="font-medium text-foreground">尚未发布调研报告</p>
          <p className="text-muted-foreground">已精读 9 篇文献，完成出处审计后将生成可引用的正式综述。</p>
          <div className="flex gap-2">
            <Button
              type="button"
              size="xs"
              onClick={() => onAsk("调研 · 启动出处审计", "基于当前 9 篇精读文献启动出处审计并起草 v1 综述报告。")}
            >
              启动出处审计
            </Button>
            <Button type="button" variant="outline" size="xs" onClick={() => onTabChange("overview")}>
              看工作卡
            </Button>
          </div>
        </div>
      )
    }
    return (
      <MarkdownView
        source={SURVEY_REPORT_MD}
        citations={SURVEY_CITATIONS}
        scrollToOccurrence={scrollCite}
        onOpenCitation={() => onTabChange("refs")}
      />
    )
  }

  if (tab === "refs") {
    const filtered = SURVEY_REFS.filter((r) => refFilter === "all" || r.depth === refFilter)
    return (
      <div className="flex flex-col gap-3">
        <ProportionBar
          label="精读深度"
          segments={[
            { id: "ft", label: "全文", count: 31, tone: "primary" },
            { id: "ab", label: "仅摘要", count: 7, tone: "secondary" },
            { id: "pd", label: "待读", count: 4, tone: "muted" },
          ]}
        />
        <div className="flex flex-wrap gap-1 border-y py-1.5">
          {(
            [
              ["all", "全部 42"],
              ["fulltext", "全文 31"],
              ["abstract", "仅摘要 7"],
              ["pending", "待读 4"],
            ] as const
          ).map(([id, label]) => (
            <Button
              key={id}
              type="button"
              variant={refFilter === id ? "secondary" : "ghost"}
              size="xs"
              onClick={() => setRefFilter(id)}
            >
              {label}
            </Button>
          ))}
        </div>
        <div className="flex flex-col divide-y">
          {filtered.map((refItem, idx) => (
            <div
              key={refItem.id}
              className="flex items-start justify-between gap-2 py-2.5 text-xs transition-colors hover:bg-muted/20"
            >
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="font-medium text-foreground">{refItem.label}</span>
                <span className="text-muted-foreground">{refItem.note}</span>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <Badge variant={refItem.depth === "fulltext" ? "secondary" : "outline"}>
                  {refItem.depth === "fulltext" ? "全文" : refItem.depth === "abstract" ? "仅摘要" : "待读"}
                </Badge>
                {refItem.depth !== "pending" ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    onClick={() => {
                      setScrollCite((prev) => ({ occurrence: idx, seq: (prev?.seq ?? 0) + 1 }))
                      onTabChange("report")
                    }}
                  >
                    定位报告
                  </Button>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (mode === "working") {
    return (
      <div className="flex flex-col gap-4 text-xs">
        <div className="flex items-center justify-between gap-2 border-b pb-2">
          <span className="font-medium text-muted-foreground">精读进度与流派草稿</span>
          <Badge variant="outline">未审计</Badge>
        </div>
        <ProportionBar
          label="文献抓取与精读进度"
          segments={[
            { id: "done", label: "已精读", count: 9, tone: "primary" },
            { id: "abs", label: "仅摘要", count: 11, tone: "secondary" },
            { id: "todo", label: "待解析", count: 6, tone: "muted" },
          ]}
        />
        <div className="flex flex-col gap-1.5 border-y py-3">
          <span className="font-semibold text-foreground">暂定 4 个流派（几何 / 吹吸气 / 等离子体 / 粗糙度）</span>
          <p className="text-muted-foreground">等离子体与粗糙度尚缺核心数值文献，补齐后生成 MECE 分类图。</p>
        </div>
        <div className="flex justify-end">
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={() => onAsk("调研工作卡 · 待核查项", "请优先补全 Wang 2024 和等离子体路线的全文解析。")}
          >
            交由小准补全 →
          </Button>
        </div>
      </div>
    )
  }

  if (mode === "fishing") {
    return (
      <div className="flex flex-col gap-5">
        <section className="flex flex-col gap-1.5 border-b pb-3.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold text-foreground">直接回答 · 12 mm 饱和阈值原因</span>
            <Badge variant="secondary">高置信度</Badge>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">
            钝化半径超过 ~12 mm 后，熵层吞噬位置后移使第二模态放大受抑，但横流扰动同步接管主导转捩，导致继续增大半径不再有效。
          </p>
        </section>
        <EvidenceComparison
          title="条件分歧对照"
          sides={[
            {
              id: "side-a",
              label: "风洞派 · Chen 2019",
              claim: "Ma 6 下 R < 10 mm 推迟 18–30%，阈值偏清晰。",
              meta: "静风洞低噪声 · 31 组工况",
              emphasized: true,
            },
            {
              id: "side-b",
              label: "数值派 · Li 2021 / Novak 2023",
              claim: "幅值仅 12–22%，高马赫数下横流更早接管。",
              meta: "LES 入口扰动敏感",
            },
          ]}
        />
        <ComparisonMatrix
          embedded
          title="代表流派对照"
          subtitle="2 个流派"
          rows={whaleRows.slice(0, 2)}
          columns={whaleCols}
          headerAction={
            <AddColumnPopover
              presets={["雷诺数范围", "网格规模", "是否开源"]}
              existingKeys={whaleCols.map((c) => c.key)}
              onAdd={addCol}
            />
          }
        />
      </div>
    )
  }

  return (
    <>
      <section className="flex flex-col gap-2">
        <div className="flex items-center justify-between border-b pb-1.5 text-xs text-muted-foreground">
          <span className="font-medium">流派分类（MECE）</span>
          <span className="font-mono tabular-nums">42 篇</span>
        </div>
        <MeceMatrix
          rowAxisLabel="干预手段"
          colAxisLabel="研究尺度"
          rows={["几何修形", "吹 / 吸气", "等离子体", "表面粗糙度"]}
          cols={["理论", "数值", "风洞"]}
          cells={[
            { row: "几何修形", col: "理论", count: 4 },
            { row: "几何修形", col: "数值", count: 6 },
            { row: "几何修形", col: "风洞", count: 5 },
            { row: "吹 / 吸气", col: "理论", count: 1 },
            { row: "吹 / 吸气", col: "数值", count: 3 },
            { row: "吹 / 吸气", col: "风洞", count: 2 },
            { row: "等离子体", col: "理论", count: 0, emptyId: "gap-e1" },
            { row: "等离子体", col: "数值", count: 2 },
            { row: "等离子体", col: "风洞", count: 1 },
            { row: "表面粗糙度", col: "理论", count: 2 },
            { row: "表面粗糙度", col: "数值", count: 0, emptyId: "gap-e2" },
            { row: "表面粗糙度", col: "风洞", count: 3 },
          ]}
          onSelectEmpty={(cell) => {
            if (!cell.emptyId) return
            setFlashGap(cell.emptyId)
            setTimeout(() => setFlashGap(null), 1400)
          }}
        />
      </section>

      <section className="flex flex-col gap-2">
        <div className="border-b pb-1.5 text-xs font-medium text-muted-foreground">范式演进</div>
        <Steps
          orientation="vertical"
          type="dot"
          current={2}
          items={[
            {
              title: "钝化半径标度律",
              subTitle: "2016 · Mayer 2016",
              description: "建立定量关系，仅对轴对称成立。",
              status: "finish",
            },
            {
              title: "风洞证实 ~12 mm 饱和阈值",
              subTitle: "2019 · Chen 2019",
              description: "R < 10 mm 推迟 18–30%，之后失效。",
              status: "finish",
            },
            {
              title: "主导模态修正为横流",
              subTitle: "2023 · Novak 2023",
              description: "解释饱和机理，展向非均匀仍无模型。",
              status: "process",
            },
          ]}
        />
      </section>

      <ComparisonMatrix
        embedded
        title="流派对比"
        subtitle={`${whaleRows.length} 个流派`}
        columns={whaleCols}
        rows={whaleRows}
        headerAction={
          <AddColumnPopover
            presets={["热流代价", "横流敏感度", "代表文献"]}
            existingKeys={whaleCols.map((c) => c.key)}
            onAdd={addCol}
          />
        }
      />

      <section className="flex flex-col text-xs">
        <div className="flex items-center justify-between border-b pb-2">
          <span className="font-medium text-muted-foreground">空白格与候选子问题</span>
          <span className="font-mono text-muted-foreground tabular-nums">2 处空白</span>
        </div>
        <div className="flex flex-col divide-y">
          {[
            { id: "gap-e1", title: "空白格 E-1 · 等离子体 × 理论模型", desc: "缺少高马赫数等离子体对横流模态耦合的解析模型。" },
            { id: "gap-e2", title: "空白格 E-2 · 表面粗糙度 × 数值预测", desc: "展向非均匀几何微扰尚缺高保真 LES 基准。" },
          ].map((gap) => (
            <div
              key={gap.id}
              className={
                flashGap === gap.id
                  ? "flex flex-col gap-1.5 rounded-md bg-muted/45 px-2 py-3 transition-colors"
                  : "flex flex-col gap-1.5 py-3 transition-colors"
              }
            >
              <p className="font-semibold text-foreground">{gap.title}</p>
              <p className="text-muted-foreground">{gap.desc}</p>
              <div className="flex justify-end gap-1.5">
                <Button type="button" variant="ghost" size="xs" onClick={() => onOpenObject("survey-fish-1", { newTab: true })}>
                  开钓鱼 Survey →
                </Button>
                <Button type="button" variant="outline" size="xs" onClick={() => onOpenObject("idea-explore-1", { newTab: true })}>
                  开 Idea →
                </Button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
