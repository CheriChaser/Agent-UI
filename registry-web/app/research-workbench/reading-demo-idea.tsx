"use client"

import * as React from "react"
import { ArrowUpRightIcon, ChevronDownIcon, PlusIcon, SparklesIcon } from "lucide-react"

import { Badge } from "@/registry/ui/badge"
import { Button } from "@/registry/ui/button"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/registry/ui/collapsible"
import { Input } from "@/registry/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/ui/popover"
import { FunnelChartCard } from "@/registry/blocks/dashboard/funnel-chart-card"
import {
  ComparisonMatrix,
  EvalSummaryStrip,
  EvidenceComparison,
  RiskDotStrip,
  RoundSeverityStrip,
  type ComparisonColumn,
  type ComparisonRow,
} from "@/registry/blocks/agent-ui/research-workbench/research-surface"
import type { DemoObjectId } from "./reading-demo-catalog"

const CANDIDATES = [
  {
    id: "c1",
    code: "C-01",
    label: "展向非均匀钝化",
    novelty: "机制级",
    risk: "低 · 可复现",
    verdict: "已孵化",
    summary: "将驻点峰值热流与肩部转捩解耦，无需气源增重。",
    hatchedId: "idea-refine-1" as DemoObjectId,
  },
  {
    id: "c2",
    code: "C-02",
    label: "前缘周期微槽阵列",
    novelty: "参数级",
    risk: "中 · 加工敏感",
    verdict: "候选中",
    summary: "通过周期展向条纹抑制第二模态，但高焓烧蚀鲁棒性未验。",
    hatchedId: undefined,
  },
  {
    id: "c3",
    code: "C-03",
    label: "局部壁温梯度调制",
    novelty: "方法级",
    risk: "中 · 控温代价",
    verdict: "候选中",
    summary: "利用壁面冷/热斑改变边界层稳定性，适合主动热控场景。",
    hatchedId: undefined,
  },
  {
    id: "c4",
    code: "C-05",
    label: "多段变曲率前缘优化",
    novelty: "工程级",
    risk: "低 · 易验证",
    verdict: "备选",
    summary: "纯几何多目标优化，创新跨度偏弱，可作基线补充。",
    hatchedId: undefined,
  },
] as const

const POOL_ARCHIVE = [
  {
    id: "C-12",
    title: "后缘吸气条推迟转捩",
    status: "已淘汰",
    note: "气源增重超出防热收益（工程红线）",
  },
  {
    id: "C-09",
    title: "提高来流总温抑制横流",
    status: "已淘汰",
    note: "物理上不可实现 · 教训：约束先行",
  },
  {
    id: "C-04",
    title: "纯数据驱动神经网络预测转捩",
    status: "已淘汰",
    note: "L0 门禁未过（缺少可证伪科学问题）",
  },
] as const

const EXPLORE_STAGES = [
  { label: "发散池", value: 18 },
  { label: "入围对比", value: 4 },
  { label: "已孵化", value: 1 },
] as const

const STAGE_DOT_VAR = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)"] as const

function StageDot({ index }: { index: number }) {
  return (
    <span
      aria-hidden
      className="size-2 shrink-0 rounded-xs"
      style={{ backgroundColor: STAGE_DOT_VAR[index] ?? "var(--chart-1)" }}
    />
  )
}

