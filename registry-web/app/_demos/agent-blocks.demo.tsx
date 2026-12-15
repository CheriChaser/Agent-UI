"use client"

import * as React from "react"

import { AgentTemplate } from "@/app/agent-template/agent-template"
import {
  AuthCard,
  AuthMediaCarousel,
  type AuthLayout,
  type AuthMode,
} from "@/registry/blocks/agent-ui/auth-card"
import { ResearchQuestionCanvas } from "@/registry/blocks/agent-ui/research-canvas/research-question-canvas"
import { TeamHubDemo } from "@/app/research-workbench/team-hub-demo"
import { ResearchWorkbenchDemo } from "@/app/research-workbench/research-demo"
import { ResearchReadingDemo } from "@/app/research-workbench/reading-demo"
import { TopicCreateWizard } from "@/registry/blocks/agent-ui/topic-create-wizard/topic-create-wizard"
import {
  DEFAULT_DRAFT,
  DEFAULT_SESSIONS,
  EMPTY_DRAFT,
  type DraftSession,
  type TopicDraft,
} from "@/registry/blocks/agent-ui/topic-create-wizard/topic-create-wizard-data"
import { FirstRunDemo } from "@/app/research-workbench/first-run-demo"
import { TexVisualEditor } from "@/registry/blocks/agent-ui/tex-visual-editor"
import { PaperDetailDrawerDemo } from "@/app/_demos/paper-detail-drawer-demo"
import { CreateCardSchemes } from "@/registry/blocks/agent-ui/screens/create-card-schemes"
import { SettingsModal } from "@/registry/blocks/agent-ui/screens/settings-modal"
import { SignInShowcase } from "@/registry/blocks/agent-ui/screens/sign-in-showcase"
import { UploadDocuments } from "@/registry/blocks/agent-ui/screens/upload-documents"
import { DshSkeletonThread } from "@/app/_demos/dsh-skeleton-thread"
import { InvestigationPanelDemo } from "@/app/_demos/investigation-panel.demo"
import { ApprovalPanel } from "@/registry/ui/approval-panel"
import { PlanReviewPanel } from "@/registry/ui/plan-review-panel"
import { QuestionPanel } from "@/registry/ui/question-panel"
import { AiProfileShell } from "@/registry/blocks/agent-ui/ai-profile/ai-profile-shell"
import { AgentCreator } from "@/registry/blocks/agent-ui/agent-creator/agent-editor"
import { INITIAL_AGENTS } from "@/registry/blocks/agent-ui/agent-creator/data"
import { AgentLimitsCard } from "@/registry/blocks/agent-ui/agent-limits-card"
import { AgentProgress } from "@/registry/blocks/agent-ui/agent-progress"
import {
  ComposerPanel,
  DEFAULT_MCP_SERVERS,
  EFFORT_LEVELS,
  DEFAULT_TRIGGER_SUGGESTIONS,
  type ComposerAttachmentItem as PanelAttachmentItem,
  type ComposerMcpServer,
  type ComposerPermissionMode,
  type ComposerTakeover,
} from "@/registry/blocks/agent-ui/composer-panel"
import { type QueueDockItem } from "@/registry/ui/queue-dock"
import { Button } from "@/registry/ui/button"
import { FunnelChartCard } from "@/registry/blocks/dashboard/funnel-chart-card"
import { KpiRowDemo } from "./kpi-row.demo"

import type { ShowcaseEntry } from "./types"


function TopicCreateWizardDemo() {
  const [open, setOpen] = React.useState(false)
  const [draft, setDraft] = React.useState<TopicDraft>(EMPTY_DRAFT)
  const [sessions, setSessions] = React.useState<DraftSession[]>([])
  const [result, setResult] = React.useState("")
  function confirm(value: TopicDraft) {
    setResult(`预览已确认：${value.name}（未写入课题）`)
    setOpen(false)
  }
  return (
    <div className="flex min-w-0 flex-col items-center gap-2 p-4">
      <Button onClick={() => setOpen(true)}>新建课题</Button>
      <p role="status" className="max-w-full truncate text-sm text-muted-foreground">
        {result || "仅演示表单和问题卡，选择会话会载入两条示例。"}
      </p>
      {open && (
        <TopicCreateWizard
          open={open}
          onOpenChange={setOpen}
          draft={draft}
          onDraftChange={setDraft}
          sessions={sessions}
          onPickSessions={() => setSessions(DEFAULT_SESSIONS)}
          onRemoveSession={(id) => setSessions((rows) => rows.filter((row) => row.id !== id))}
          sourceHint="演示数据，不会读取文件或调用模型。"
          onOrganize={() => setDraft({ ...DEFAULT_DRAFT, name: draft.name })}
          onSaveOnly={confirm}
          onSave={confirm}
        />
      )}
    </div>
  )
}

