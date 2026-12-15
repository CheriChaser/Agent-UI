"use client"

import * as React from "react"
import {
  AlertCircleIcon,
  ArrowUpRightIcon,
  BookOpenIcon,
  CheckCircle2Icon,
  CheckIcon,
  ChevronDownIcon,
  DownloadIcon,
  EyeIcon,
  FileCode2Icon,
  FileTextIcon,
  FolderGit2Icon,
  RefreshCwIcon,
  SettingsIcon,
  ShieldAlertIcon,
  SparklesIcon,
  XIcon,
} from "lucide-react"

import { AnchorBadge } from "@/registry/ui/anchor-badge"
import { Badge } from "@/registry/ui/badge"
import { Button } from "@/registry/ui/button"
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockTitle,
} from "@/registry/ui/code-block"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/registry/ui/collapsible"
import {
  UnderlineMenu,
  UnderlineMenuBar,
  UnderlineMenuContent,
  UnderlineMenuItem,
  UnderlineMenuSeparator,
  UnderlineMenuTrigger,
} from "@/registry/ui/underline-tabs"
import { TexVisualEditor } from "@/registry/blocks/agent-ui/tex-visual-editor"
import { RewriteDiff } from "@/registry/blocks/agent-ui/research-workbench/research-surface"
import type { DemoObjectId, DemoObjectSpec } from "./reading-demo-catalog"

export type ManuscriptMode = "clean" | "blocked" | "rebuttal"

export type ManuscriptViewId =
  | "plan-story"
  | "plan-figures"
  | "plan-exemplars"
  | "body-visual"
  | "body-source"
  | "body-pdf-blind"
  | "body-pdf-final"
  | "body-polish"
  | "check-audit"
  | "check-rebuttal"

export function defaultManuscriptViewFor(mode: string): ManuscriptViewId {
  if (mode === "blocked") return "check-audit"
  if (mode === "rebuttal") return "check-rebuttal"
  return "body-visual"
}

interface PolishSuggestion {
  readonly id: string
  readonly file: string
  readonly section: string
  readonly before: string
  readonly after: string
  readonly reason: string
}

interface AssetSlot {
  readonly slot: string
  readonly section: string
  readonly role: string
  readonly managedPath: string
  readonly objectId?: DemoObjectId
  readonly status: "ready" | "stale" | "planned"
}

interface PreCheckRow {
  readonly id: string
  readonly label: string
  readonly value: string
  readonly status: "pass" | "fail"
  readonly jumpObjectId?: DemoObjectId
}

interface RebuttalItem {
  readonly id: string
  readonly reviewer: string
  readonly tag: string
  readonly summary: string
  readonly strategy: string
  readonly needsExp: boolean
  readonly linkedExpId?: DemoObjectId
  readonly status: "verified" | "drafted" | "planned"
}

const INITIAL_TEX_MAIN = `\\documentclass[journal]{aiaa}
\\usepackage{amsmath}
\\usepackage{booktabs}
\\title{Decoupling Peak Heating and Transition Onset via Spanwise Non-Uniform Bluntness}
\\author{Anonymous Authors}
\\date{2026}
\\begin{document}
\\maketitle

\\input{sections/01_intro}
\\input{sections/03_results}
\\input{tables/tab1}

\\end{document}
`

const INITIAL_TEX_FILES: Readonly<Record<string, string>> = {
  "sections/01_intro.tex": `\\section{Introduction}
Hypersonic leading edges face a classic trade-off: enlarging nose radius reduces stagnation heat flux ($q_{\\max} \\propto R^{-1/2}$), yet uniform bluntness beyond $R \\approx 12\\,\\mathrm{mm}$ triggers entropy-layer swallowing and premature transition.

We show that periodic spanwise bluntness modulation $R(z) = \\bar{R}(1 + A\\cos(2\\pi z/\\lambda))$ decouples peak heating from shoulder transition without active blowing.`,
  "sections/03_results.tex": `\\section{Experimental Results}
Under the equal-mean-radius control ($\\bar{R}=9\\,\\mathrm{mm}$, $Ma=6$), phase modulation at $A=0.4$ lowers peak heat flux by $15.2 \\pm 0.8\\%$ ($p=0.004$) while shifting transition onset downstream by $+18.4\\%$.

\\begin{equation}
  \\frac{q_{\\max}(A=0.4)}{q_{\\max}(A=0)} = 0.848 \\pm 0.008
\\end{equation}

Wind-tunnel A2 verification confirms the numerical trend within $1.4\\%$ across all three repeated runs.`,
  "tables/tab1.tex": `\\begin{tabular}{lrrr}
\\toprule
Case & $q_{\\max}$ (MW/m$^2$) & $\\Delta q_{\\max}$ & $\\Delta x_{\\mathrm{tr}}$ \\\\
\\midrule
Uniform $\\bar{R}=9$ & 4.17 & -3.5\\% & +4.1\\% \\\\
Modulated $A=0.4$ & 3.53 & -15.2\\% & +18.4\\% \\\\
Tunnel A2 Check & 3.59 & -13.8\\% & +16.2\\% \\\\
\\bottomrule
\\end{tabular}`,
  "references.bib": `@article{chen2019bluntness,
  author  = {Chen, L. and Wang, Y.},
  title   = {Bluntness Reversal and Crossflow Transition on Hypersonic Cones at Mach 6},
  journal = {AIAA Journal},
  year    = {2019},
  volume  = {57},
  pages   = {2412--2425}
}

@article{novak2023hypersonic,
  author  = {Novak, M. and Reed, H.},
  title   = {Entropy-Layer Swallowing Bounds in Modulated Leading Edges},
  journal = {Journal of Fluid Mechanics},
  year    = {2023},
  volume  = {962},
  pages   = {A18}
}`,
}