export function IdeaDemoContent({
  mode,
  tab,
  onOpenObject,
  onAsk,
}: {
  mode: "refine" | "explore" | "early"
  tab: "core" | "review"
  onOpenObject: (id: DemoObjectId, opts?: { newTab?: boolean }) => void
  onAsk: (refLabel: string, prompt?: string) => void
}) {
  const [roundId, setRoundId] = React.useState("r2")
  const [stageIndex, setStageIndex] = React.useState<number>(1)
  const [selectedCand, setSelectedCand] = React.useState<string>("c1")
  const [extraCols, setExtraCols] = React.useState<string[]>([])
  const [colPopOpen, setColPopOpen] = React.useState(false)
  const [colInput, setColInput] = React.useState("")
  const [detailOpen, setDetailOpen] = React.useState(false)

  const addCandCol = (name: string) => {
    const clean = name.trim()
    if (!clean || extraCols.includes(clean)) return
    setExtraCols((prev) => [...prev, clean])
    setColInput("")
    setColPopOpen(false)
    onAsk(`候选对比表 · 补「${clean}」列`, `请为选题母节点的候选构想补齐「${clean}」维度评估。`)
  }

  if (mode === "explore") {
    if (tab === "review") {
      return (
        <section className="flex flex-col text-xs">
          <div className="flex items-center justify-between gap-2 border-b pb-2">
            <span className="font-medium text-muted-foreground">已淘汰与死胡同档案</span>
            <span className="font-mono text-muted-foreground tabular-nums">14</span>
          </div>
          <div className="flex flex-col divide-y">
            {POOL_ARCHIVE.map((dead) => (
              <div
                key={dead.id}
                className="flex items-start justify-between gap-2 py-3 transition-colors hover:bg-muted/20"
              >
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <div className="flex items-center gap-1.5">
                    <span className="rounded-sm bg-muted px-1.5 py-0.5 font-mono text-muted-foreground">
                      {dead.id}
                    </span>
                    <span className="truncate font-medium text-foreground">{dead.title}</span>
                  </div>
                  <span className="text-muted-foreground">死因：{dead.note}</span>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={() => onAsk(`已淘汰 ${dead.id}`, `重新审视 ${dead.id}，考虑捞回入围对比表。`)}
                >
                  捞回对比
                </Button>
              </div>
            ))}
          </div>
        </section>
      )
    }

    const candCols: ComparisonColumn[] = [
      { key: "novelty", label: "新颖度" },
      { key: "risk", label: "可行风险" },
      { key: "verdict", label: "状态" },
      ...extraCols.map((c) => ({ key: c, label: c })),
    ]
    const candRows: ComparisonRow[] = CANDIDATES.map((c) => ({
      id: c.id,
      label: c.label,
      values: {
        novelty: { text: c.novelty, status: "reported", nowrap: true },
        risk: { text: c.risk, status: "reported", nowrap: true },
        verdict: {
          text: c.verdict,
          status: c.hatchedId ? "reported" : "pending",
          nowrap: true,
          node: <Badge variant={c.hatchedId ? "secondary" : "outline"}>{c.verdict}</Badge>,
        },
        ...Object.fromEntries(
          extraCols.map((k) => [k, { text: "待补齐", status: "pending" as const, nowrap: true }]),
        ),
      },
    }))
    const activeCand = CANDIDATES.find((c) => c.id === selectedCand) ?? CANDIDATES[0]

    return (
      <div className="flex min-w-0 flex-col gap-5">
        {/* 漏斗直接铺在右侧栏画布上，无多余套娃大边框 */}
        <FunnelChartCard
          shape="curved"
          compact
          bare
          persistActive
          title="选题转化漏斗"
          stages={[...EXPLORE_STAGES]}
          activeIndex={stageIndex}
          onActiveIndexChange={(idx) => {
            if (idx !== null) setStageIndex(idx)
          }}
          onSelectStage={setStageIndex}
        />

        {/* 下方直接呈现当前悬浮阶段对应的 Idea */}
        {stageIndex === 0 ? (
          <section className="flex min-w-0 flex-col text-xs">
            <div className="flex items-center justify-between gap-2 border-b pb-2">
              <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                <StageDot index={0} />
                <span>发散池构想</span>
                <span className="font-mono text-muted-foreground tabular-nums">18</span>
              </span>
              <span className="text-muted-foreground tabular-nums">1 已孵化 · 3 候选 · 14 归档</span>
            </div>
            <div className="flex flex-col divide-y">
              {CANDIDATES.slice(0, 2).map((cand) => (
                <div
                  key={cand.id}
                  className="flex items-start justify-between gap-2 py-3 transition-colors hover:bg-muted/20"
                >
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <div className="flex items-center gap-1.5">
                      <span className="rounded-sm bg-muted px-1.5 py-0.5 font-mono text-muted-foreground">
                        {cand.code}
                      </span>
                      <span className="truncate font-medium text-foreground">{cand.label}</span>
                      <Badge variant={cand.hatchedId ? "secondary" : "outline"}>{cand.verdict}</Badge>
                    </div>
                    <p className="text-muted-foreground">{cand.summary}</p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    onClick={() => {
                      setSelectedCand(cand.id)
                      setStageIndex(1)
                    }}
                  >
                    去对比 →
                  </Button>
                </div>
              ))}
              {POOL_ARCHIVE.map((dead) => (
                <div
                  key={dead.id}
                  className="flex items-start justify-between gap-2 py-3 transition-colors hover:bg-muted/20"
                >
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <div className="flex items-center gap-1.5">
                      <span className="rounded-sm bg-muted px-1.5 py-0.5 font-mono text-muted-foreground">
                        {dead.id}
                      </span>
                      <span className="truncate font-medium text-foreground">{dead.title}</span>
                      <Badge variant="outline">{dead.status}</Badge>
                    </div>
                    <p className="text-muted-foreground">{dead.note}</p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    onClick={() =>
                      onAsk(`发散池 ${dead.id}`, `重新评估 ${dead.id}「${dead.title}」，考虑捞回入围对比。`)
                    }
                  >
                    捞回对比
                  </Button>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between gap-2 border-t pt-2.5 text-muted-foreground">
              <span>其余 13 条初步灵感已去重归档</span>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => onAsk("发散池 · 补充构想", "基于当前空白格 E-1 / E-2 继续发散 3 个候选构想。")}
              >
                <SparklesIcon aria-hidden />
                继续发散
              </Button>
            </div>
          </section>
        ) : stageIndex === 2 ? (
          <section className="flex min-w-0 flex-col gap-3 text-xs">
            <div className="flex items-center justify-between gap-2 border-b pb-2">
              <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                <StageDot index={2} />
                <span>已孵化独立构想</span>
                <span className="font-mono text-muted-foreground tabular-nums">1</span>
              </span>
              <Badge variant="secondary">R2 已解封</Badge>
            </div>
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center gap-1.5">
                <span className="rounded-sm bg-muted px-1.5 py-0.5 font-mono text-muted-foreground">
                  C-01
                </span>
                <h4 className="text-sm font-semibold text-foreground">
                  展向非均匀钝化：把峰值热流与转捩起始解耦
                </h4>
              </div>
              <p className="leading-relaxed text-muted-foreground">
                采用展向周期非均匀钝化分布 R(z) = R̄ + A·cos(kz)，无需额外气源或防热增重，即可将驻点热流峰值与肩部转捩解耦调控。
              </p>
            </div>
            <div className="grid grid-cols-3 divide-x border-y">
              <div className="flex flex-col gap-0.5 py-2.5 pr-3">
                <span className="text-muted-foreground">创新等级</span>
                <span className="font-semibold text-foreground">机制级</span>
              </div>
              <div className="flex flex-col gap-0.5 px-3 py-2.5">
                <span className="text-muted-foreground">可行风险</span>
                <span className="font-semibold text-foreground">低 · 可复现</span>
              </div>
              <div className="flex flex-col gap-0.5 py-2.5 pl-3">
                <span className="text-muted-foreground">下游实验</span>
                <span className="font-semibold text-foreground tabular-nums">1 项进行中</span>
              </div>
            </div>
            <div className="flex items-center justify-end gap-1.5">
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => onOpenObject("exp-conf-1", { newTab: true })}
              >
                看关联实验
                <ArrowUpRightIcon aria-hidden />
              </Button>
              <Button
                type="button"
                size="xs"
                onClick={() => onOpenObject("idea-refine-1", { newTab: true })}
              >
                打开子构想
                <ArrowUpRightIcon aria-hidden />
              </Button>
            </div>
          </section>
        ) : (
          <ComparisonMatrix
            embedded
            title={
              <span className="inline-flex items-center gap-1.5">
                <StageDot index={1} />
                <span>入围对比构想</span>
              </span>
            }
            subtitle={`${CANDIDATES.length}`}
            columns={candCols}
            rows={candRows}
            selectedRowId={selectedCand}
            onSelectRow={setSelectedCand}
            headerAction={
              <Popover open={colPopOpen} onOpenChange={setColPopOpen}>
                <PopoverTrigger asChild>
                  <Button type="button" variant="outline" size="xs">
                    <PlusIcon aria-hidden />
                    加列
                  </Button>
                </PopoverTrigger>
                <PopoverContent align="end">
                  <div className="flex w-52 flex-col gap-2">
                    <div className="flex flex-wrap gap-1">
                      {["算力开销", "预期期刊档位", "可证伪清晰度"].map((p) => (
                        <Button
                          key={p}
                          type="button"
                          variant="secondary"
                          size="xs"
                          onClick={() => addCandCol(p)}
                        >
                          + {p}
                        </Button>
                      ))}
                    </div>
                    <div className="flex gap-1.5">
                      <Input
                        value={colInput}
                        placeholder="自定义列…"
                        onChange={(e) => setColInput(e.target.value)}
                      />
                      <Button type="button" size="xs" onClick={() => addCandCol(colInput)}>
                        添加
                      </Button>
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
            }
            footer={
              <div className="flex flex-col gap-1.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-1.5">
                    <span className="rounded-sm bg-card px-1.5 py-0.5 font-mono text-muted-foreground">
                      {activeCand.code}
                    </span>
                    <span className="truncate font-semibold text-foreground">{activeCand.label}</span>
                  </div>
                  {activeCand.hatchedId ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="xs"
                      onClick={() => onOpenObject(activeCand.hatchedId!, { newTab: true })}
                    >
                      打开子构想
                      <ArrowUpRightIcon aria-hidden />
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      size="xs"
                      onClick={() =>
                        onAsk(
                          `孵化候选 · ${activeCand.label}`,
                          `将候选构想「${activeCand.label}」孵化为独立打磨态构想节点。`,
                        )
                      }
                    >
                      孵化为独立构想 →
                    </Button>
                  )}
                </div>
                <p className="leading-relaxed text-muted-foreground">{activeCand.summary}</p>
              </div>
            }
          />
        )}
      </div>
    )
  }

  if (tab === "review") {
    if (mode === "early") {
      return (
        <div className="flex flex-col gap-3 rounded-lg border border-dashed p-4 text-xs">
          <p className="font-medium text-foreground">尚未发起独立评估与质疑</p>
          <p className="text-muted-foreground">补全核心假设与证伪红线后，可调用审查分身启动 R1 压力测试。</p>
          <div className="flex gap-2">
            <Button
              type="button"
              size="xs"
              onClick={() => onAsk("初创构想 · 发起 R1 审查", "请基于当前构想草稿启动 R1 独立审查与创新性对照。")}
            >
              发起 R1 审查
            </Button>
          </div>
        </div>
      )
    }

    return (
      <div className="flex min-w-0 flex-col gap-5">
        <EvalSummaryStrip
          cells={[
            { id: "nov", label: "新颖性", value: "高 · 机制级", note: "跳出轴对称均匀假定" },
            {
              id: "feas",
              label: "可行性",
              value: (
                <RiskDotStrip
                  items={[
                    { id: "gpu", label: "算力", level: "low" },
                    { id: "data", label: "数据", level: "low" },
                    { id: "eng", label: "工程", level: "medium" },
                    { id: "time", label: "周期", level: "low" },
                  ]}
                />
              ),
              note: "网格生成需微调",
            },
            { id: "val", label: "预期价值", value: "顶刊潜力", note: "JFM / AIAA J 口径" },
          ]}
        />

        <ComparisonMatrix
          embedded
          title="创新性对照"
          subtitle="2 组基线"
          columns={[
            { key: "var", label: "调控自由度" },
            { key: "decouple", label: "热流/转捩解耦" },
            { key: "weight", label: "额外增重" },
          ]}
          rows={[
            {
              id: "ours",
              label: "我方构想",
              values: {
                var: { text: "展向相位幅值", status: "reported" },
                decouple: { text: "部分解耦", status: "reported", nowrap: true },
                weight: { text: "无增重", status: "reported", nowrap: true },
              },
            },
            {
              id: "uniform",
              label: "均匀钝化",
              values: {
                var: { text: "单一半径 R", status: "reported" },
                decouple: { text: "强耦合", status: "reported", nowrap: true },
                weight: { text: "加厚防热", status: "reported", nowrap: true },
              },
            },
          ]}
        />

        <section className="flex flex-col">
          <div className="border-b pb-2 text-xs font-medium text-muted-foreground">多轮质疑与解封记录</div>
          <RoundSeverityStrip
            embedded
            value={roundId}
            onChange={setRoundId}
            rounds={[
              { id: "r2", label: "R2 复审", summary: "已解除 R1 阻断", counts: { major: 1, minor: 1 } },
              { id: "r1", label: "R1 初审", summary: "曾触发 CRITICAL 阻断", counts: { critical: 1, major: 1 } },
            ]}
            trailingAction={
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() => onAsk("构想 · 发起 R3 复审", "按 R2 意见修订适用范围后发起 R3 复审。")}
              >
                + R3
              </Button>
            }
          />
          <div className="border-t text-xs">
            {roundId === "r2" ? (
              <div className="flex flex-col divide-y">
                <div className="flex flex-col gap-1.5 py-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-foreground">Ma &gt; 6.5 高马赫数横流边界需收窄</span>
                    <Badge variant="secondary">MAJOR</Badge>
                  </div>
                  <p className="text-muted-foreground">建议将主宣称适用范围收窄至 Ma 5–6.5，并补充攻角消融。</p>
                  <div className="flex justify-end">
                    <Button
                      type="button"
                      variant="ghost"
                      size="xs"
                      onClick={() => onAsk("R2 质疑 · Ma 8 横流失效", "按建议将适用条件收窄至 Ma 5–6.5 并记录修订回应。")}
                    >
                      按建议修订 →
                    </Button>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 py-2.5">
                  <span className="text-foreground">「解耦」措辞建议改为「部分解耦」</span>
                  <Badge variant="outline">MINOR</Badge>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-1.5 py-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-foreground">等平均半径对照未纳入假设契约</span>
                  <Badge variant="destructive">CRITICAL · R2 已解</Badge>
                </div>
                <p className="text-muted-foreground">曾阻断定稿签字；补入 H₀ 对照与证伪红线后经 R2 复审解封。</p>
              </div>
            )}
          </div>
        </section>
      </div>
    )
  }

  return (
    <div className="flex min-w-0 flex-col gap-5 text-xs">
      <section className="flex flex-col divide-y border-b">
        <div className="flex flex-col gap-1.5 pb-3.5">
          <span className="font-medium text-muted-foreground">研究问题</span>
          <p className="text-muted-foreground">均匀钝化把峰值热流与转捩起始绑在同一半径上，防热设计只能整体加厚。</p>
          <p className="text-sm font-semibold leading-snug text-foreground">
            能否在不增加防热重量的前提下，将峰值热流与转捩起始位置分开调控？
          </p>
        </div>

        <div className="flex flex-col gap-2 py-3.5">
          <span className="font-medium text-muted-foreground">核心构想</span>
          <p className="text-sm leading-relaxed text-foreground">
            采用展向周期非均匀钝化分布 R(z) = R̄ + A·cos(kz)，由局部大曲率区分散驻点热流峰值，同时利用展向相位梯度抑制边界层第二模态增长。
          </p>
          <Collapsible open={detailOpen} onOpenChange={setDetailOpen}>
            <CollapsibleTrigger asChild>
              <Button type="button" variant="ghost" size="xs">
                {detailOpen ? "收起详细技术路线" : "展开详细技术路线"}
                <ChevronDownIcon aria-hidden />
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="mt-2 rounded-md bg-muted/40 p-2.5 text-muted-foreground">
              先通过等平均半径对照实验排除纯面积效应，再扫描幅值 A ∈ [0.2, 0.4] 与波数 k，最终在风洞 A2 校核实测热流分布。
            </CollapsibleContent>
          </Collapsible>
        </div>
      </section>

      <EvidenceComparison
        title="科学假设与证伪红线"
        sides={[
          {
            id: "h1",
            label: "主假设 H₁",
            claim: "展向非均匀钝化可在等平均半径下显著压低峰值热流并推迟转捩。",
            meta: "证伪红线：q̇_max 升高 > 5% 或 Δx_tr < 3%",
            emphasized: true,
          },
          {
            id: "h0",
            label: "竞争解释 H₀",
            claim: "热流变化仅由等效平均半径变化导致，与展向相位调制无关。",
            meta: "对照实验已验证排除",
          },
        ]}
      />

      <div className="flex items-center justify-between gap-2 rounded-lg bg-muted/35 px-3 py-2">
        <span className="truncate text-muted-foreground">
          {mode === "early" ? "尚未派生验证实验" : "已派生验证实验 · 等平均半径对照"}
        </span>
        {mode === "early" ? (
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={() => onAsk("初创构想 · 派生实验", "基于当前构想起草首个等平均半径对照实验方案。")}
          >
            派生实验 →
          </Button>
        ) : (
          <Button type="button" variant="outline" size="xs" onClick={() => onOpenObject("exp-conf-1")}>
            打开实验 ↗
          </Button>
        )}
      </div>
    </div>
  )
}