function ComposerPanelInteractive() {
  const [text, setText] = React.useState(
    "请结合已挂载的架构宪章，检查新组件是否存在野生 CSS 变量或圆角越界。"
  )
  const [status, setStatus] = React.useState<"idle" | "streaming">("idle")
  const [contextPct, setContextPct] = React.useState(57)
  const [permission, setPermission] =
    React.useState<ComposerPermissionMode>("workspace-write")
  const [modelId, setModelId] = React.useState("anthropic/claude-4.5-sonnet")
  const [effort, setEffort] = React.useState(2)
  const [mcpServers, setMcpServers] =
    React.useState<ComposerMcpServer[]>(DEFAULT_MCP_SERVERS)
  const [attachments, setAttachments] = React.useState<PanelAttachmentItem[]>([
    { id: "att-1", name: "api-spec.yaml", kind: "code" },
    { id: "att-2", name: "retention-q4.csv", kind: "spreadsheet" },
    { id: "att-3", name: "design-tokens.pdf", kind: "document", progress: 68 },
  ])
  const [lastSubmitSummary, setLastSubmitSummary] = React.useState<string | null>(
    null
  )
  const [queue, setQueue] = React.useState<QueueDockItem[]>([
    { id: "q1", text: "稍后补一份超时降级说明", status: "queued" },
  ])
  const [takeoverKind, setTakeoverKind] = React.useState<
    "approval" | "question" | "plan" | "contested" | null
  >(null)
  const approvalTakeover: ComposerTakeover = {
    type: "approval",
    title: "执行鉴权连接池回归测试",
    summary: "将在本地运行 pnpm test，可能写入测试缓存。",
    detail: "pnpm --filter auth-service test session-pool.test.ts",
    onDecision: (decision) => {
      setTakeoverKind(null)
      setLastSubmitSummary(`批准决策：${decision}`)
    },
  }
  const questionTakeover: ComposerTakeover = {
    type: "question",
    questions: [
      {
        id: "timeout",
        prompt: "获取连接超时设为多少？",
        options: [
          { id: "1s", label: "1 秒" },
          { id: "3s", label: "3 秒" },
        ],
        allowCustom: true,
      },
    ],
    onSubmit: (answers) => {
      setTakeoverKind(null)
      const answer = answers[0]
      setLastSubmitSummary(
        answer?.skipped
          ? "已跳过提问"
          : `已回答：${answer?.customText ?? answer?.optionIds.join(",") ?? ""}`
      )
    },
    onDismiss: () => setTakeoverKind(null),
  }
  const planTakeover: ComposerTakeover = {
    type: "plan",
    title: "为连接池补上获取超时",
    description:
      "在 session.ts 增加 acquireTimeoutMillis: 3_000，并把空闲回收从 30 秒收紧到 15 秒。批准后才会改文件。",
    onDiscuss: () => {
      setTakeoverKind(null)
      setLastSubmitSummary("先讨论这份计划")
    },
    onApprove: () => {
      setTakeoverKind(null)
      setLastSubmitSummary("已批准计划")
    },
  }
  const takeover: ComposerTakeover | readonly ComposerTakeover[] | null =
    takeoverKind === "approval"
      ? approvalTakeover
      : takeoverKind === "question"
        ? questionTakeover
        : takeoverKind === "plan"
          ? planTakeover
          : takeoverKind === "contested"
            ? [approvalTakeover, questionTakeover, planTakeover]
            : null

  function simulateUpload() {
    const id = `upload-${Date.now()}`
    setAttachments((prev) => [
      ...prev,
      { id, name: `trace-${prev.length + 1}.json`, kind: "code", progress: 14 },
    ])
    const steps = [42, 76, 100]
    steps.forEach((p, idx) => {
      setTimeout(() => {
        setAttachments((prev) =>
          prev.map((item) =>
            item.id === id
              ? { ...item, progress: p >= 100 ? undefined : p }
              : item
          )
        )
      }, (idx + 1) * 550)
    })
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-3 pt-2">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>
          试着在输入框键入 <code>@</code> 或 <code>/</code>，或点开左下角{" "}
          <code>+</code> 开关 MCP、右下角切换厂商与 Effort 滑块：
        </span>
      </div>

      <ComposerPanel
        conversation
        value={text}
        onValueChange={setText}
        status={status}
        contextPercent={contextPct}
        contextTokensLabel={
          contextPct >= 80 ? "172K / 200K Tokens (建议压缩)" : "114K / 200K Tokens"
        }
        contextBreakdown={{
          uncachedInput: "42K",
          output: "18K",
          cacheRead: contextPct >= 80 ? "98K" : "61K",
          cacheWrite: "9K",
        }}
        queue={queue}
        onEditQueue={(id) => {
          const item = queue.find((entry) => entry.id === id)
          if (!item) return
          setText(item.text)
          setQueue((current) => current.filter((entry) => entry.id !== id))
        }}
        onRemoveQueue={(id) =>
          setQueue((current) => current.filter((entry) => entry.id !== id))
        }
        onSteerQueue={(id) => {
          const item = queue.find((entry) => entry.id === id)
          setQueue((current) => current.filter((entry) => entry.id !== id))
          if (item) setLastSubmitSummary(`已插话：${item.text}`)
        }}
        progress={
          <AgentProgress
            className="w-full rounded-2xl"
            paused
            steps={["收紧空闲连接回收", "补上获取超时"]}
          />
        }
        takeover={takeover}
        attachments={attachments}
        onRemoveAttachment={(id) =>
          setAttachments((prev) => prev.filter((a) => a.id !== id))
        }
        onAddAttachment={() => simulateUpload()}
        mcpServers={mcpServers}
        onToggleMcpServer={(id, enabled) =>
          setMcpServers((prev) =>
            prev.map((s) => (s.id === id ? { ...s, enabled } : s))
          )
        }
        defaultReferences={[DEFAULT_TRIGGER_SUGGESTIONS[0]]}
        permission={permission}
        onPermissionChange={setPermission}
        modelId={modelId}
        onModelChange={setModelId}
        effort={effort}
        onEffortChange={setEffort}
        onSubmit={(payload) => {
          setStatus("streaming")
          setLastSubmitSummary(
            `已发送 [${payload.permission.toUpperCase()} · ${payload.modelId} · Effort=${EFFORT_LEVELS[payload.effort]}] 引用 ${payload.references.length} 项：${payload.text || "(仅附件/引用)"}`
          )
        }}
        onStop={() => setStatus("idle")}
      />

      <div className="flex flex-wrap items-center gap-1.5">
        <Button variant="outline" size="xs" onClick={simulateUpload}>
          模拟上传
        </Button>
        <Button
          variant="outline"
          size="xs"
          onClick={() => setContextPct((p) => (p >= 80 ? 57 : 86))}
        >
          水位: {contextPct}%
        </Button>
        <Button
          variant="outline"
          size="xs"
          onClick={() => setStatus((s) => (s === "idle" ? "streaming" : "idle"))}
        >
          {status === "streaming" ? "流式生成中" : "空闲待命"}
        </Button>
        <Button
          variant={takeoverKind === "approval" ? "secondary" : "outline"}
          size="xs"
          onClick={() =>
            setTakeoverKind((current) => (current === "approval" ? null : "approval"))
          }
        >
          批准接管
        </Button>
        <Button
          variant={takeoverKind === "question" ? "secondary" : "outline"}
          size="xs"
          onClick={() =>
            setTakeoverKind((current) => (current === "question" ? null : "question"))
          }
        >
          提问接管
        </Button>
        <Button
          variant={takeoverKind === "plan" ? "secondary" : "outline"}
          size="xs"
          onClick={() =>
            setTakeoverKind((current) => (current === "plan" ? null : "plan"))
          }
        >
          计划接管
        </Button>
        <Button
          variant={takeoverKind === "contested" ? "secondary" : "outline"}
          size="xs"
          onClick={() =>
            setTakeoverKind((current) => (current === "contested" ? null : "contested"))
          }
        >
          三者同时，座位给计划
        </Button>
      </div>

      {lastSubmitSummary && (
        <div className="rounded-xl border bg-muted/40 px-3 py-2 font-mono text-xs text-muted-foreground">
          {lastSubmitSummary}
        </div>
      )}
    </div>
  )
}

