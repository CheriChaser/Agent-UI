"use client"

import * as React from "react"

import { Badge } from "@/registry/ui/badge"
import { Button } from "@/registry/ui/button"
import { MarkdownView } from "@/registry/ui/markdown-view"
import { SegmentedControl, SegmentedControlItem } from "@/registry/ui/segmented-control"
import {
  ComparisonMatrix,
  ExperimentTerminalPanel,
  FindingGroupCard,
  ProtocolMetaBar,
  ResultCarousel,
  RewriteDiff,
  RunLedgerRow,
  type ExperimentLiveRunLog,
  type ResultCarouselItem,
} from "@/registry/blocks/agent-ui/research-workbench/research-surface"
import type { DemoObjectId } from "./reading-demo-catalog"

const EXP_PROTOCOL_MD = `### 1 实验目标与证伪红线

验证 **Ma 6** 条件下，展向非均匀钝化带来的峰值热流下降来自**相位调制机制**而非平均半径增大。本实验基于求解器与工况配置直接运行，无需独立数据集对象。

> **证伪红线**：在等平均半径（R̄ = 9 mm）下，若 90° 相位调制组相较均匀对照的峰值热流升高 > 5%，或转捩后移 < 3%，即判定假设 H₁ 不成立。

### 2 工况矩阵与控制变量

固定来流 Ma = 6.0、迎角 α = 0°、18.4M 结构化网格，每组运行 5 个随机扰动种子，采用配对 *t* 检验（95% CI）。

| 分组 | 几何型式 | 幅值 A | 调优口径 |
| --- | --- | --- | --- |
| 均匀对照 | 轴对称 R̄ = 9 mm | 0.0 | 公平调优已核实 |
| 主实验组 | 展向余弦相位调制 | 0.2 / 0.3 / 0.4 | 同网格量与 CFL |
| 参考标度 | Park 2020 经验律 | — | 论文报告参考值 |

### 3 数据产物与复现约束

每次运行经 \`werden_experiment_launch_run\` 受管启动，原始流场与终端输出自动落盘至 \`runs/RUN-xx/\`；聚合表与论文图分别沉淀为独立的**表格数据**（Tab.1）与**科研图表**（Fig.3）对象。`

const EXP_REPRO_PROTOCOL_MD = `### 1 复现目标与原文口径

对齐 **Chen et al., JFM 2019**（Table 2，高超声速钝锥转捩饱和阈值 ~12 mm），复核 *R* = 5 / 8 / 10 mm 三个代表性工况的转捩位置与热流降幅。

### 2 已知环境偏离登记

| 偏离维度 | 实际差异 | 预期影响 |
| --- | --- | --- |
| 来流条件 | 原文未报告入流湍流度 | 高 |
| 软件版本 | 求解器 v2.4 替代原文 v2.2 | 中 |
| 实验台架 | 风洞 A2 替代原文 B1 洞 | 低 |`

const LIVE_RUNS: readonly ExperimentLiveRunLog[] = [
  {
    runId: "run-12",
    label: "RUN-12 · Ma 6.5",
    logPath: "objects/exp_9c04/runs/RUN-12/stdout.log",
    meta: "PID 18422 · A100×2",
    status: "running",
    abortable: true,
    lines: [
      "[06:11:02] launch_run bound: object=exp_9c04 run=RUN-12 seed=42",
      "[06:11:18] mesh loaded: 18.4M cells · Ma=6.5 · R_avg=9.0mm · A=0.3",
      "[06:12:04] iter 0200 | res_L2=4.82e-3 | q_max=3.71 MW/m²",
      "[06:13:11] iter 0300 | res_L2=8.19e-4 | q_max=3.58 MW/m²",
      "[06:14:25] iter 0400 | res_L2=1.42e-4 | q_max=3.52 MW/m² (converging)",
      "[06:15:01] checkpoint saved -> runs/RUN-12/ckpt_400.bin",
    ],
  },
  {
    runId: "run-13",
    label: "RUN-13 · α=4° 扫参",
    logPath: "objects/exp_9c04/runs/RUN-13/stdout.log",
    meta: "PID 19105 · A100×1",
    status: "running",
    abortable: true,
    lines: [
      "[06:13:40] launch_run bound: object=exp_9c04 run=RUN-13 seed=108",
      "[06:14:02] solver init: Ma=6.0 · alpha=4.0 deg · A=0.4",
      "[06:14:49] iter 0100 | res_L2=2.14e-2 | q_max=4.06 MW/m²",
      "[06:15:19] iter 0160 | crossflow growth rate elevated at z=0.32L",
    ],
  },
]