const SOURCE_FILE_ORDER = [
  "main.tex",
  "sections/01_intro.tex",
  "sections/03_results.tex",
  "tables/tab1.tex",
  "references.bib",
] as const

export const POLISH_SUGGESTIONS: readonly PolishSuggestion[] = [
  {
    id: "diff-1",
    file: "sections/03_results.tex",
    section: "§3.1 主工况结论",
    before: "Our spanwise modulation proves that entropy-layer reversal is universally eliminated.",
    after: "Our spanwise modulation provides evidence that entropy-layer reversal is mitigated within Ma 5–6.5.",
    reason: "原句「proves / universally」说法过满，建议限定在已验证的 Ma 5–6.5 工况范围内。",
  },
  {
    id: "diff-2",
    file: "sections/01_intro.tex",
    section: "§1 引言贡献",
    before: "For the first time, we significantly delay transition onset across hypersonic vehicles.",
    after: "We delay transition onset by +18.4% (p = 0.004, paired t-test) under equal-mean-radius Ma 6 conditions.",
    reason: "去掉容易被审稿人质疑的「首次」表述，并补上对应的定量降幅和检验结果。",
  },
]

const REBUTTAL_ITEMS: readonly RebuttalItem[] = [
  {
    id: "R1.W1",
    reviewer: "审稿人 1",
    tag: "需补实验",
    summary: "仅验证了 Ma 6 零攻角，需补充 Ma 6.5 与小攻角外推以确认横流不失稳。",
    strategy: "先肯定边界外推的价值，补充攻角扫参结果并如实写明 α ≥ 6° 的失效边界。",
    needsExp: true,
    linkedExpId: "exp-run-1",
    status: "planned",
  },
  {
    id: "R1.Q2",
    reviewer: "审稿人 1",
    tag: "概念澄清",
    summary: "等平均半径对照采用几何平均还是面积平均，是否会带来 2% 偏差？",
    strategy: "在 §2.1 补出平均半径积分公式，说明两种口径下峰值热流差异小于 0.3%。",
    needsExp: false,
    status: "drafted",
  },
  {
    id: "R2.W1",
    reviewer: "审稿人 2",
    tag: "对照公平性",
    summary: "均匀钝化对照组网格加密层数是否与展向调制模型完全一致？",
    strategy: "补充网格独立性核查与代码提交记录，证明对照组条件完全一致。",
    needsExp: false,
    status: "verified",
  },
]

function CheckRow({
  row,
  onOpenObject,
}: {
  row: PreCheckRow
  onOpenObject: (id: DemoObjectId, opts?: { newTab?: boolean }) => void
}) {
  const isFail = row.status === "fail"
  return (
    <div className="flex items-center justify-between gap-2 py-2.5 text-xs">
      <span className="inline-flex min-w-0 items-center gap-2 text-foreground">
        {isFail ? (
          <AlertCircleIcon className="size-3.5 shrink-0 text-destructive" aria-hidden />
        ) : (
          <CheckCircle2Icon className="size-3.5 shrink-0 text-foreground/75" aria-hidden />
        )}
        <span className="truncate">{row.label}</span>
      </span>
      <span className="inline-flex shrink-0 items-center gap-1.5">
        <span
          className={
            isFail
              ? "font-mono font-medium whitespace-nowrap text-destructive tabular-nums"
              : "font-mono whitespace-nowrap text-muted-foreground tabular-nums"
          }
        >
          {row.value}
        </span>
        {row.jumpObjectId ? (
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => onOpenObject(row.jumpObjectId!, { newTab: true })}
          >
            定位
            <ArrowUpRightIcon aria-hidden />
          </Button>
        ) : null}
      </span>
    </div>
  )
}

function MenuCountAnchor({
  label,
  count,
  color = "default",
  variant = "soft",
}: {
  label: string
  count: number
  color?: "default" | "accent" | "danger"
  variant?: "primary" | "soft"
}) {
  if (count <= 0) return <span>{label}</span>
  return (
    <AnchorBadge.Anchor>
      <span className="pe-2">{label}</span>
      <AnchorBadge size="sm" color={color} variant={variant} placement="top-right">
        {count}
      </AnchorBadge>
    </AnchorBadge.Anchor>
  )
}