function AgentCreatorInteractive() {
  const [agent, setAgent] = React.useState(INITIAL_AGENTS[0])
  return (
    <div className="mx-auto h-[620px] w-full max-w-[356px]">
      <AgentCreator agent={agent} onChange={setAgent} />
    </div>
  )
}

const SCREEN_ENTRIES: ShowcaseEntry[] = [
  {
    id: "block-create-card-schemes",
    group: "L2 · 工作台屏幕",
    navTitle: "新建卡片方案",
    title: "新建卡片两套方案 (Create Card)",
    badge: "方案",
    sourceOrigin: "custom-block",
    registryName: "block-create-card-schemes",
    sourcePath: "registry-web/registry/blocks/agent-ui/screens/create-card-schemes.tsx",
    description:
      "两种新建共用一条描边圆点步骤。点标题可以跳步，下面换的是这一步的卡片。",
    keywords:
      "create card survey questionnaire wizard deck 新建 调研 问卷 向导 画布",
    usageSnippet: `import { CreateCardSchemes } from "@/components/blocks/agent-ui/screens/create-card-schemes"

<CreateCardSchemes />`,
    render: () => <CreateCardSchemes />,
  },
  {
    id: "block-settings-modal",
    group: "L2 · 工作台屏幕",
    navTitle: "设置",
    title: "设置窗 (Settings Modal)",
    badge: "屏幕",
    sourceOrigin: "custom-block",
    registryName: "block-settings-modal",
    sourcePath: "registry-web/registry/blocks/agent-ui/screens/settings-modal.tsx",
    description: "左侧分组导航，右侧换页面。改资料后底部会短暂显示已保存。",
    keywords: "settings modal profile appearance billing 设置 资料 外观 账单",
    usageSnippet: `import { SettingsModal } from "@/components/blocks/agent-ui/screens/settings-modal"

<SettingsModal embedded />`,
    render: () => <SettingsModal embedded />,
  },
  {
    id: "block-upload-documents",
    group: "L2 · 工作台屏幕",
    navTitle: "上传文档",
    title: "上传文档 (Upload Documents)",
    badge: "屏幕",
    sourceOrigin: "custom-block",
    registryName: "block-upload-documents",
    sourcePath: "registry-web/registry/blocks/agent-ui/screens/upload-documents.tsx",
    description: "复用已有的 file-upload 拖放区，再加上客户和备注后归档。",
    keywords: "upload documents dropzone files 上传 文档 拖放",
    usageSnippet: `import { UploadDocuments } from "@/components/blocks/agent-ui/screens/upload-documents"

<UploadDocuments />`,
    render: () => <UploadDocuments />,
  },
  {
    id: "block-sign-in-showcase",
    group: "L2 · 工作台屏幕",
    navTitle: "登录展示",
    title: "登录展示 (Sign-in Showcase)",
    badge: "屏幕",
    sourceOrigin: "custom-block",
    registryName: "block-sign-in-showcase",
    sourcePath: "registry-web/registry/blocks/agent-ui/screens/sign-in-showcase.tsx",
    description: "登录页旁的四幕循环。减弱动效时停在当前一幕，圆点仍可切换。",
    keywords: "sign in showcase login scenes 登录 展示 动画",
    usageSnippet: `import { SignInShowcase } from "@/components/blocks/agent-ui/screens/sign-in-showcase"

<SignInShowcase />`,
    render: () => <SignInShowcase />,
  },
]