const RUN_LIST = [
  {
    id: "run-12",
    role: "run",
    title: "RUN-12 · 外推验证 · Ma 6.5",
    subtitle: "A=0.3 · 3 种子 · 受管进程",
    statusLabel: "运行中",
    statusTone: "live" as const,
    metric: "q̇_max 3.52",
    details: [
      { label: "日志路径", value: "runs/RUN-12/stdout.log" },
      { label: "环境", value: "A100 × 2 · commit 3f2c1d9" },
    ],
  },
  {
    id: "run-01",
    role: "done",
    title: "RUN-01 · 主工况 · R=9 A=0.4",
    subtitle: "5 种子 · sha 3b1f…9c",
    statusLabel: "完成",
    statusTone: "default" as const,
    metric: "−15.2%",
    details: [
      { label: "参数", value: "R=9 mm · A=0.4 · Ma=6.0" },
      { label: "原始产物", value: "run01_flux.parquet · sha 3b1f…9c" },
    ],
  },
  {
    id: "run-02",
    role: "done",
    title: "RUN-02 · 对照 · 均匀 R̄=9",
    subtitle: "等平均半径 · sha 71aa…e0",
    statusLabel: "完成",
    statusTone: "default" as const,
    metric: "−3.5%",
    details: [
      { label: "参数", value: "R̄=9 mm · A=0 · Ma=6.0" },
      { label: "原始产物", value: "run02_base.parquet · sha 71aa…e0" },
    ],
  },
  {
    id: "run-06",
    role: "done",
    title: "RUN-06 · 风洞 A2 · 批次 0712",
    subtitle: "外部导入 · 已签字",
    statusLabel: "完成",
    statusTone: "default" as const,
    metric: "−13.8%",
    details: [{ label: "凭证", value: "扫描件 notebook-p3.jpg · 林川 12-09" }],
  },
  {
    id: "run-07",
    role: "fail",
    title: "RUN-07 · 强扰动 · A=0.8 α=4°",
    subtitle: "iter 184 残差发散（NaN）",
    statusLabel: "失败",
    statusTone: "bad" as const,
    metric: "exit 137",
    details: [
      { label: "退出码", value: "exit 137 · CFL 越界" },
      { label: "日志", value: "runs/RUN-07/stdout.log" },
    ],
  },
  {
    id: "run-04",
    role: "inv",
    title: "RUN-04 · 主工况 · R=6 A=0.2",
    subtitle: "入流参数误填，已重跑为 RUN-05",
    statusLabel: "已作废",
    statusTone: "warn" as const,
    metric: "—",
    details: [{ label: "作废原因", value: "入流温度参数误填，不参与统计" }],
  },
] as const