export function ManuscriptMenuBar({
  mode,
  view,
  pendingPolishCount,
  texEnvReady,
  onSelectView,
  onAsk,
}: {
  mode: ManuscriptMode
  view: ManuscriptViewId
  pendingPolishCount: number
  texEnvReady: boolean
  onSelectView: (next: ManuscriptViewId) => void
  onAsk: (refLabel: string, prompt?: string) => void
}) {
  const isBlocked = mode === "blocked"
  const isRebuttal = mode === "rebuttal"
  const failedChecks = isBlocked ? 2 : 0
  const pendingRebuttal = isRebuttal ? 1 : 0
  const checkBadgeCount = isBlocked ? failedChecks : pendingRebuttal
  const checkBadgeColor = isBlocked ? "danger" : "default"
  const checkBadgeVariant = isBlocked ? "primary" : "soft"

  const activeGroup = view.startsWith("plan-")
    ? "plan"
    : view.startsWith("body-")
      ? "body"
      : "check"

  return (
    <UnderlineMenuBar
      aria-label="论文手稿菜单"
      size="compact"
      borderless
      tone="foreground"
      activeValue={activeGroup}
      openOnHover
    >
      <UnderlineMenu value="plan">
        <UnderlineMenuTrigger>规划</UnderlineMenuTrigger>
        <UnderlineMenuContent>
          <UnderlineMenuItem onSelect={() => onSelectView("plan-story")}>
            目标期刊与写作思路
          </UnderlineMenuItem>
          <UnderlineMenuItem shortcut="4/5" onSelect={() => onSelectView("plan-figures")}>
            图表清单
          </UnderlineMenuItem>
          <UnderlineMenuItem onSelect={() => onSelectView("plan-exemplars")}>
            参考范文
          </UnderlineMenuItem>
        </UnderlineMenuContent>
      </UnderlineMenu>

      <UnderlineMenu value="body">
        <UnderlineMenuTrigger>
          <MenuCountAnchor
            label="正文"
            count={pendingPolishCount}
            color="accent"
            variant="soft"
          />
        </UnderlineMenuTrigger>
        <UnderlineMenuContent>
          <UnderlineMenuItem shortcut="免编译" onSelect={() => onSelectView("body-visual")}>
            阅读预览
          </UnderlineMenuItem>
          <UnderlineMenuItem shortcut="draft/" onSelect={() => onSelectView("body-source")}>
            LaTeX 源码
          </UnderlineMenuItem>
          <UnderlineMenuItem
            shortcut={texEnvReady ? "双盲" : "未配置"}
            onSelect={() => onSelectView("body-pdf-blind")}
          >
            PDF 成稿（匿名版）
          </UnderlineMenuItem>
          <UnderlineMenuItem
            shortcut={texEnvReady ? "终稿" : "未配置"}
            onSelect={() => onSelectView("body-pdf-final")}
          >
            PDF 成稿（实名版）
          </UnderlineMenuItem>
          <UnderlineMenuSeparator />
          <UnderlineMenuItem
            shortcut={pendingPolishCount > 0 ? `${pendingPolishCount}` : "已清零"}
            onSelect={() => onSelectView("body-polish")}
          >
            润色建议
          </UnderlineMenuItem>
          <UnderlineMenuItem
            disabled={!texEnvReady}
            shortcut="⌘B"
            onSelect={() =>
              onAsk("论文手稿 · 重新编译 PDF", "同步最新图表并重新编译论文 PDF。")
            }
          >
            重新编译 PDF
          </UnderlineMenuItem>
        </UnderlineMenuContent>
      </UnderlineMenu>

      <UnderlineMenu value="check">
        <UnderlineMenuTrigger>
          <MenuCountAnchor
            label="检查"
            count={checkBadgeCount}
            color={checkBadgeColor}
            variant={checkBadgeVariant}
          />
        </UnderlineMenuTrigger>
        <UnderlineMenuContent>
          <UnderlineMenuItem
            shortcut={isBlocked ? "2 项未过" : "已通过"}
            onSelect={() => onSelectView("check-audit")}
          >
            投稿前检查
          </UnderlineMenuItem>
          <UnderlineMenuItem
            shortcut={isRebuttal ? "第 1 轮" : undefined}
            onSelect={() => onSelectView("check-rebuttal")}
          >
            审稿回复
          </UnderlineMenuItem>
          <UnderlineMenuSeparator />
          <UnderlineMenuItem
            onSelect={() =>
              onAsk("论文手稿 · 重新检查全文", "全面核查本文的数据一致性、引用文献、双盲隐私和期刊页数限制。")
            }
          >
            重新检查全文
          </UnderlineMenuItem>
        </UnderlineMenuContent>
      </UnderlineMenu>

      <UnderlineMenu value="export">
        <UnderlineMenuTrigger>导出</UnderlineMenuTrigger>
        <UnderlineMenuContent>
          <UnderlineMenuItem
            disabled={isBlocked}
            shortcut={isBlocked ? "需先修复" : ".zip"}
            onSelect={() =>
              onAsk("论文手稿 · 导出投稿包", "打包双盲 LaTeX 源码、高清矢量图、参考文献与编译 PDF 投稿包。")
            }
          >
            导出投稿包
          </UnderlineMenuItem>
          <UnderlineMenuItem
            shortcut=".zip"
            onSelect={() =>
              onAsk("论文手稿 · 导出 Overleaf 源码", "打包规范 LaTeX 目录与图表为 Overleaf 可直接导入的压缩包。")
            }
          >
            导出 Overleaf 源码
          </UnderlineMenuItem>
          <UnderlineMenuItem
            disabled={!texEnvReady}
            shortcut={texEnvReady ? ".pdf" : "未配置"}
            onSelect={() =>
              onAsk("论文手稿 · 下载 PDF", "导出最新编译的论文 PDF 文件。")
            }
          >
            下载 PDF
          </UnderlineMenuItem>
          <UnderlineMenuSeparator />
          <UnderlineMenuItem
            onSelect={() =>
              onAsk("环境设置 · 配置 LaTeX", "打开工作台设置，检测并配置本地 Tectonic / TeX Live 编译环境。")
            }
          >
            LaTeX 环境设置…
          </UnderlineMenuItem>
        </UnderlineMenuContent>
      </UnderlineMenu>
    </UnderlineMenuBar>
  )
}