const TEX_MAIN = String.raw`\documentclass{article}
\usepackage{amsmath}
\usepackage{booktabs}
\begin{document}
\title{剪切层模态}
\author{林知夏}
\date{2026}
\maketitle

\begin{abstract}
正文以 \texttt{.tex} 为唯一事实源。
\end{abstract}

\section{控制方程}
密度 $\rho$ 满足
\begin{equation}
\frac{\partial \rho}{\partial t}+\nabla\cdot(\rho u)=0
\label{eq:mass}
\end{equation}

\input{sections/method}

\begin{tabular}{ll}
\toprule
格式 & 误差 \\
\midrule
基线 & 0.12 \\
紧致 & 0.04 \\
\bottomrule
\end{tabular}

\begin{figure}
\includegraphics{figures/shear.pdf}
\caption{平均速度剖面}
\end{figure}

\begin{algorithmic}
\State $x \gets 0$
\end{algorithmic}
\end{document}
`

const TEX_METHOD = String.raw`\section{数值格式}
采用紧致差分，并与式 \ref{eq:mass} 对照。

\begin{itemize}
\item 基线格式
\item 紧致格式
\end{itemize}
`

function TexVisualDemo() {
  const [files, setFiles] = React.useState<Record<string, string>>({
    "main.tex": TEX_MAIN,
    "sections/method.tex": TEX_METHOD,
  })
  return (
    <TexVisualEditor
      path="main.tex"
      source={files["main.tex"] ?? ""}
      files={files}
      onChange={(next) => setFiles((current) => ({ ...current, "main.tex": next }))}
      onChangeFile={(file, next) => setFiles((current) => ({ ...current, [file]: next }))}
    />
  )
}

function AuthCardInteractive() {
  const [mode, setMode] = React.useState<AuthMode>("signin")
  const [layout, setLayout] = React.useState<AuthLayout>("stacked")
  const [note, setNote] = React.useState("提交表单，或换一种登录方式")

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            ["signin", "登录"],
            ["signup", "注册"],
            ["verify", "验证码"],
          ] as const
        ).map(([value, label]) => (
          <Button
            key={value}
            size="sm"
            variant={mode === value ? "secondary" : "outline"}
            onClick={() => setMode(value)}
          >
            {label}
          </Button>
        ))}
        {(
          [
            ["stacked", "通栏"],
            ["inline", "图标"],
            ["grid", "等分"],
          ] as const
        ).map(([value, label]) => (
          <Button
            key={value}
            size="sm"
            variant={layout === value ? "secondary" : "ghost"}
            onClick={() => setLayout(value)}
          >
            {label}
          </Button>
        ))}
        <span className="text-xs text-muted-foreground">{note}</span>
      </div>
      <AuthCard
        mode={mode}
        layout={layout}
        email="ada@studio.dev"
        headingLevel={2}
        confirmPassword={mode === "signup"}
        centered={mode === "verify"}
        media={
          <AuthMediaCarousel
            slides={[
              { label: "Studio 靛蓝", className: "bg-primary/20" },
              { label: "Caffeine 暖咖", className: "bg-warning/25" },
              { label: "Mono 冷银", className: "bg-foreground/10" },
            ]}
          />
        }
        onSubmit={() =>
          setNote(mode === "verify" ? "已提交验证码" : mode === "signup" ? "已提交注册" : "已提交登录")
        }
        onComplete={() => setNote("验证码已填满")}
        onResend={() => setNote("已重新发送验证码")}
        onForgot={() => setNote("前往重置密码")}
        onProvider={(provider) => setNote(`准备使用 ${provider} 继续`)}
        onSwitch={() => setMode((current) => (current === "signin" ? "signup" : "signin"))}
      />
    </div>
  )
}

function TakeoverCardsDemo() {
  return (
    <div className="mx-auto flex w-full max-w-[748px] flex-col gap-6 py-2">
      <ApprovalPanel
        title="执行鉴权连接池回归测试"
        summary="将在本地运行 pnpm test，可能写入测试缓存。"
        detail="pnpm --filter auth-service test session-pool.test.ts"
      />
      <QuestionPanel
        questions={[
          {
            id: "timeout",
            prompt: "获取连接超时设为多少？",
            allowCustom: true,
            options: [
              { id: "1s", label: "1 秒", description: "失败更快，适合交互请求。" },
              { id: "3s", label: "3 秒", description: "和 Tarn 的默认建议一致。" },
            ],
          },
          {
            id: "scope",
            prompt: "这次改动应用到哪些环境？",
            multiple: true,
            options: [
              { id: "dev", label: "开发" },
              { id: "staging", label: "预发" },
            ],
          },
        ]}
      />
      <PlanReviewPanel
        title="为连接池补上获取超时"
        description="在 session.ts 增加 acquireTimeoutMillis: 3_000，并把空闲回收从 30 秒收紧到 15 秒。批准后才会改文件。"
      />
    </div>
  )
}