export function MiniHeatChart({ compact = false }: { compact?: boolean } = {}) {
  return (
    <svg viewBox="0 0 340 108" role="img" aria-label="等平均半径与相位调制峰值热流对比图" className="h-auto w-full">
      <line x1="34" y1="86" x2="322" y2="86" className="stroke-border" strokeWidth="1" />
      <line x1="34" y1="14" x2="34" y2="86" className="stroke-border" strokeWidth="1" />
      <line x1="34" y1="50" x2="322" y2="50" className="stroke-border" strokeDasharray="3 3" strokeWidth="0.8" />
      <path d="M52 26 L138 28 L224 29 L306 27" fill="none" className="stroke-muted-foreground" strokeWidth="1.5" strokeDasharray="4 3" />
      <path d="M52 26 L138 52 L224 74 L306 62" fill="none" className="stroke-primary" strokeWidth="2.2" />
      <circle cx="52" cy="26" r="3" className="fill-primary" />
      <circle cx="138" cy="52" r="3" className="fill-primary" />
      <circle cx="224" cy="74" r="4" className="fill-primary" />
      <circle cx="306" cy="62" r="3" className="fill-primary" />
      {!compact ? (
        <>
          <text x="224" y="64" textAnchor="middle" className="fill-foreground text-3xs font-semibold">−15.2% (90°)</text>
          <text x="52" y="100" textAnchor="middle" className="fill-muted-foreground text-3xs">0°</text>
          <text x="138" y="100" textAnchor="middle" className="fill-muted-foreground text-3xs">45°</text>
          <text x="224" y="100" textAnchor="middle" className="fill-muted-foreground text-3xs">90°</text>
          <text x="306" y="100" textAnchor="middle" className="fill-muted-foreground text-3xs">135°</text>
        </>
      ) : null}
    </svg>
  )
}

export function MiniAblationChart({ compact = false }: { compact?: boolean } = {}) {
  return (
    <svg viewBox="0 0 340 108" role="img" aria-label="攻角与相位消融边界趋势图" className="h-auto w-full">
      <line x1="34" y1="86" x2="322" y2="86" className="stroke-border" strokeWidth="1" />
      <line x1="34" y1="14" x2="34" y2="86" className="stroke-border" strokeWidth="1" />
      <path d="M48 72 L130 66 L210 52 L296 28" fill="none" className="stroke-destructive" strokeWidth="2" />
      <circle cx="48" cy="72" r="3" className="fill-destructive" />
      <circle cx="130" cy="66" r="3" className="fill-destructive" />
      <circle cx="210" cy="52" r="3" className="fill-destructive" />
      <circle cx="296" cy="28" r="3" className="fill-destructive" />
      {!compact ? (
        <>
          <text x="48" y="100" textAnchor="middle" className="fill-muted-foreground text-3xs">α=0°</text>
          <text x="130" y="100" textAnchor="middle" className="fill-muted-foreground text-3xs">2°</text>
          <text x="210" y="100" textAnchor="middle" className="fill-muted-foreground text-3xs">4°</text>
          <text x="296" y="100" textAnchor="middle" className="fill-muted-foreground text-3xs">6°</text>
        </>
      ) : null}
    </svg>
  )
}