export function ManuscriptDemoContent({
  spec,
  view,
  texEnvReady,
  onToggleTexEnv,
  diffDecision,
  onDecideDiff,
  onSelectView,
  onOpenObject,
  onAsk,
}: {
  spec: DemoObjectSpec
  view: ManuscriptViewId
  texEnvReady: boolean
  onToggleTexEnv: () => void
  diffDecision: Readonly<Record<string, "accepted" | "rejected">>
  onDecideDiff: (id: string, decision: "accepted" | "rejected") => void
  onSelectView: (next: ManuscriptViewId) => void
  onOpenObject: (id: DemoObjectId, opts?: { newTab?: boolean }) => void
  onAsk: (refLabel: string, prompt?: string) => void
}) {
  const mode: ManuscriptMode =
    spec.mode === "blocked" ? "blocked" : spec.mode === "rebuttal" ? "rebuttal" : "clean"

  const [activeSourceFile, setActiveSourceFile] = React.useState<string>("sections/03_results.tex")
  const [texMain, setTexMain] = React.useState(INITIAL_TEX_MAIN)
  const [texFiles, setTexFiles] = React.useState<Record<string, string>>(() => ({ ...INITIAL_TEX_FILES }))
  const [pdfPage, setPdfPage] = React.useState<number>(3)
  const [logicChecksOpen, setLogicChecksOpen] = React.useState<boolean>(false)

  const pendingDiffs = POLISH_SUGGESTIONS.filter((d) => !diffDecision[d.id])
  const isBlocked = mode === "blocked"
  const isRebuttal = mode === "rebuttal"
  const venueName = isRebuttal ? "J. Fluid Mech." : "AIAA Journal"

  const assetSlots: readonly AssetSlot[] = [
    {
      slot: "Fig.1",
      section: "§1 引言",
      role: "展向非均匀钝化热流与转捩解耦机理",
      managedPath: "draft/figures/fig1.pdf",
      objectId: "fig-schematic-1",
      status: "ready",
    },
    {
      slot: "Tab.1",
      section: "§3.1 主工况",
      role: "等平均半径峰值热流与转捩主结果表",
      managedPath: "draft/tables/tab1.tex",
      objectId: "tbl-main-1",
      status: "ready",
    },
    {
      slot: "Fig.3",
      section: "§3.1 主工况",
      role: "相位调制对峰值热流影响主图",
      managedPath: "draft/figures/fig3.pdf",
      objectId: "fig-live-1",
      status: "ready",
    },
    {
      slot: "Tab.2",
      section: "§3.2 消融",
      role: "相位幅值与攻角消融结果表",
      managedPath: "draft/tables/tab2.tex",
      objectId: "tbl-abl-1",
      status: isBlocked ? "stale" : "ready",
    },
    {
      slot: "Fig.5",
      section: "§3.3 权衡",
      role: "热流降幅与防热增重权衡前沿",
      managedPath: "draft/figures/fig5.pdf",
      objectId: "fig-draft-1",
      status: "planned",
    },
  ]

  const preCheckRows: readonly PreCheckRow[] = [
    {
      id: "c1",
      label: "正文数字与实验表格一致",
      value: isBlocked ? "Tab.2 过期" : "全部一致",
      status: isBlocked ? "fail" : "pass",
      jumpObjectId: isBlocked ? "tbl-abl-1" : undefined,
    },
    { id: "c2", label: "专业术语与物理符号统一", value: "通过", status: "pass" },
    { id: "c3", label: "实验参数与代码提交一致", value: "sha a92c…1e", status: "pass" },
    { id: "c4", label: "文中公式与计算脚本一致", value: "通过", status: "pass" },
    {
      id: "c5",
      label: "引用文献核实与表述克制（18 篇）",
      value: isBlocked ? "1 处措辞过满" : "18 / 18",
      status: isBlocked ? "fail" : "pass",
    },
    { id: "c6", label: "双盲匿名无个人信息泄露", value: "无泄露", status: "pass" },
    { id: "c7", label: "篇幅符合期刊页数限制", value: "11 / 12 页", status: "pass" },
  ]

  /* ---------------------- 规划 · 目标期刊与写作思路 ---------------------- */
  if (view === "plan-story") {
    return (
      <div className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex min-w-0 items-center gap-1.5">
            <span className="text-muted-foreground">规划 · 目标期刊与写作思路</span>
            <Badge variant="secondary">{venueName}</Badge>
          </div>
          <span className="font-mono text-muted-foreground">双盲 · 11/12 页</span>
        </div>

        <section className="flex flex-col gap-2.5 border-y py-3 text-xs">
          <span className="font-medium text-muted-foreground">核心论点</span>
          <p className="text-sm font-semibold leading-snug text-foreground">
            用展向周期非均匀钝化替代均匀大钝化，在不增气源的前提下将峰值热流与肩部转捩解耦。
          </p>
          <Collapsible open={logicChecksOpen} onOpenChange={setLogicChecksOpen}>
            <div className="flex items-center justify-between gap-2">
              <CollapsibleTrigger asChild>
                <Button type="button" variant="ghost" size="xs">
                  <CheckCircle2Icon aria-hidden />
                  逻辑脉络自查 · 全部通过
                  <ChevronDownIcon aria-hidden />
                </Button>
              </CollapsibleTrigger>
              <Button type="button" variant="ghost" size="xs" onClick={() => onSelectView("plan-figures")}>
                图表清单
                <ArrowUpRightIcon aria-hidden />
              </Button>
            </div>
            <CollapsibleContent className="mt-2 flex flex-col gap-1.5 rounded-lg bg-muted/40 p-2.5 text-xs text-muted-foreground">
              <div className="flex items-center justify-between gap-2">
                <span>研究痛点与核心方案对应</span>
                <span className="font-mono text-foreground">通过</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span>难点拆解与方法设计一一对应</span>
                <span className="font-mono text-foreground">通过</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span>每条主要结论均有实验证据支撑</span>
                <span className="font-mono text-foreground">通过</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span>引言示例与方法图示保持同一工况</span>
                <span className="font-mono text-foreground">通过</span>
              </div>
            </CollapsibleContent>
          </Collapsible>
        </section>

        <div className="flex flex-col divide-y text-xs">
          <div className="flex items-center justify-between gap-2 py-2.5">
            <span className="text-muted-foreground">备选改投期刊</span>
            <span className="font-medium text-foreground">Journal of Fluid Mechanics · Physics of Fluids</span>
          </div>
          <div className="flex items-center justify-between gap-2 py-2.5">
            <span className="text-muted-foreground">写作语言与源码</span>
            <span className="font-mono text-foreground">English · LaTeX (aiaa.cls)</span>
          </div>
        </div>
      </div>
    )
  }

  /* ---------------------- 规划 · 图表清单 ---------------------- */
  if (view === "plan-figures") {
    const readyCount = assetSlots.filter((s) => s.status === "ready").length
    const staleCount = assetSlots.filter((s) => s.status === "stale").length

    return (
      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex items-center justify-between gap-2 border-b pb-2 text-xs">
          <span className="text-muted-foreground">规划 · 图表清单（自动同步到论文目录）</span>
          <span className="font-mono text-muted-foreground tabular-nums">
            {readyCount}/{assetSlots.length} 就绪{staleCount > 0 ? ` · ${staleCount} 过期` : ""}
          </span>
        </div>
        <div className="flex flex-col divide-y text-xs">
          {assetSlots.map((item) => (
            <div key={item.slot} className="flex items-center justify-between gap-2 py-2.5">
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <div className="flex items-center gap-1.5">
                  <span className="rounded-sm bg-muted px-1.5 py-0.5 font-mono font-semibold text-foreground">
                    {item.slot}
                  </span>
                  <span className="truncate font-medium text-foreground">{item.role}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-muted-foreground">{item.section}</span>
                  <span className="text-muted-foreground">·</span>
                  <span className="truncate font-mono text-muted-foreground">{item.managedPath}</span>
                  {item.status === "stale" ? (
                    <span className="shrink-0 font-medium text-destructive">· 数据已更新</span>
                  ) : item.status === "planned" ? (
                    <span className="shrink-0 text-muted-foreground">· 待出图</span>
                  ) : null}
                </div>
              </div>
              {item.objectId ? (
                <Button
                  type="button"
                  variant={item.status === "planned" ? "outline" : "ghost"}
                  size="xs"
                  onClick={() => onOpenObject(item.objectId!, { newTab: true })}
                >
                  {item.status === "planned" ? "去出图" : item.status === "stale" ? "去刷新" : "打开"}
                  <ArrowUpRightIcon aria-hidden />
                </Button>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    )
  }

  /* ---------------------- 规划 · 参考范文 ---------------------- */
  if (view === "plan-exemplars") {
    return (
      <div className="flex min-w-0 flex-col gap-3 text-xs">
        <div className="flex items-center justify-between gap-2 border-b pb-2">
          <span className="inline-flex items-center gap-1.5 text-muted-foreground">
            <BookOpenIcon className="size-3.5" aria-hidden />
            <span>规划 · 参考范文（来自公共素材库，仅参考写法结构）</span>
          </span>
        </div>
        <div className="flex flex-col divide-y">
          <div className="flex flex-col gap-1 py-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-medium text-foreground">Chen et al. · AIAA Journal (2019)</span>
              <span className="rounded-sm bg-muted px-1.5 py-0.5 font-mono text-muted-foreground">§1 引言</span>
            </div>
            <p className="text-muted-foreground">参考其从工程热流限制切入、逐层引出钝化反转难点的写法。</p>
          </div>
          <div className="flex flex-col gap-1 py-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-medium text-foreground">Novak &amp; Reed · J. Fluid Mech. (2023)</span>
              <span className="rounded-sm bg-muted px-1.5 py-0.5 font-mono text-muted-foreground">§3 结果</span>
            </div>
            <p className="text-muted-foreground">参考其多工况对照表的误差呈现方式与克制的结论措辞。</p>
          </div>
        </div>
      </div>
    )
  }

  /* ---------------------- 正文 · 阅读预览（免编译） ---------------------- */
  if (view === "body-visual") {
    return (
      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <EyeIcon className="size-3.5 shrink-0" aria-hidden />
            <span>正文 · 阅读预览（免编译，自动展开分章与表格）</span>
          </span>
          <div className="flex items-center gap-1">
            {pendingDiffs.length > 0 ? (
              <Button type="button" variant="ghost" size="xs" onClick={() => onSelectView("body-polish")}>
                <SparklesIcon aria-hidden />
                润色建议 ({pendingDiffs.length})
              </Button>
            ) : null}
            <Button type="button" variant="ghost" size="xs" onClick={() => onSelectView("body-source")}>
              看源码
            </Button>
          </div>
        </div>
        <TexVisualEditor
          source={texMain}
          path="main.tex"
          files={texFiles}
          onChange={setTexMain}
          onChangeFile={(file, next) =>
            setTexFiles((prev) => ({ ...prev, [file]: next }))
          }
        />
      </div>
    )
  }

  /* ---------------------- 正文 · LaTeX 源码 ---------------------- */
  if (view === "body-source") {
    const activeSourceContent =
      activeSourceFile === "main.tex" ? texMain : (texFiles[activeSourceFile] ?? "")

    return (
      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <FolderGit2Icon className="size-3.5 shrink-0" aria-hidden />
            <span>正文 · LaTeX 源码（按论文目录规范直切）</span>
          </span>
          <Button type="button" variant="ghost" size="xs" onClick={() => onSelectView("body-visual")}>
            切到阅读预览
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-1">
          {SOURCE_FILE_ORDER.map((file) => (
            <Button
              key={file}
              type="button"
              variant={activeSourceFile === file ? "secondary" : "ghost"}
              size="xs"
              onClick={() => setActiveSourceFile(file)}
            >
              <FileCode2Icon aria-hidden />
              {file}
            </Button>
          ))}
        </div>

        <CodeBlock size="sm">
          <CodeBlockHeader>
            <CodeBlockTitle>draft/{activeSourceFile}</CodeBlockTitle>
            <CodeBlockActions>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() =>
                  onAsk(
                    `论文源码 · ${activeSourceFile}`,
                    `围绕 draft/${activeSourceFile} 润色语句或核对公式与引文。`,
                  )
                }
              >
                @ 提问
              </Button>
              <CodeBlockCopyButton value={activeSourceContent} />
            </CodeBlockActions>
          </CodeBlockHeader>
          <CodeBlockContent lineNumbers wrap className="max-h-80">
            {activeSourceContent}
          </CodeBlockContent>
        </CodeBlock>

        <p className="text-xs text-muted-foreground">
          目录 <span className="font-mono">draft/figures/</span> 与{" "}
          <span className="font-mono">draft/tables/</span> 由绑定的图表和表格对象自动同步，无需手工拷贝。
        </p>
      </div>
    )
  }

  /* ---------------------- 正文 · 润色建议 ---------------------- */
  if (view === "body-polish") {
    return (
      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex items-center justify-between gap-2 border-b pb-2 text-xs">
          <span className="text-muted-foreground">正文 · 润色建议（逐条决定是否采纳）</span>
          <span className="font-mono text-muted-foreground tabular-nums">
            待处理 {pendingDiffs.length} 条
          </span>
        </div>

        {pendingDiffs.length === 0 ? (
          <div className="flex flex-col items-start gap-2 rounded-lg bg-muted/35 p-4 text-xs">
            <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
              <CheckCircle2Icon className="size-4" aria-hidden />
              所有润色建议已处理完毕
            </span>
            <Button type="button" variant="outline" size="xs" onClick={() => onSelectView("body-visual")}>
              返回阅读预览
            </Button>
          </div>
        ) : (
          <div className="flex flex-col divide-y">
            {pendingDiffs.map((diff) => (
              <div key={diff.id} className="flex flex-col gap-2 py-3 first:pt-0">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-foreground">
                    {diff.section}{" "}
                    <span className="font-mono font-normal text-muted-foreground">· {diff.file}</span>
                  </span>
                  <div className="flex shrink-0 items-center gap-1">
                    <Button
                      type="button"
                      variant="outline"
                      size="xs"
                      onClick={() => onDecideDiff(diff.id, "accepted")}
                    >
                      <CheckIcon aria-hidden />
                      接受
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="xs"
                      onClick={() => onDecideDiff(diff.id, "rejected")}
                    >
                      <XIcon aria-hidden />
                      忽略
                    </Button>
                  </div>
                </div>
                <RewriteDiff original={diff.before} suggested={diff.after} />
                <p className="text-xs text-muted-foreground">{diff.reason}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    )
  }

  /* ---------------------- 正文 · PDF 成稿（匿名 / 实名） ---------------------- */
  if (view === "body-pdf-blind" || view === "body-pdf-final") {
    const blindPdf = view === "body-pdf-blind"
    return (
      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5">
            {texEnvReady ? (
              <>
                <CheckCircle2Icon className="size-3.5 text-foreground/80" aria-hidden />
                <span className="font-medium text-foreground">
                  PDF 成稿（{blindPdf ? "匿名版" : "实名版"}）
                </span>
                <span className="font-mono text-muted-foreground">· Tectonic 0.15</span>
              </>
            ) : (
              <>
                <AlertCircleIcon className="size-3.5 text-destructive" aria-hidden />
                <span className="font-medium text-destructive">未配置 LaTeX 环境</span>
              </>
            )}
          </div>
          <Button type="button" variant="ghost" size="xs" onClick={onToggleTexEnv}>
            <SettingsIcon aria-hidden />
            {texEnvReady ? "模拟未配置环境" : "模拟已配置环境"}
          </Button>
        </div>

        {!texEnvReady ? (
          <div className="flex flex-col gap-3 rounded-lg bg-muted/35 p-4 text-xs">
            <div className="flex items-start gap-2.5">
              <AlertCircleIcon className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden />
              <div className="flex min-w-0 flex-col gap-1">
                <p className="font-semibold text-foreground">未检测到本地 LaTeX 环境，无法编译 PDF</p>
                <p className="leading-relaxed text-muted-foreground">
                  请在工作台设置中配置 Tectonic 或 TeX Live；如果暂时不想安装，可以直接用「阅读预览」免编译查看正文、公式和表格。
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                size="xs"
                onClick={() =>
                  onAsk("环境设置 · 配置 LaTeX", "打开工作台环境设置，检测并配置本地 Tectonic / TeX Live。")
                }
              >
                <SettingsIcon aria-hidden />
                前往设置配置 LaTeX
              </Button>
              <Button type="button" variant="outline" size="xs" onClick={() => onSelectView("body-visual")}>
                <EyeIcon aria-hidden />
                切到阅读预览
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() =>
                  onAsk("论文手稿 · 导出 Overleaf 源码", "打包规范 LaTeX 源码与图表为 Overleaf .zip。")
                }
              >
                <DownloadIcon aria-hidden />
                导出 Overleaf
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {isBlocked ? (
              <div className="flex items-center justify-between gap-2 rounded-lg bg-destructive/10 px-3 py-2 text-xs">
                <span className="inline-flex min-w-0 items-center gap-1.5 text-destructive">
                  <AlertCircleIcon className="size-3.5 shrink-0" aria-hidden />
                  <span className="truncate">Tab.2 数据已更新，当前显示的是上一版编译 PDF</span>
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  onClick={() => onOpenObject("tbl-abl-1", { newTab: true })}
                >
                  去刷新 Tab.2
                </Button>
              </div>
            ) : null}

            <div className="flex flex-col gap-3 rounded-lg bg-muted/35 p-3.5">
              <div className="flex flex-col gap-3 rounded-md bg-card p-4 text-foreground shadow-xs">
                <div className="flex items-center justify-between border-b pb-1.5 font-mono text-xs text-muted-foreground">
                  <span>{venueName.toUpperCase()} · {blindPdf ? "BLIND REVIEW" : "CAMERA READY"}</span>
                  <span>p. {pdfPage} / 11</span>
                </div>
                <div className="text-center">
                  <p className="text-sm font-semibold leading-snug">
                    Decoupling Peak Heating and Transition Onset via Spanwise Non-Uniform Bluntness
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {blindPdf ? "Anonymous Authors · Submission #482" : "Y. Zhang et al. · School of Astronautics"}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs leading-relaxed text-muted-foreground">
                  <div className="flex flex-col gap-1.5">
                    <p className="font-semibold text-foreground">III. Experimental Results</p>
                    <p>
                      Under equal-mean-radius Ma 6 conditions, spanwise phase modulation at A = 0.4 lowers peak heat flux by 15.2 ± 0.8% (p = 0.004) while shifting transition onset downstream by +18.4%.
                    </p>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <div className="rounded-sm border bg-muted/30 p-2 font-mono text-xs text-foreground">
                      <div className="mb-1 flex justify-between border-b pb-0.5 font-semibold">
                        <span>Tab.1</span>
                        <span>Δq_max</span>
                      </div>
                      <div className="flex justify-between text-muted-foreground">
                        <span>Uniform</span>
                        <span>−3.5%</span>
                      </div>
                      <div className="flex justify-between font-semibold">
                        <span>A = 0.4</span>
                        <span>−15.2%*</span>
                      </div>
                    </div>
                    <p>
                      Wind-tunnel A2 verification confirms numerical agreement within 1.4% across repeated runs.
                    </p>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span className="font-mono">assets/{blindPdf ? "main_blind.pdf" : "main.pdf"}</span>
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    disabled={pdfPage <= 1}
                    onClick={() => setPdfPage((p) => Math.max(1, p - 1))}
                  >
                    上一页
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    disabled={pdfPage >= 11}
                    onClick={() => setPdfPage((p) => Math.min(11, p + 1))}
                  >
                    下一页
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    )
  }

  /* ---------------------- 检查 · 审稿回复 ---------------------- */
  if (view === "check-rebuttal") {
    return (
      <div className="flex min-w-0 flex-col gap-3.5 text-xs">
        <div className="flex items-center justify-between gap-2">
          <span className="text-muted-foreground">检查 · 审稿回复（第 1 轮返修）</span>
          <Badge variant="secondary">大修 Major Revision</Badge>
        </div>

        <div className="grid grid-cols-3 divide-x border-y">
          <div className="flex flex-col gap-0.5 py-2.5 pr-3">
            <span className="text-muted-foreground">审稿人</span>
            <span className="font-mono font-semibold text-foreground">2 位</span>
          </div>
          <div className="flex flex-col gap-0.5 px-3 py-2.5">
            <span className="text-muted-foreground">已回应</span>
            <span className="font-mono font-semibold text-foreground tabular-nums">2 / 3</span>
          </div>
          <div className="flex flex-col gap-0.5 py-2.5 pl-3">
            <span className="text-muted-foreground">需补实验</span>
            <span className="font-mono font-semibold text-foreground tabular-nums">1 项</span>
          </div>
        </div>

        <div className="flex flex-col divide-y">
          {REBUTTAL_ITEMS.map((c) => (
            <div key={c.id} className="flex flex-col gap-1.5 py-3 first:pt-0">
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-1.5">
                  <span className="rounded-sm bg-muted px-1.5 py-0.5 font-mono font-semibold text-foreground">
                    {c.id}
                  </span>
                  <span className="text-muted-foreground">{c.reviewer} · {c.tag}</span>
                </div>
                <span className="shrink-0 font-mono text-muted-foreground">
                  {c.status === "verified" ? "已完成" : c.status === "drafted" ? "已起草" : "补实验中"}
                </span>
              </div>
              <p className="font-medium text-foreground">{c.summary}</p>
              <p className="leading-relaxed text-muted-foreground">{c.strategy}</p>
              {c.needsExp ? (
                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className="text-muted-foreground">需经真实实验结果回链</span>
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    onClick={() =>
                      c.linkedExpId
                        ? onOpenObject(c.linkedExpId, { newTab: true })
                        : onAsk(`${c.id} · 新建补实验`, `针对审稿意见 ${c.id} 创建补充验证实验。`)
                    }
                  >
                    查看补实验
                    <ArrowUpRightIcon aria-hidden />
                  </Button>
                </div>
              ) : null}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2 border-t pt-3">
          <Button
            type="button"
            size="xs"
            onClick={() =>
              onAsk("审稿回复 · 生成回复信", "汇总所有已确认的回复意见和补实验证据，生成逐条审稿回复信。")
            }
          >
            <FileTextIcon aria-hidden />
            生成回复信
          </Button>
          <Button type="button" variant="outline" size="xs" onClick={() => onSelectView("body-visual")}>
            看返修稿正文
          </Button>
        </div>
      </div>
    )
  }

  /* ---------------------- 检查 · 投稿前检查 ---------------------- */
  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-foreground">{venueName} · 投稿前检查</span>
        <Badge variant={isBlocked ? "destructive" : "secondary"}>
          {isBlocked ? "2 项未通过" : "可以投稿"}
        </Badge>
      </div>

      {isBlocked ? (
        <div className="flex items-center justify-between gap-2 rounded-lg bg-destructive/10 px-3 py-2 text-xs">
          <span className="inline-flex min-w-0 items-center gap-1.5 text-destructive">
            <ShieldAlertIcon className="size-3.5 shrink-0" aria-hidden />
            <span className="truncate">有 2 项问题未解决（Tab.2 过期 + 1 处措辞过满），暂不可导出投稿包</span>
          </span>
          <Button type="button" variant="outline" size="xs" onClick={() => onSelectView("body-polish")}>
            去修改
          </Button>
        </div>
      ) : null}

      <div className="grid grid-cols-3 divide-x border-y text-xs">
        <div className="flex flex-col gap-0.5 py-2.5 pr-3">
          <span className="text-muted-foreground">目标期刊</span>
          <span className="truncate font-semibold text-foreground">{venueName}</span>
        </div>
        <div className="flex flex-col gap-0.5 px-3 py-2.5">
          <span className="text-muted-foreground">当前篇幅</span>
          <span className="font-mono font-semibold text-foreground tabular-nums">11 页 · 6.8k</span>
        </div>
        <div className="flex flex-col gap-0.5 py-2.5 pl-3">
          <span className="text-muted-foreground">未通过项</span>
          <span
            className={
              isBlocked
                ? "font-mono font-semibold text-destructive tabular-nums"
                : "font-mono font-semibold text-foreground tabular-nums"
            }
          >
            {isBlocked ? "2 项" : "0 项"}
          </span>
        </div>
      </div>

      <div className="flex flex-col divide-y">
        {preCheckRows.map((row) => (
          <CheckRow key={row.id} row={row} onOpenObject={onOpenObject} />
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2 border-t pt-3">
        {isBlocked ? (
          <Button
            type="button"
            size="xs"
            onClick={() => onOpenObject("tbl-abl-1", { newTab: true })}
          >
            <RefreshCwIcon aria-hidden />
            先刷新 Tab.2
          </Button>
        ) : (
          <Button
            type="button"
            size="xs"
            onClick={() =>
              onAsk(
                "论文手稿 · 导出投稿包",
                `打包 ${venueName} 双盲 LaTeX 源码、高清矢量图、参考文献与编译 PDF 投稿包。`,
              )
            }
          >
            <DownloadIcon aria-hidden />
            导出投稿包
          </Button>
        )}
        <Button
          type="button"
          variant="outline"
          size="xs"
          onClick={() =>
            onAsk("论文手稿 · 重新检查全文", "重新核查本文的数据一致性、引文、双盲隐私和页数限制。")
          }
        >
          重新检查全文
        </Button>
      </div>
    </div>
  )
}