export const COMPOUND_BLOCK_ENTRIES: ShowcaseEntry[] = [
  {
    id: "block-kpi-row",
    group: "L2 · 智能体复合块",
    navTitle: "KPI 指标行",
    title: "KPI 指标行 (KPI Row)",
    badge: "统计总览",
    sourceOrigin: "custom-block",
    registryName: "block-kpi-row",
    sourcePath: "registry-web/registry/blocks/dashboard/kpi-row.tsx",
    description:
      "统计页第一屏的四格指标：数值续滚、环比角标与趋势折线；容器查询自动分成 1/2/4 栏，带标题槽、加载骨架与空态。",
    keywords:
      "kpi metric stats tokens cost cache quota 指标 统计 token 成本 配额 趋势",
    usageSnippet: `import { KpiRow } from "@/components/blocks/dashboard/kpi-row"

<KpiRow
  label="用量总览"
  items={[
    { id: "tokens", label: "Tokens", value: 1284000, format: "compact", delta: 0.14, series: [18, 24, 30, 27, 36] },
  ]}
/>`,
    render: () => <KpiRowDemo />,
  },
  {
    id: "block-funnel-chart-card",
    group: "L2 · 智能体复合块",
    navTitle: "转化漏斗卡",
    title: "转化漏斗卡 (Funnel Chart Card)",
    badge: "BoardUI 移植",
    sourceOrigin: "custom-block",
    registryName: "block-funnel-chart-card",
    sourcePath: "registry-web/registry/blocks/dashboard/funnel-chart-card.tsx",
    description:
      "横向流转漏斗：每阶段一列色带按比例收口，S 曲线与直线两种形态，带比例药丸、悬浮联动读数、周期下拉与单色模式，空态齐备。",
    keywords: "funnel chart conversion stage dropoff 漏斗 转化 阶段 流失 图表",
    usageSnippet: `import { FunnelChartCard } from "@/components/blocks/dashboard/funnel-chart-card"

<FunnelChartCard
  title="转化漏斗"
  stages={[
    { label: "打开链接", value: 197 },
    { label: "开始填写", value: 110 },
    { label: "完成提交", value: 77 },
  ]}
  delta={0.052}
/>`,
    render: () => <FunnelChartCard className="mx-auto w-full max-w-xl" />,
  },
  {
    id: "block-investigation-panel",
    group: "L2 · 智能体复合块",
    navTitle: "调查与追踪面板",
    title: "调查与追踪面板 (Investigation Panel)",
    sourceOrigin: "custom-block",
    registryName: "block-investigation-panel",
    sourcePath: "registry-web/registry/blocks/agent-ui/investigation-panel.tsx",
    description: "受控检索、指标、操作与详情。宽容器并排，窄容器上下排列。",
    keywords: "investigation trace search diagnostics 调查 追踪 诊断",
    usageSnippet: `import { InvestigationPanel } from "@/components/blocks/agent-ui/investigation-panel"

<InvestigationPanel title="调查记录" query={query} onQueryChange={setQuery}
  items={results} selectedId={selectedId} onSelect={selectRecord} details={details} />`,
    render: () => <InvestigationPanelDemo />,
  },
  {
    id: "block-research-question-canvas",
    group: "L2 · 智能体复合块",
    navTitle: "科学问题演进画布",
    title: "科学问题演进画布 (Research Question Canvas)",
    badge: "科研画布",
    sourceOrigin: "custom-block",
    registryName: "block-research-question-canvas",
    sourcePath: "registry-web/registry/blocks/agent-ui/research-canvas/research-question-canvas.tsx",
    description:
      "双视图胶囊（对话无顶岛 / 画布有小准总秘书）、完全展开与问题骨架双档、三栏纵向版本演进轨道、课题规矩左翼、虚线框选合成与产物溯源光环、刷新上下文临时对话及零顶栏工作台抽屉。",
    keywords:
      "research canvas question evolution track skeleton marquee ephemeral chat 科研画布 科学问题 演进轨道 框选 临时对话",
    usageSnippet: `import { ResearchQuestionCanvas } from "@/components/blocks/agent-ui/research-canvas/research-question-canvas"

<ResearchQuestionCanvas defaultDisplayMode="expanded" className="h-[720px]" />`,
    render: () => <ResearchQuestionCanvas className="h-[720px]" />,
  },
  {
    id: "block-research-agent-hub", group: "L2 · 智能体复合块", navTitle: "我的团队", title: "科研团队配置", sourceOrigin: "custom-block",
    registryName: "block-research-agent-hub", sourcePath: "registry-web/registry/blocks/agent-ui/research-workbench/research-agent-hub.tsx",
    description: "配置成员提示词、技能包及插件权限。", keywords: "research agents team preset 团队 智能体 权限",
    usageSnippet: `<ResearchAgentHub {...hubProps} />`, render: () => <TeamHubDemo />,
  },
  {
    id: "block-auth-card",
    group: "L2 · 智能体复合块",
    navTitle: "登录注册验证卡",
    title: "登录 / 注册 / 验证码卡 (Auth Card)",
    badge: "BoardUI 移植",
    sourceOrigin: "custom-block",
    registryName: "block-auth-card",
    sourcePath: "registry-web/registry/blocks/agent-ui/auth-card.tsx",
    description:
      "邮箱登录、注册与验证码三态，社交按钮可在通栏、图标和等分之间切换。传入 media 后在容器宽度足够时变成左右分栏，560px 与 375px 只保留表单。",
    keywords: "auth card login signup otp social 登录 注册 验证码 社交",
    usageSnippet: `import { AuthCard, AuthMediaCarousel } from "@/components/blocks/agent-ui/auth-card"

<AuthCard
  mode="signin"
  onSubmit={(data) => signIn(data)}
  onProvider={(provider) => oauth(provider)}
  media={<AuthMediaCarousel slides={[{ label: "Studio", className: "bg-primary/20" }]} />}
/>`,
    render: () => <AuthCardInteractive />,
  },
  {
    id: "block-tex-visual",
    group: "L2 · 文献阅读与写作",
    navTitle: "可视化 TeX",
    title: "可视化 TeX 编辑",
    badge: "文献",
    sourceOrigin: "custom-block",
    registryName: "block-tex-visual-editor",
    sourcePath: "registry-web/registry/blocks/agent-ui/tex-visual-editor.tsx",
    description:
      "光标落在题名、正文和列表上就能改，公式点进去即写回，离开后仍是排好的式子。纸面和源码是同一份字符串。未知环境留在源码岛。传入 files 才展开子文件。",
    keywords: "latex tex katex equation paper visual editor 公式 论文 可视化",
    usageSnippet: `import { TexVisualEditor } from "@/components/blocks/agent-ui/tex-visual-editor"

<TexVisualEditor
  path="main.tex"
  source={tex}
  files={files}
  onChange={setTex}
  onChangeFile={(file, next) => updateFile(file, next)}
/>`,
    render: () => <TexVisualDemo />,
  },
  {
    id: "block-paper-detail-drawer",
    group: "L2 · 文献阅读与写作",
    navTitle: "论文详情抽屉",
    title: "论文详情抽屉 (右侧贴边)",
    badge: "文献",
    sourceOrigin: "custom-block",
    registryName: "block-paper-detail-drawer",
    sourcePath: "registry-web/registry/blocks/agent-ui/paper-detail-drawer.tsx",
    description:
      "贴右缘、无遮罩、无圆角。题录可改，四步管线，期刊、引用、笔记、附件和标签都在抽屉里。点外部或按 Esc 收起；引文弹层开着时 Esc 先关弹层。左侧滚轮仍滚动列表。",
    keywords:
      "paper detail drawer literature citation notes tags 论文 详情 抽屉 引用 笔记 标签",
    usageSnippet: `import { PaperDetailDrawer } from "@/components/blocks/agent-ui/paper-detail-drawer"

<div className="relative h-[720px]">
  <PaperDetailDrawer
    open={open}
    onOpenChange={setOpen}
    paper={paper}
    onTitleChange={setTitle}
  />
</div>`,
    render: () => <PaperDetailDrawerDemo />,
  },
  ...SCREEN_ENTRIES,
  {
    id: "block-agent-workspace",
    group: "L2 · 智能体复合块",
    navTitle: "Agent 工作台模板",
    title: "Agent 工作台模板 (Agents + Dashboard)",
    badge: "旗舰拼装",
    sourceOrigin: "custom-block",
    registryName: "block-agent-workspace",
    sourcePath: "registry-web/registry/blocks/agent-ui/workspace/agent-workspace.tsx",
    description:
      "用本库外壳拼出智能体首页和仪表盘。对话流是 AgentChatThread，输入舱是旗舰 ComposerPanel：@ / 技能、模型与权限、最近对话、记忆和仪表盘卡片都可以点。",
    keywords:
      "agent workspace template dashboard composer chat thread 工作台 模板 仪表盘 对话流 输入舱",
    usageSnippet: `import { AgentWorkspace } from "@/components/blocks/agent-ui/workspace/agent-workspace"
import { AgentChatThread } from "@/components/blocks/agent-ui/agent-chat-thread"
import { ComposerPanel } from "@/components/blocks/agent-ui/composer-panel"

<AgentWorkspace
  composer={
    <ComposerPanel
      value={draft}
      onValueChange={setDraft}
      onSubmit={send}
    />
  }
  thread={<AgentChatThread messages={messages} />}
  conversationTitle={title}
  onOpenChat={openChat}
/>`,
    render: () => <AgentTemplate />,
  },
  {
    id: "block-research-reading",
    group: "L2 · 智能体复合块",
    navTitle: "对象阅读",
    title: "对象阅读 · 可核对的选段与原文",
    badge: "工作台",
    sourceOrigin: "custom-block",
    registryName: "block-research-reading",
    sourcePath: "registry-web/registry/blocks/agent-ui/research-workbench/research-reading.tsx",
    description: "方向键切换页签，检查样本列头，在正文中选择文字或点开不同位置的同一条引文。仅使用本地演示数据。",
    keywords: "research reading object detail evidence tabs 对象 阅读 选段 证据",
    usageSnippet: `import { StageTabs } from "@/components/blocks/agent-ui/research-workbench/research-reading"

<StageTabs label="实验内容" panelId={panelId} value={stage} options={stages} onChange={setStage} />`,
    render: () => <ResearchReadingDemo />,
  },
  {
    id: "block-research-onboarding",
    group: "L2 · 智能体复合块",
    navTitle: "科研首启引导",
    title: "科研首启引导 · 研究者画像与逐项设置",
    badge: "首启",
    sourceOrigin: "custom-block",
    registryName: "block-research-onboarding",
    sourcePath: "registry-web/registry/blocks/agent-ui/research-workbench/research-onboarding.tsx",
    description: "连接应用面板中的八张研究者画像问答卡。逐题保存草稿，确认后在原位选择模型和偏好。",
    keywords: "onboarding connect-app-dialog 科研 首启 引导 画像 问答卡 偏好",
    usageSnippet: `import { ResearchSetup } from "@/components/blocks/agent-ui/research-workbench/research-onboarding"

<ResearchSetup setup={setup} />`,
    render: () => <div className="h-[42rem] w-full"><FirstRunDemo /></div>,
  },
  {
    id: "block-research-first-run-flow",
    group: "L2 · 智能体复合块",
    navTitle: "四阶段首启流",
    title: "四阶段统一首启流 · SideRays 光束背景与固定视口模态框",
    badge: "首启 v2",
    sourceOrigin: "custom-block",
    registryName: "block-research-first-run-flow",
    sourcePath: "registry-web/registry/blocks/agent-ui/research-workbench/research-first-run-flow.tsx",
    description:
      "暗色 SideRays 体积光束背景上的聚焦玻璃模态壳：无框悬浮分段进度条与左侧竖向进度柱，串联七帧滚播缩略图、AuthCard 登录与原地校验保存配置、八题研究者画像以及新建第一个课题。",
    keywords: "first-run onboarding side-rays stepper progress carousel 科研 首启 光束 引导",
    usageSnippet: `import { ResearchFirstRunModal } from "@/components/blocks/agent-ui/research-workbench/research-first-run-flow"

<ResearchFirstRunModal setup={setup} onCreateTopic={createTopic} />`,
    render: () => <div className="h-[46rem] w-full"><FirstRunDemo /></div>,
  },
  {
    id: "block-research-workbench",
    group: "L2 · 智能体复合块",
    navTitle: "科研工作台模板",
    title: "科研工作台模板 (课题 · 对话 · 画布)",
    badge: "旗舰拼装",
    sourceOrigin: "custom-block",
    registryName: "block-research-workbench",
    sourcePath: "registry-web/registry/blocks/agent-ui/research-workbench/research-workbench.tsx",
    description:
      "在多课题总览中查看关联对象，在单课题画布中预览外部引用、共享对象和导出交付物。对话使用演示数据。",
    keywords: "research workbench science canvas detail 科研 工作台 课题 画布 详情",
    usageSnippet: `import { ResearchWorkbench } from "@/components/blocks/agent-ui/research-workbench/research-workbench"
import { ComposerPanel } from "@/components/blocks/agent-ui/composer-panel"
import { AgentChatThread } from "@/components/blocks/agent-ui/agent-chat-thread"

<ResearchWorkbench composer={<ComposerPanel />} thread={<AgentChatThread messages={[]} />} />`,
    render: () => <ResearchWorkbenchDemo />,
  },
  {
    id: "block-topic-create-wizard",
    group: "L2 · 智能体复合块",
    navTitle: "新建课题",
    title: "新建课题 · 选择来源与核对问题卡",
    sourceOrigin: "custom-block",
    registryName: "block-topic-create-wizard",
    sourcePath: "registry-web/registry/blocks/agent-ui/topic-create-wizard/topic-create-wizard.tsx",
    description: "从空表单开始，选择已有会话后可仅关联或整理问题卡。预览只使用示例数据。",
    keywords: "topic session wizard 课题 来源 整理 会话",
    usageSnippet: `import { TopicCreateWizard } from "@/components/blocks/agent-ui/topic-create-wizard/topic-create-wizard"

<TopicCreateWizard open={open} onOpenChange={setOpen} draft={draft}
  onDraftChange={setDraft} sessions={selected} onOrganize={organize}
  onSaveOnly={saveLinks} onSave={confirmQuestion} />`,
    render: () => <TopicCreateWizardDemo />,
  },
  {
    id: "block-composer-takeovers",
    group: "L2 · 智能体复合块",
    navTitle: "弹出接管",
    title: "弹出接管 · 批准 / 提问 / 计划",
    badge: "接管",
    sourceOrigin: "custom-block",
    registryName: "approval-panel",
    sourcePath: "registry-web/registry/ui/approval-panel.tsx",
    description:
      "三类弹出卡换下输入条，而不是盖在输入框里。批准卡有警告条和右对齐决策；提问卡一次一题，带序号选项和页码；计划卡用同一条警告带，只留讨论和批准。",
    keywords: "approval question plan takeover composer 批准 提问 计划 接管",
    usageSnippet: `import { ApprovalPanel } from "@/components/ui/approval-panel"
import { QuestionPanel } from "@/components/ui/question-panel"
import { PlanReviewPanel } from "@/components/ui/plan-review-panel"`,
    render: () => <TakeoverCardsDemo />,
  },
  {
    id: "block-agent-chat-thread",
    group: "L2 · 智能体复合块",
    navTitle: "DSH 对话骨架",
    title: "DSH 对话骨架 · 748px 窄列 (Agent Chat Thread)",
    badge: "核心新块",
    sourceOrigin: "custom-block",
    registryName: "block-agent-chat-thread",
    sourcePath: "registry-web/registry/blocks/agent-ui/agent-chat-thread.tsx",
    description:
      "748px 居中列：历史回合收成 Worked，最新回合平铺。过程是 24px 组头，里面有思考行、弧形任务树和按工具名分发的单行工具；答案、交付物和动作行留在组外。",
    keywords:
      "dsh conversation column worked think tool-call task-list 对话流 窄列 回合 任务树",
    usageSnippet: `import { AgentChatThread } from "@/components/blocks/agent-ui/agent-chat-thread"

<AgentChatThread
  messages={messages}
  onToolDecision={(messageId, toolCallId, decision) => {
    resolveToolApproval(messageId, toolCallId, decision)
  }}
  onRegenerate={(messageId) => retryTurn(messageId)}
/>`,
    render: () => <DshSkeletonThread />,
  },
  {
    id: "block-composer-panel",
    group: "L2 · 智能体复合块",
    navTitle: "旗舰 AI 对话输入舱",
    title: "旗舰级双层 AI 对话输入舱 (Composer Panel)",
    badge: "核心新块",
    sourceOrigin: "custom-block",
    registryName: "block-composer-panel",
    sourcePath: "registry-web/registry/blocks/agent-ui/composer-panel.tsx",
    description:
      "首页保留工作区耳标。对话中收起耳标，上下文环与发送按钮同行。任务进度用 Agent Progress，排在输入舱上方。上传中的附件用星光描边。另有 @ / 菜单、MCP、权限、模型与 Effort。",
    keywords:
      "composer panel prompt input ai chat model picker effort mcp permission attachment 输入框 对话舱 模型选择 权限 附件",
    usageSnippet: `import { AgentProgress } from "@/components/blocks/agent-ui/agent-progress"
import { ComposerPanel } from "@/components/blocks/agent-ui/composer-panel"

<ComposerPanel
  progress={<AgentProgress className="w-full rounded-2xl" steps={["收紧空闲连接回收", "补上获取超时"]} />}
  value={draft}
  onValueChange={setDraft}
  status={isStreaming ? "streaming" : "idle"}
  contextPercent={57}
  attachments={files}
  onSubmit={({ text, references, permission, modelId, effort }) => {
    runAgentTurn({ text, references, permission, modelId, effort })
  }}
  onStop={abortTurn}
/>`,
    render: () => <ComposerPanelInteractive />,
  },
  {
    id: "block-ai-profile",
    group: "L2 · 智能体复合块",
    navTitle: "AI 贡献档案模板",
    title: "AI 贡献档案页 (AI Profile Template)",
    badge: "BoardUI Pro",
    sourceOrigin: "custom-block",
    registryName: "block-ai-profile-shell",
    sourcePath: "registry-web/registry/blocks/agent-ui/ai-profile/ai-profile-shell.tsx",
    description:
      "完整 Pro 模板：封面活动热力图 + 30 天 Agent 柱状图 + Token 趋势折线 + 侧边导航，全部数据由 Props/数据模块驱动。",
    keywords: "ai profile template dashboard chart contribution 贡献 档案 模板 图表",
    usageSnippet: `import { AiProfileShell } from "@/components/blocks/agent-ui/ai-profile/ai-profile-shell"

<AiProfileShell contained />`,
    render: () => (
      <div className="mx-auto w-full max-w-5xl">
        <AiProfileShell contained />
      </div>
    ),
  },
  {
    id: "block-agent-creator",
    group: "L2 · 智能体复合块",
    navTitle: "智能体形象编辑器",
    title: "智能体创建与形象编辑器 (Agent Creator)",
    badge: "BoardUI 移植",
    sourceOrigin: "custom-block",
    registryName: "block-agent-editor",
    sourcePath: "registry-web/registry/blocks/agent-ui/agent-creator/agent-editor.tsx",
    description:
      "受控侧边栏编辑器：程序化头像、表情与形状选择器、自定义主题色、档案字段与语音偏好，已剥离全部上游商业埋点代码。",
    keywords: "agent creator avatar editor persona voice 智能体 形象 编辑 头像",
    usageSnippet: `import { AgentCreator } from "@/components/blocks/agent-ui/agent-creator/agent-editor"
import { INITIAL_AGENTS } from "@/components/blocks/agent-ui/agent-creator/data"

const [agent, setAgent] = useState(INITIAL_AGENTS[0])
<AgentCreator agent={agent} onChange={setAgent} />`,
    render: () => <AgentCreatorInteractive />,
  },
  {
    id: "block-agent-limits-card",
    group: "L2 · 智能体复合块",
    navTitle: "上下文与配额看板",
    title: "上下文窗口与用量限额卡 (Agent Limits Card)",
    badge: "BoardUI 移植",
    sourceOrigin: "custom-block",
    registryName: "block-agent-limits-card",
    sourcePath: "registry-web/registry/blocks/agent-ui/agent-limits-card.tsx",
    description:
      "上下文窗口分段占用条 + 可折叠 Token 明细 + 多档滚动限额与重置时间，全部数值由数据 Props 驱动。",
    keywords: "context window token limits usage plan 上下文 配额 用量 限额",
    usageSnippet: `import { AgentLimitsCard } from "@/components/blocks/agent-ui/agent-limits-card"

<AgentLimitsCard
  context={{ max: 1_000_000, segments: [{ label: "Messages", tokens: 520_000 }] }}
  plan="Max (5x)"
  planHref="/settings/plan"
/>`,
    render: () => (
      <div className="mx-auto w-full max-w-[420px]">
        <AgentLimitsCard />
      </div>
    ),
  },
  {
    id: "block-agent-progress",
    group: "L2 · 智能体复合块",
    navTitle: "多步任务进度",
    title: "可折叠智能体任务进度 (Agent Progress)",
    badge: "BoardUI 移植",
    sourceOrigin: "custom-block",
    registryName: "block-agent-progress",
    sourcePath: "registry-web/registry/blocks/agent-ui/agent-progress.tsx",
    description:
      "多步任务状态的折叠式进度面板，活动/待办/完成三态带入场动效，支持暂停冻结与完成后回调，全量 reduced-motion 兜底。",
    keywords: "agent progress steps task 多步 进度 任务 状态",
    usageSnippet: `import { AgentProgress } from "@/components/blocks/agent-ui/agent-progress"

<AgentProgress
  steps={["解析需求", "生成组件", "无障碍检查"]}
  onFinished={() => sendAgentResponse()}
/>`,
    render: () => (
      <div className="mx-auto w-full max-w-[420px]">
        <AgentProgress paused />
      </div>
    ),
  },
]