export function ExperimentDemoContent({
  mode,
  tab,
  onTabChange,
  onOpenObject,
  onAsk,
}: {
  mode: "confirmatory" | "running" | "reproduction" | "planning"
  tab: "results" | "plan" | "runs"
  onTabChange: (tab: "results" | "plan" | "runs") => void
  onOpenObject: (id: DemoObjectId, opts?: { newTab?: boolean }) => void
  onAsk: (refLabel: string, prompt?: string) => void
}) {
  const [reordering, setReordering] = React.useState(false)
  const [findingOrder, setFindingOrder] = React.useState(["fg-1", "fg-2", "fg-3"])
  const [runView, setRunView] = React.useState<"list" | "matrix">("list")
  const [runFilter, setRunFilter] = React.useState<"all" | "run" | "done" | "fail" | "inv">("all")
  const [highlightedRun, setHighlightedRun] = React.useState<string | null>(null)
  const [returnFromRun, setReturnFromRun] = React.useState(false)

  const jumpToRun = (runId: string) => {
    setRunView("list")
    setRunFilter("all")
    setHighlightedRun(runId)
    setReturnFromRun(true)
    onTabChange("runs")
  }

  const moveFinding = (id: string, delta: -1 | 1) => {
    setFindingOrder((prev) => {
      const i = prev.indexOf(id)
      const j = i + delta
      if (i < 0 || j < 0 || j >= prev.length) return prev
      const copy = [...prev]
      const [item] = copy.splice(i, 1)
      if (item !== undefined) copy.splice(j, 0, item)
      return copy
    })
  }

  const carouselItems: readonly ResultCarouselItem[] = [
    {
      id: "res-fig-3",
      kind: "figure",
      title: "Fig.3 · 相位调制对峰值热流的影响",
      shortTitle: "Fig.3 主热流",
      objectId: "fig-live-1",
      caption: "取自相连图表对象 fig_11d7 · v2，90° 相位幅值处峰值热流达最低值。",
      preview: <MiniHeatChart />,
      thumbnail: <MiniHeatChart compact />,
    },
    {
      id: "res-tbl-1",
      kind: "table",
      title: "Tab.1 · 主工况峰值热流与转捩对比表",
      shortTitle: "Tab.1 主工况表",
      objectId: "tbl-main-1",
      caption: "取自相连表格对象 tbl_01a8 · v2，与实验本体分离，可直接被手稿引用。",
      preview: (
        <ComparisonMatrix
          embedded
          columns={[
            { key: "seeds", label: "种子" },
            { key: "qmax", label: "q̇_max 变化" },
            { key: "xtr", label: "Δx_tr" },
          ]}
          rows={[
            {
              id: "r1",
              label: "均匀对照 R̄=9",
              values: {
                seeds: { text: "5", status: "reported" },
                qmax: { text: "−3.5 ± 0.6%", status: "reported" },
                xtr: { text: "+4.1%", status: "reported" },
              },
            },
            {
              id: "r2",
              label: "展向渐变 A=0.4",
              values: {
                seeds: { text: "5", status: "reported" },
                qmax: { text: "−15.2 ± 0.8%", status: "reported" },
                xtr: { text: "+18.4%", status: "reported" },
              },
            },
          ]}
        />
      ),
      thumbnail: (
        <svg viewBox="0 0 80 30" aria-hidden className="h-full w-full">
          <rect x="6" y="4" width="68" height="6" rx="1" className="fill-muted" />
          <line x1="6" y1="15" x2="74" y2="15" className="stroke-border" strokeWidth="1" />
          <line x1="6" y1="22" x2="74" y2="22" className="stroke-border" strokeWidth="1" />
          <line x1="34" y1="4" x2="34" y2="27" className="stroke-border" strokeWidth="1" />
          <line x1="56" y1="4" x2="56" y2="27" className="stroke-border" strokeWidth="1" />
        </svg>
      ),
    },
    {
      id: "res-fig-4",
      kind: "figure",
      title: "Fig.4 · 攻角与相位消融边界图",
      shortTitle: "Fig.4 消融边界",
      objectId: "fig-skel-1",
      stale: true,
      caption: "RUN-11 已更新，建议重绘同步。",
      preview: <MiniAblationChart />,
      thumbnail: <MiniAblationChart compact />,
    },
  ]

  if (tab === "plan") {
    return (
      <>
        <ProtocolMetaBar
          locked={mode !== "planning"}
          lockedLabel="已锁板 · 12-05"
          unlockedLabel="未锁板"
          sourceLink={
            <Button type="button" variant="ghost" size="xs" onClick={() => onOpenObject("idea-refine-1")}>
              构想 H₁ ↗
            </Button>
          }
          action={
            mode === "planning" ? (
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => onAsk("实验方案 · 攻角敏感性", "核对当前方案变量与证伪红线后执行事前锁板。")}
              >
                提交锁板
              </Button>
            ) : (
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => onAsk("已锁板方案 · 等平均半径对照", "登记一条锁板后方案修订（amendmentReason）：")}
              >
                登记修订
              </Button>
            )
          }
        />
        <MarkdownView source={mode === "reproduction" ? EXP_REPRO_PROTOCOL_MD : EXP_PROTOCOL_MD} />
      </>
    )
  }

  if (tab === "runs") {
    if (mode === "planning") {
      return (
        <div className="flex flex-col gap-3 rounded-lg border border-dashed p-4 text-xs">
          <p className="font-medium text-foreground">暂无运行记录</p>
          <p className="text-muted-foreground">通过实验分身启动受管运行后，这里将实时呈现绑定本实验的终端输出与参数台账。</p>
          <div className="flex gap-2">
            <Button
              type="button"
              size="xs"
              onClick={() => onAsk("实验 · 启动运行", "调用 werden_experiment_launch_run 按当前方案启动首个基线运行。")}
            >
              发起运行
            </Button>
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => onAsk("实验 · 挂载外部日志", "把外部终端正在写入的日志文件挂载到本实验作为 RUN-01。")}
            >
              挂载外部日志
            </Button>
          </div>
        </div>
      )
    }

    if (mode === "reproduction") {
      return (
        <section className="flex flex-col">
          <div className="flex items-center justify-between gap-2 border-b pb-2 text-xs">
            <span className="font-medium text-muted-foreground">
              复现运行记录 <span className="ml-1 font-mono tabular-nums">3</span>
            </span>
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => onAsk("复现实验 · 补充运行", "补充一次 R=10 湍流度敏感性复现运行。")}
            >
              发起运行
            </Button>
          </div>
          <div className="flex flex-col divide-y">
            <RunLedgerRow
              embedded
              id="rep-01"
              title="REP-01 · 工况 R=5（Chen 2019）"
              subtitle="3 种子 · sha 18d2…4f"
              statusLabel="完成"
              metric="x_tr 0.42 L"
              details={[{ label: "与原文对照", value: "完全一致（偏差 0.00 L）" }]}
            />
            <RunLedgerRow
              embedded
              id="rep-02"
              title="REP-02 · 工况 R=8（Chen 2019）"
              subtitle="3 种子 · sha 42ab…08"
              statusLabel="完成"
              metric="x_tr 0.49 L"
              details={[{ label: "与原文对照", value: "噪声带内（原文 0.51 L）" }]}
            />
            <RunLedgerRow
              embedded
              id="rep-03"
              title="REP-03 · 工况 R=10（Chen 2019）"
              subtitle="3 种子 · sha 9c0e…71"
              statusLabel="偏差 12 pp"
              statusTone="bad"
              metric="q̇_max −11%"
              details={[{ label: "与原文对照", value: "原文报告 −23%；疑似入流湍流度差异" }]}
            />
          </div>
        </section>
      )
    }

    const visibleRuns = RUN_LIST.filter((r) => {
      if (mode === "running") return r.role === "run"
      return runFilter === "all" || r.role === runFilter
    })

    return (
      <>
        {returnFromRun ? (
          <div className="flex items-center justify-between rounded-md bg-muted/50 px-2.5 py-1.5 text-xs">
            <span className="text-muted-foreground">已从「发现 01」证据链定位到对应运行</span>
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={() => {
                setReturnFromRun(false)
                setHighlightedRun(null)
                onTabChange("results")
              }}
            >
              ← 返回原发现
            </Button>
          </div>
        ) : null}

        <ExperimentTerminalPanel
          runs={mode === "running" ? LIVE_RUNS : LIVE_RUNS.slice(0, 1)}
          onAbortRun={(run) => onAsk(`运行中 ${run.label}`, `请安全中止受管进程 ${run.runId} 并保留已落盘日志。`)}
          onDiagnoseRun={(run) => onAsk(`${run.runId} 终端输出`, `帮我诊断 ${run.runId} 当前收敛趋势是否正常。`)}
        />

        <section className="flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-2">
            <div className="w-36">
              <SegmentedControl
                selectedKeys={[runView]}
                onSelectionChange={(keys) => {
                  const next = Array.from(keys)[0]
                  if (next === "list" || next === "matrix") setRunView(next)
                }}
              >
                <SegmentedControlItem id="list">列表</SegmentedControlItem>
                <SegmentedControlItem id="matrix">参数对比</SegmentedControlItem>
              </SegmentedControl>
            </div>
            <div className="flex gap-1">
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() => onAsk("实验 · 发起新运行", "调用 werden_experiment_launch_run 启动一次新运行。")}
              >
                发起运行
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => onAsk("实验 · 挂载外部日志", "将外部终端日志或线下 CSV 登记为本实验的一次运行。")}
              >
                挂载日志
              </Button>
            </div>
          </div>

          {runView === "list" && mode === "confirmatory" ? (
            <div className="flex flex-wrap gap-1 border-b py-1.5">
              {(
                [
                  ["all", "全部 12"],
                  ["run", "运行中 1"],
                  ["done", "完成 9"],
                  ["fail", "失败 1"],
                  ["inv", "作废 1"],
                ] as const
              ).map(([id, label]) => (
                <Button
                  key={id}
                  type="button"
                  variant={runFilter === id ? "secondary" : "ghost"}
                  size="xs"
                  onClick={() => setRunFilter(id)}
                >
                  {label}
                </Button>
              ))}
            </div>
          ) : null}

          {runView === "matrix" ? (
            <ComparisonMatrix
              embedded
              columns={[
                { key: "amp", label: "幅值 A" },
                { key: "ma", label: "Ma" },
                { key: "alpha", label: "α" },
                { key: "qmax", label: "q̇_max" },
                { key: "status", label: "状态" },
              ]}
              rows={[
                {
                  id: "run-01",
                  label: "RUN-01 ★",
                  values: {
                    amp: { text: "0.4", status: "reported" },
                    ma: { text: "6.0", status: "reported" },
                    alpha: { text: "0°", status: "reported" },
                    qmax: { text: "−15.2%", status: "reported" },
                    status: { text: "完成", status: "reported" },
                  },
                },
                {
                  id: "run-12",
                  label: "RUN-12",
                  values: {
                    amp: { text: "0.3", status: "reported" },
                    ma: { text: "6.5", status: "reported" },
                    alpha: { text: "0°", status: "reported" },
                    qmax: { text: "3.52*", status: "pending" },
                    status: { text: "运行中", status: "pending" },
                  },
                },
                {
                  id: "run-07",
                  label: "RUN-07",
                  values: {
                    amp: { text: "0.8", status: "reported" },
                    ma: { text: "6.0", status: "reported" },
                    alpha: { text: "4°", status: "reported" },
                    qmax: { text: "NaN", status: "uncertain" },
                    status: { text: "失败", status: "uncertain" },
                  },
                },
              ]}
            />
          ) : (
            <div className="flex flex-col divide-y">
              {visibleRuns.map((run) => (
                <RunLedgerRow
                  key={run.id}
                  embedded
                  id={run.id}
                  title={run.title}
                  subtitle={run.subtitle}
                  statusLabel={run.statusLabel}
                  statusTone={run.statusTone}
                  metric={run.metric}
                  highlighted={highlightedRun === run.id}
                  defaultOpen={highlightedRun === run.id}
                  details={run.details}
                  actions={
                    run.role === "done" || run.role === "fail" ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="xs"
                        onClick={() => onAsk(`基于 ${run.id.toUpperCase()} 重跑`, `基于 ${run.id.toUpperCase()} 参数微调后发起一次新运行：`)}
                      >
                        基于此重跑 →
                      </Button>
                    ) : undefined
                  }
                />
              ))}
            </div>
          )}
        </section>
      </>
    )
  }

  if (mode === "planning") {
    return (
      <div className="flex flex-col gap-3 rounded-lg border border-dashed p-4 text-xs">
        <p className="font-medium text-foreground">尚无实测结果</p>
        <p className="text-muted-foreground">当前只有实验方案，尚未产生运行与关联结果图/表。</p>
        <div className="flex gap-2">
          <Button
            type="button"
            size="xs"
            onClick={() => onAsk("实验 · 攻角敏感性方案", "按当前方案启动首个基线运行（RUN-01）。")}
          >
            发起首次运行
          </Button>
          <Button type="button" variant="outline" size="xs" onClick={() => onTabChange("plan")}>
            查看方案
          </Button>
        </div>
      </div>
    )
  }

  if (mode === "running") {
    return (
      <div className="flex flex-col gap-3 rounded-lg border border-dashed p-4 text-xs">
        <p className="font-medium text-foreground">实验正在运行，尚未汇总结果</p>
        <p className="text-muted-foreground">已有 2 个绑定本实验的求解任务正在输出终端日志，完成后将自动生成结果表与图表。</p>
        <div className="flex gap-2">
          <Button type="button" size="xs" onClick={() => onTabChange("runs")}>
            查看实时终端
          </Button>
          <Button type="button" variant="outline" size="xs" onClick={() => onTabChange("plan")}>
            核对方案
          </Button>
        </div>
      </div>
    )
  }

  if (mode === "reproduction") {
    return (
      <div className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-col gap-1 rounded-lg bg-destructive/10 px-3 py-2.5 text-xs">
          <span className="font-semibold text-destructive">暂不能作为公平基线</span>
          <p className="text-muted-foreground">工况 1–2 一致；R=10 差 12 pp，疑似原文高估或入流湍流度缺失。</p>
        </div>
        <ComparisonMatrix
          embedded
          title="原文 vs 实测对照"
          subtitle="Chen 2019 · @ 9d41c02"
          columns={[
            { key: "orig", label: "原文" },
            { key: "repro", label: "实测" },
            { key: "diag", label: "归因" },
          ]}
          rows={[
            {
              id: "m1",
              label: "x_tr / R=5",
              values: {
                orig: { text: "0.42 L", status: "reported" },
                repro: { text: "0.42 L", status: "reported" },
                diag: { text: "一致", status: "reported" },
              },
            },
            {
              id: "m2",
              label: "x_tr / R=8",
              values: {
                orig: { text: "0.51 L", status: "reported" },
                repro: { text: "0.49 L", status: "reported" },
                diag: { text: "噪声带内", status: "reported" },
              },
            },
            {
              id: "m3",
              label: "q̇_max / R=10",
              values: {
                orig: { text: "−23%", status: "reported" },
                repro: { text: "−11%", status: "uncertain" },
                diag: { text: "原文高估", status: "uncertain" },
              },
            },
          ]}
        />
      </div>
    )
  }

  return (
    <>
      <ResultCarousel
        items={carouselItems}
        onOpenObject={(item) => {
          if (item.objectId) {
            onOpenObject(item.objectId as DemoObjectId, { newTab: true })
          }
        }}
        headerActions={
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => onAsk("实验 · 派生结果图/表", "基于已完成运行派生新的科研图表或结果表格 Object。")}
          >
            + 派生
          </Button>
        }
      />

      <section className="flex flex-col gap-2" aria-label="核心发现">
        <div className="flex items-center justify-between gap-2 border-b pb-1.5">
          <span className="text-xs font-medium text-muted-foreground">
            核心发现 <span className="font-mono tabular-nums">3</span>
          </span>
          <Button
            type="button"
            variant="outline"
            size="xs"
            aria-pressed={reordering}
            onClick={() => setReordering((prev) => !prev)}
          >
            {reordering ? "完成编排" : "调整编排"}
          </Button>
        </div>
        <div className="flex flex-col">
          {findingOrder.map((id, idx) => {
            const canMoveUp = idx > 0
            const canMoveDown = idx < findingOrder.length - 1
            if (id === "fg-1") {
              return (
                <FindingGroupCard
                  key={id}
                  variant="flat"
                  index={idx + 1}
                  heading="相位调制使峰值热流下降 15.2 ± 0.8%，并非平均半径所致"
                  interpretation="等平均半径条件下，展向相位调制在 Ma 6 显著压低峰值热流并推迟转捩（配对 t 检验 p = 0.004）。"
                  evidenceLabel="查看证据 · 脚本生成 · 2 组运行"
                  reordering={reordering}
                  canMoveUp={canMoveUp}
                  canMoveDown={canMoveDown}
                  onMoveUp={() => moveFinding(id, -1)}
                  onMoveDown={() => moveFinding(id, 1)}
                  evidence={
                    <div className="flex flex-col gap-1 text-muted-foreground">
                      <div className="flex flex-wrap items-center gap-1">
                        <span>原始运行：</span>
                        <Button type="button" variant="ghost" size="xs" onClick={() => jumpToRun("run-01")}>
                          RUN-01 ↗
                        </Button>
                        <Button type="button" variant="ghost" size="xs" onClick={() => jumpToRun("run-02")}>
                          RUN-02 ↗
                        </Button>
                        <span className="font-mono">指纹 e5f0…3a</span>
                      </div>
                      <p>汇总脚本：agg_main.py · 输出关联 Tab.1</p>
                    </div>
                  }
                  actions={
                    <>
                      <Button type="button" variant="ghost" size="xs" onClick={() => onOpenObject("tbl-main-1", { newTab: true })}>
                        Tab.1 ↗
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="xs"
                        onClick={() => onAsk("实验主张 CLM-01", "将 CLM-01 及 Tab.1、Fig.3 带入论文手稿结果章节。")}
                      >
                        带入写作
                      </Button>
                    </>
                  }
                />
              )
            }
            if (id === "fg-2") {
              return (
                <FindingGroupCard
                  key={id}
                  variant="flat"
                  index={idx + 1}
                  heading="两侧大半径主导转捩后移，高攻角下收益衰减"
                  statusTag={<Badge variant="secondary">待刷新</Badge>}
                  interpretation="迎角 α > 4° 时横流扰动抬升，峰值热流降幅由 15.2% 收窄至 7.1%；关联 RUN-11 已重跑，Tab.2 待同步。"
                  evidenceLabel="查看证据 · 上游已更新"
                  reordering={reordering}
                  canMoveUp={canMoveUp}
                  canMoveDown={canMoveDown}
                  onMoveUp={() => moveFinding(id, -1)}
                  onMoveDown={() => moveFinding(id, 1)}
                  evidence={
                    <p className="text-muted-foreground">
                      状态：RUN-11 重跑后结果表过期 · 汇总脚本 agg_abl.py 待重算并刷新 Tab.2 / Fig.4。
                    </p>
                  }
                  actions={
                    <Button
                      type="button"
                      variant="ghost"
                      size="xs"
                      onClick={() => onAsk("过期发现 CLM-02", "RUN-11 重跑导致 CLM-02 与 Tab.2 过期，请重跑 agg_abl.py 刷新。")}
                    >
                      重跑刷新
                    </Button>
                  }
                />
              )
            }
            return (
              <FindingGroupCard
                key={id}
                variant="flat"
                index={idx + 1}
                heading="多组相位幅值响应与展向调制机制一致"
                statusTag={
                  <span className="inline-flex items-center rounded-full border border-destructive/25 bg-destructive/10 px-2 py-0.5 text-xs font-medium text-destructive">
                    措辞待改
                  </span>
                }
                interpretation="A = 0.2 / 0.3 / 0.4 三组幅值呈单调响应趋势，但当前证据尚不足以写「证明」，建议调整为「一致」。"
                evidenceLabel="查看改写建议与证据"
                reordering={reordering}
                canMoveUp={canMoveUp}
                canMoveDown={canMoveDown}
                onMoveUp={() => moveFinding(id, -1)}
                onMoveDown={() => moveFinding(id, 1)}
                evidence={
                  <RewriteDiff
                    original={
                      <>
                        <s className="rounded bg-destructive/10 px-1 text-destructive">证明</s>
                        相位调制机制成立
                      </>
                    }
                    suggested={
                      <>
                        <ins className="rounded bg-primary/10 px-1 font-medium text-primary no-underline">结果与</ins>
                        相位调制机制
                        <ins className="rounded bg-primary/10 px-1 font-medium text-primary no-underline">一致</ins>
                      </>
                    }
                  />
                }
                actions={
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    onClick={() => onAsk("越级主张 CLM-03", "将 CLM-03 改写为「结果与相位调制机制一致」。")}
                  >
                    按建议改写
                  </Button>
                }
              />
            )
          })}
        </div>
      </section>
    </>
  )
}
