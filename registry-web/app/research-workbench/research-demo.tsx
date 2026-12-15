"use client"

import * as React from "react"
import { TeamHubDemo } from "./team-hub-demo"

import {
  AgentChatThread,
  type AgentThreadMessage,
  type CitationAnchorItem,
  type AgentChildSession,
  type TurnDeliverableItem,
} from "@/registry/blocks/agent-ui/agent-chat-thread"
import {
  ComposerModelPicker,
  ComposerPanel,
} from "@/registry/blocks/agent-ui/composer-panel"
import type { ToolCallDecision } from "@/registry/ui/tool-call-card"
import { useMotionConfig } from "@/registry/hooks/use-motion-config"
import { useThemeConfig } from "@/registry/hooks/use-theme-config"
import { cn } from "@/registry/lib/utils"

import {
  DEMO_AGENTS,
  DEMO_USER_NAME,
  DEMO_USER_ROLE,
  DEMO_EDGES,
  DEMO_QUICK_ACTIONS,
  DEMO_INSPIRATIONS,
  DEMO_MATERIALS,
  DEMO_GLOSSARY_TERMS,
  DEMO_PAPERS,
  DEMO_EXPERIMENTS,
  DEMO_TEXT_MATERIALS,
  DEMO_RETRIEVAL,
  DEMO_MODULES,
  DEMO_SKILL_ITEMS,
  DEMO_CHECKS,
  DEMO_DOSSIER_HEADLINE,
  DEMO_DOSSIER_INTERESTS,
  DEMO_WORKSPACE_ENTRIES,
  DEMO_WORKSPACE_DEGRADED,
  DEMO_DETAIL_TABS,
  DEMO_DOSSIER_METRICS,
  DEMO_GRAPH_NODES,
  DEMO_LINK_PAPER,
  DEMO_RUNNING_AGENT_IDS,
  DEMO_TOPICS,
} from "./research-demo-data"
import { splitFileLocation } from "@/registry/blocks/agent-ui/research-workbench/document-source"
import {
  PROFILE_CARDS,
  profileItems,
} from "@/registry/blocks/agent-ui/research-workbench/research-first-run-flow"
import type { FirstRunTopicDraft } from "@/registry/blocks/agent-ui/research-workbench/research-first-run-data"
import { ResearchWorkbench } from "@/registry/blocks/agent-ui/research-workbench/research-workbench"
import { createDemoDocumentReader } from "@/app/research-workbench/demo-documents"
import { focusPaperTab, upsertDetailTab } from "@/registry/blocks/agent-ui/research-workbench/research-types"
import type {
  ProfileExtras,
  ResearchDetailGuide,
  ResearchDetailTab,
  ResearchFirstRun,
  ResearchGraphNode,
  ResearchProfileAnswers,
  ResearchScreen,
  ResearchSessionLineage,
  ResearchTopic,
} from "@/registry/blocks/agent-ui/research-workbench/research-types"
import {
  DEMO_OBJECTS,
  toDetailTab,
  type DemoObjectId,
} from "./reading-demo-catalog"
import { ObjectDetailStage } from "./object-detail-stage"

/** 演示：插件经贡献点注册的「开始」入口（完整 7 类对象详情面板 + 文献精读/检索）。 */
const SUPERVISOR_SESSION = "session-supervisor"
const LITERATURE_SESSION = "session-literature"
const documentReader = createDemoDocumentReader()
const GALLERY_BASE = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/$/, "")
const ONBOARDING_MEDIA_BASE = `${GALLERY_BASE}/gallery/onboarding`

const FIRST_RUN_MODEL_OPTIONS = ["V4 Flash", "V4 Pro"].map((name) => ({
  id: name,
  label: `DeepSeek · ${name}`,
}))
const FIRST_RUN_PROVIDERS = [
  {
    id: "deepseek-official",
    name: "DeepSeek",
    models: FIRST_RUN_MODEL_OPTIONS.map(({ id }) => ({
      id,
      name: id,
      reasoning: {
        efforts: [
          { id: "high", name: "高" },
          { id: "max", name: "最高" },
        ],
      },
    })),
  },
]

const previewFirstRunAssist: ResearchFirstRun["onAssist"] = async (input) => {
  if (input.kind === "polish") {
    const label = PROFILE_CARDS.find((card) => card.id === input.section)?.label ?? "回答"
    return { kind: "polish", bullets: [`我的${label}：${input.text.replace(/\s+/g, " ").slice(0, 48)}`] }
  }
  if (input.kind === "summary") {
    const notes = PROFILE_CARDS.flatMap((card) => {
      const items = profileItems(input.answers[card.id])
      return items.length ? [`${card.label}：${items.join(" / ").slice(0, 40)}`] : []
    })
    return { kind: "summary", summary: notes.join("\n") }
  }
  const examples = [
    { section: "collaboration", question: "遇到有争议的结论，你希望小准怎样呈现不同观点？" },
    { section: "knowledge", question: "学习新方法时，你最希望补足哪些基础知识？" },
  ]
  if (input.kind === "organize") {
    const additions: Record<string, string[]> = {}
    for (const row of input.followups) {
      const example = examples.find((item) => item.question === row.question)
      if (example) additions[example.section] = [row.answer.trim().slice(0, 120)]
    }
    return { kind: "organize", additions }
  }
  return { kind: "questions", questions: examples.map((item) => item.question) }
}

const DEMO_PLUGIN_GUIDES: ResearchDetailGuide[] = [
  {
    id: "survey-whale-1",
    kind: "survey",
    label: "文献调研 · 鲸吞全景",
    description: "领域地图、调研报告与 42 篇引文溯源表",
    iconName: "survey",
    order: 20,
  },
  {
    id: "idea-refine-1",
    kind: "idea",
    label: "科研构想 · 独立打磨",
    description: "构想推演、R2 质疑评审与证据链",
    iconName: "idea",
    order: 21,
  },
  {
    id: "exp-conf-1",
    kind: "experiment",
    label: "实验 · 验证性主实验",
    description: "结果与证据、方案、12 路运行终端监控",
    iconName: "file",
    order: 22,
  },
  {
    id: "tbl-main-1",
    kind: "dataset",
    label: "数据表 · 主结果对照",
    description: "多工况指标表、LaTeX 交付与溯源引用",
    iconName: "file",
    order: 23,
  },
  {
    id: "fig-live-1",
    kind: "chart",
    label: "科学图表 · Fig.2 精修",
    description: "图面预检、3 子板溯源与 Tavotto 精修页",
    iconName: "material",
    order: 24,
  },
  {
    id: "ds-clean-1",
    kind: "dataset",
    label: "数据集 · 边界层基准",
    description: "数据概览、质检报告与 18 个文件树",
    iconName: "files",
    order: 25,
  },
  {
    id: "ms-clean-1",
    kind: "manuscript",
    label: "论文手稿 · JFM 投稿稿",
    description: "规划/正文/核查/导出四组菜单与可视化 TeX",
    iconName: "file",
    order: 26,
  },
  {
    id: "lit:paper",
    kind: "paper",
    label: "论文精读",
    description: "资料卡，全文阅读可滚到解析稿的行",
    iconName: "paper",
    order: 28,
  },
  {
    id: "lit:search",
    kind: "paper-search",
    label: "检索与导入文献",
    description: "DOI、arXiv 或本地 PDF",
    iconName: "search",
    order: 30,
  },
]

function resolveDemoGuide(guide: ResearchDetailGuide): ResearchDetailTab | undefined {
  if (guide.id in DEMO_OBJECTS) {
    return toDetailTab(guide.id as DemoObjectId)
  }
  const preset = DEMO_DETAIL_TABS.find((tab) => tab.kind === guide.kind)
  if (preset !== undefined) return preset
  return {
    id: `plugin-${guide.id}`,
    kind: guide.kind,
    title: guide.label,
    address: `werden:${guide.kind}/`,
  }
}

function renderDemoPluginBody(tab: ResearchDetailTab): React.ReactNode | undefined {
  if (tab.kind !== "paper-search") return undefined
  return (
    <div className="flex flex-col gap-2 p-4 text-sm text-muted-foreground">
      <p>这是插件页签的演示占位。真实页面由文献子插件挂载。</p>
    </div>
  )
}

const DEMO_CITATIONS: Record<string, CitationAnchorItem> = {
  "anc-1": {
    id: "anc-1",
    index: 1,
    paperTitle: "Waverider leading-edge heating and L/D trade-off",
    authorsYear: "Anderson et al., 2024",
    shortName: "Zhang 2021",
    line: 8,
    page: 4,
    quote:
      "Increasing leading-edge radius from R = 0.5 mm to R = 2.0 mm at Mach 6 reduces peak stagnation heat flux by 41%, while inviscid-viscous L/D drops from 4.82 to 4.39 (-8.9%).",
    state: "verified",
    parseEngine: "mineru",
    precision: "block",
    address: DEMO_LINK_PAPER,
  },
  "anc-2": {
    id: "anc-2",
    index: 2,
    paperTitle: "Non-uniform bluntness optimization for hypersonic waveriders",
    authorsYear: "Chen & Liu, 2023",
    page: 7,
    quote:
      "Spanwise-graded leading-edge radius retains 96.4% of sharp-body L/D while satisfying the 1.2 MW/m² thermal limit at the symmetry plane.",
    state: "verified",
    parseEngine: "pdfjs",
    precision: "page",
    address: "werden:survey/tab-survey",
  },
  "anc-3": {
    id: "anc-3",
    index: 3,
    paperTitle: "Active transpiration cooling on blunted hypersonic intakes",
    authorsYear: "Santos et al., 2025",
    quote:
      "Abstract only: Transpiration cooling mass-flow budget under Mach 7 flight envelope requires full-text table verification.",
    state: "abstract_only",
    parseEngine: "abstract",
    precision: "text-only",
    address: "werden:survey/tab-survey",
  },
}

const DEMO_DELIVERABLES: TurnDeliverableItem[] = [
  {
    id: "deliv-survey-v2",
    kind: "survey",
    title: "乘波体前缘钝化气动热与升阻比权衡调研综述",
    summary: "已对齐 3 篇文献的前缘半径无量纲基准，附结论↔原文对照表。",
    version: 2,
    verifiedCount: 2,
    degradedReason: "1 条引文仅题录摘要（待补全文 PDF）",
    tabId: "tab-survey",
    address: "werden:survey/tab-survey",
  },
  {
    id: "deliv-paper-anderson",
    kind: "paper",
    title: "Waverider leading-edge heating (Anderson et al., 2024)",
    summary: "MinerU 版面精排已完成 · 共 12 页 · 第 4 页含核心实验对照曲线",
    verifiedCount: 1,
    tabId: "tab-paper",
    address: DEMO_LINK_PAPER,
  },
]

const SUPERVISOR_MESSAGES: AgentThreadMessage[] = [
  {
    id: "marker-sup",
    role: "marker",
    markerLabel: "课题主会话 · 演示记录",
    parts: [],
  },
  {
    id: "user-sup-1",
    role: "user",
    parts: [
      {
        type: "text",
        text: "乘波体前缘钝化之后，驻点热流能降多少、升阻比掉了多少？请派文献分身核对原文页码并整理综述。",
      },
    ],
  },
  {
    id: "assistant-sup-1",
    role: "assistant",
    authorLabel: "小准 · 课题总控",
    metricsLabel: "演示 · 协同 1 个专业分身 · 3 处证据锚点",
    citations: DEMO_CITATIONS,
    parts: [
      {
        type: "reasoning",
        id: "reason-sup-1",
        status: "done",
        duration: "0.6s",
        text: "该问题同时涉及气动热峰值下降幅度与升阻比损失比例。不同论文对前缘钝化半径 R 的无量纲基准不同，先派发「文献情报」分身拉取原文第 4 页与第 7 页定量表格，通过出处审计后再汇总。",
      },
      {
        type: "tool-call",
        id: "dispatch-lit-1",
        toolName: "subagent",
        status: "completed",
        title: "文献情报",
        command: "subagent preset=werden-literature task=heat-flux",
        output: "sess-literature-01",
        childSession: {
          parentSessionId: "sess-supervisor",
          childSessionId: "sess-literature-01",
          agentName: "文献情报",
          nodeTitle: "乘波体前缘热流文献调研",
        },
      },
      {
        type: "text",
        text: "综合文献分身核验的原文数据，前缘钝化对热防护与气动效率呈显著非线性权衡：\n\n1. **均匀钝化的热流收益与升阻比代价**：在 $Ma = 6$ 工况下，前缘半径由 $0.5\\text{ mm}$ 增至 $2.0\\text{ mm}$ 时，驻点热流峰值下降 **41%**，但粘性升阻比由 $4.82$ 降至 $4.39$（损失 **8.9%**）[[cite:anc-1]]。\n2. **展向非均匀钝化折中方案**：在对称面采用较大钝化半径并向翼尖平滑过渡，可在满足 $1.2\\text{ MW/m}^2$ 热流上限的同时保留锐前缘构型 **96.4%** 的升阻比[[cite:anc-2]]。\n3. **主动发汗冷却耦合潜力**：$Ma = 7$ 更高热流包线下的冷却工质流量预算目前仅有题录摘要线索，尚未获取全文表格，已按规范标为待补全文核实[[cite:anc-3]]。",
      },
      {
        type: "deliverables",
        id: "deliv-sup-1",
        items: DEMO_DELIVERABLES,
      },
    ],
  },
]

const LITERATURE_CHILD_MESSAGES: AgentThreadMessage[] = [
  {
    id: "marker-lit",
    role: "marker",
    markerLabel: "专业分身子会话 · 由「小准 · 课题总控」派发",
    parts: [],
  },
  {
    id: "user-lit-1",
    role: "user",
    parts: [
      {
        type: "text",
        text: "【总控派活】检索 Ma 6–7 乘波体前缘钝化半径对驻点热流与升阻比影响的定量数据，定位原文页码并执行出处审计。",
      },
    ],
  },
  {
    id: "assistant-lit-1",
    role: "assistant",
    authorLabel: "文献情报 · v4",
    metricsLabel: "演示 · 子会话执行轨迹",
    citations: DEMO_CITATIONS,
    parts: [
      {
        type: "tool-call",
        id: "lit-search-1",
        toolName: "literature_search",
        status: "completed",
        defaultOpen: true,
        searchQuery: "waverider blunted leading edge heat flux lift-to-drag ratio",
        literatureNote:
          "Semantic Scholar 匿名配额触发 429 限流，已改用 OpenAlex、Crossref 与 arXiv 去重。",
        literatureHits: [
          {
            paperId: "anderson-2024",
            title: "Waverider leading-edge heating and L/D trade-off",
            detail: "2024 · JSR",
          },
          {
            paperId: "chen-2023",
            title: "Non-uniform bluntness optimization for hypersonic waveriders",
            detail: "2023 · AST",
          },
          {
            paperId: "santos-2025",
            title: "Active transpiration cooling on blunted hypersonic intakes",
            detail: "2025 · AIAA",
          },
        ],
      },
      {
        type: "tool-call",
        id: "lit-parse-1",
        toolName: "literature_read",
        status: "completed",
        title: "Anderson_2024_JSR.pdf",
        literatureNote:
          "P.4 Table 2：R = 0.5 mm 时热流 2.05 MW/m²、升阻比 4.82；R = 2.0 mm 时热流降 41%，升阻比降 8.9%。",
      },
      {
        type: "tool-call",
        id: "lit-audit-1",
        toolName: "literature_audit",
        status: "completed",
        title: "3/3 通过",
        literatureNote: "写入综述前核验了 3 条出处，全部通过。",
      },
      {
        type: "tool-call",
        id: "tool-lit-1",
        toolName: "paper_export_bibtex",
        title: "写入课题参考文献库 topics/waverider/refs.bib",
        status: "approval-requested",
        command: "paper_export_bibtex --topic waverider --entries 3",
      },
      {
        type: "text",
        text: "已完成检索、版面级解析与出处审计，定量对比已写入综述 `v2`[[cite:anc-1,anc-2]]，其中 Santos 2025 因缺少本地全文 PDF 标记为摘要级线索[[cite:anc-3]]。点击左上角「回总控」即可返回主对话。",
      },
      {
        type: "deliverables",
        id: "deliv-lit-1",
        items: DEMO_DELIVERABLES,
      },
    ],
  },
]

function tabForHref(href: string): ResearchDetailTab | undefined {
  const path = href.split("#")[0] ?? href
  const hash = href.split("#")[1]
  const id = path.split("/").pop()
  const tab = DEMO_DETAIL_TABS.find((item) => item.id === id || item.address === path)
  const line = hash?.startsWith("L") ? Number(hash.slice(1)) : undefined
  if (tab === undefined) return undefined
  if (line !== undefined && Number.isFinite(line)) return focusPaperTab(tab, line)
  return tab
}

export function ResearchWorkbenchDemo({ className }: { className?: string }) {
  const { shouldAnimate } = useMotionConfig()
  const { skin, mode, density, setSkin, setMode, setDensity } = useThemeConfig()
  const [draft, setDraft] = React.useState("")
  const [status, setStatus] = React.useState<"idle" | "streaming">("idle")
  const [supervisorMessages, setSupervisorMessages] = React.useState(SUPERVISOR_MESSAGES)
  const [childMessages, setChildMessages] = React.useState(LITERATURE_CHILD_MESSAGES)
  const [lineage, setLineage] = React.useState<
    ResearchSessionLineage | undefined
  >(undefined)
  const [screen, setScreen] = React.useState<ResearchScreen>("home")
  const [activeAgentId, setActiveAgentId] = React.useState(
    DEMO_AGENTS[0]?.id ?? "werden-supervisor"
  )
  const [topics, setTopics] = React.useState<ResearchTopic[]>(DEMO_TOPICS)
  const [graphNodes, setGraphNodes] = React.useState<ResearchGraphNode[]>(DEMO_GRAPH_NODES)
  const createdObjectSequence = React.useRef(0)
  const [activeTopicId, setActiveTopicId] = React.useState<string | undefined>(undefined)
  const [tabs, setTabs] = React.useState<ResearchDetailTab[]>(() => [
    toDetailTab("exp-conf-1"),
    toDetailTab("idea-refine-1"),
    toDetailTab("survey-whale-1"),
  ])
  const [activeTabId, setActiveTabId] = React.useState<string | undefined>("exp-conf-1")
  const [detailOpen, setDetailOpen] = React.useState(false)
  const [sessionId, setSessionId] = React.useState(SUPERVISOR_SESSION)
  const [pendingFile, setPendingFile] = React.useState<{ nonce: number; address: string; line?: number } | undefined>(undefined)
  const [transferNote, setTransferNote] = React.useState<string | undefined>(undefined)
  const [knowledgeOverride, setKnowledgeOverride] = React.useState<boolean | null>(null)
  const knowledgeEnabled = knowledgeOverride ?? true
  const [settingsRequest, setSettingsRequest] = React.useState<{ nonce: number; tab: "models" } | undefined>(undefined)
  const [firstRunDraft, setFirstRunDraft] = React.useState<ResearchProfileAnswers>({})
  const [firstRunAccepted, setFirstRunAccepted] = React.useState<ResearchProfileAnswers>()
  const [firstRunModel, setFirstRunModel] = React.useState("V4 Flash")
  const [firstRunEffort, setFirstRunEffort] = React.useState<string>()
  const [firstRunExtras, setFirstRunExtras] = React.useState<ProfileExtras>({})
  const timers = React.useRef<number[]>([])

  const activeMessages = lineage ? childMessages : supervisorMessages
  const setActiveMessages = lineage ? setChildMessages : setSupervisorMessages

  const activeAgent =
    DEMO_AGENTS.find((item) => item.id === activeAgentId) ?? DEMO_AGENTS[0]

  React.useEffect(() => {
    const pending = timers.current
    return () => {
      for (const id of pending) window.clearTimeout(id)
    }
  }, [])

  function openTab(tab: ResearchDetailTab) {
    setTabs((current) => upsertDetailTab(current, tab).tabs)
    setActiveTabId(tab.id)
    setDetailOpen(true)
  }

  const handleOpenDemoObject = React.useCallback(
    (id: DemoObjectId, opts?: { newTab?: boolean }) => {
      setDetailOpen(true)
      if (tabs.some((t) => t.id === id)) {
        setActiveTabId(id)
        return
      }
      const nextTab = toDetailTab(id)
      if (opts?.newTab) {
        setTabs((prev) => [...prev, nextTab])
      } else {
        setTabs((prev) => {
          const idx = prev.findIndex((t) => t.id === activeTabId)
          if (idx < 0) return [...prev, nextTab]
          const copy = [...prev]
          copy[idx] = nextTab
          return copy
        })
      }
      setActiveTabId(id)
    },
    [tabs, activeTabId]
  )

  const handleAskObjectRef = React.useCallback((refLabel: string, prompt?: string) => {
    const next = prompt ? `@${refLabel} ${prompt}` : `@${refLabel} `
    setDraft((prev) => (prev.trim() ? `${prev.trim()} ${next}` : next))
  }, [])

  const handleFirstRunCreateTopic = React.useCallback((draftTopic: FirstRunTopicDraft) => {
    const title = draftTopic.title.trim() || "未命名科研课题"
    const id = `topic-onboard-${Date.now()}`
    setTopics((prev) => [
      {
        id,
        title,
        summary: draftTopic.coreQuestion.trim() || "由首启引导新建的科研课题",
        nodes: [],
        sessions: [
          {
            id: `sess-${id}`,
            title: `${title} · 首轮对话`,
            updatedLabel: "刚刚",
            agentId: DEMO_AGENTS[0]?.id ?? "werden-supervisor",
          },
        ],
      },
      ...prev,
    ])
    setActiveTopicId(id)
    setTransferNote(`已从首启引导创建课题「${title}」（演示）`)
  }, [])

  function openHref(href: string) {
    const file = splitFileLocation(href)
    if (file !== undefined) {
      setPendingFile({ nonce: Date.now(), address: file.address, ...(file.line !== undefined ? { line: file.line } : {}) })
      setDetailOpen(true)
      return
    }
    const tab = tabForHref(href)
    if (tab !== undefined) openTab(tab)
  }

  function handleOpenDeliverable(item: TurnDeliverableItem) {
    const target =
      (item.tabId
        ? DEMO_DETAIL_TABS.find((t) => t.id === item.tabId)
        : undefined) ??
      (item.address ? tabForHref(item.address) : undefined) ??
      DEMO_DETAIL_TABS[0]
    if (target) openTab(target)
  }

  function handleOpenCitation(citation: CitationAnchorItem) {
    const addressed = citation.address !== undefined ? tabForHref(citation.address) : undefined
    const fallback = DEMO_DETAIL_TABS.find((item) =>
      citation.page !== undefined ? item.kind === "paper" : item.kind === "survey"
    )
    const target = addressed ?? fallback
    if (target === undefined) return
    const line = citation.line
    openTab(line !== undefined ? focusPaperTab(target, line) : target)
  }

  function handleOpenSubagentSession(session: AgentChildSession) {
    setActiveTopicId((current) => current ?? topics[0]?.id)
    setActiveAgentId("werden-literature")
    setLineage({
      parentSessionId: session.parentSessionId,
      parentLabel: "小准 · 课题总控",
      currentLabel: `${session.agentName} · ${session.nodeTitle ?? "子会话"}`,
    })
    setSessionId(LITERATURE_SESSION)
    setScreen("stream")
  }

  function handleReturnToParent() {
    setLineage(undefined)
    setActiveAgentId("werden-supervisor")
    setSessionId(SUPERVISOR_SESSION)
    setScreen("stream")
  }

  function settle(id: string, text: string) {
    setActiveMessages((current) =>
      current.map((message) =>
        message.id === id
          ? {
              ...message,
              streaming: false,
              metricsLabel: "演示 · 未接通真实模型",
              parts: [
                ...message.parts.filter((part) => part.type !== "text"),
                { type: "text", text },
              ],
            }
          : message
      )
    )
    setStatus("idle")
  }

  function send(text: string) {
    const trimmed = text.trim()
    if (trimmed.length === 0 || status === "streaming") return
    const replyId = `reply-${activeMessages.length}`
    const speaker = activeAgent?.name ?? "小准"
    if (screen === "home") {
      setActiveTopicId((current) => current ?? topics[0]?.id)
      setScreen("stream")
    }
    setActiveMessages((current) => [
      ...current,
      {
        id: `user-${current.length}`,
        role: "user",
        parts: [{ type: "text", text: trimmed }],
      },
      {
        id: replyId,
        role: "assistant",
        authorLabel: `${speaker} · 演示`,
        streaming: true,
        parts: [
          {
            type: "reasoning",
            id: `${replyId}-reason`,
            status: "streaming",
            text: "正在检索本地课题证据库（演示状态，尚未发送至宿主模型）…",
          },
        ],
      },
    ])
    setDraft("")
    setStatus("streaming")
    const finish = () =>
      settle(
        replyId,
        `${speaker}演示回复：已记录「${trimmed.slice(0, 42)}」。组件库预览页仅演示流式布局与卡片交互。`
      )
    if (!shouldAnimate) {
      finish()
      return
    }
    const timer = window.setTimeout(finish, 700)
    timers.current.push(timer)
  }

  function handleNewSession(agentId: string) {
    const picked = DEMO_AGENTS.find((item) => item.id === agentId) ?? activeAgent
    setLineage(undefined)
    setActiveAgentId(agentId)
    setSessionId(`session-${agentId}-${Date.now()}`)
    setActiveTopicId((current) => current ?? topics[0]?.id)
    setSupervisorMessages([
      {
        id: `marker-new-${Date.now()}`,
        role: "marker",
        markerLabel: `新会话 · ${picked?.name ?? "小准"}（演示）`,
        parts: [],
      },
    ])
    setScreen("stream")
  }

  function handleCreateTopic() {
    const nextIndex = topics.length + 1
    const id = `topic-new-${nextIndex}`
    const title = `新科研课题 ${nextIndex}`
    setTopics((current) => [
      ...current,
      { id, title, summary: "从零开始的空白课题（演示）。", nodes: [] },
    ])
    setGraphNodes((current) => [
      ...current,
      {
        id,
        topicId: id,
        title,
        kind: "topic",
        state: "idle",
        sessionCount: 0,
        x: 120 + (nextIndex - 1) * 260,
        y: 220,
      },
    ])
    setActiveTopicId(id)
    setScreen("canvas")
  }

  function onToolDecision(
    messageId: string,
    toolCallId: string,
    decision: ToolCallDecision
  ) {
    setActiveMessages((current) =>
      current.map((message) => {
        if (message.id !== messageId) return message
        return {
          ...message,
          parts: message.parts.map((part) => {
            if (part.type !== "tool-call" || part.id !== toolCallId) return part
            return {
              ...part,
              status: decision === "deny" ? "denied" : "completed",
              exitCode: decision === "deny" ? 1 : 0,
              terminalOutput:
                decision === "deny"
                  ? "用户已拒绝导出 BibTeX。"
                  : "已写入 topics/waverider/refs.bib（共 3 条题录）。",
            }
          }),
        }
      })
    )
  }

  return (
    <div className="relative h-full min-h-0">
    {transferNote ? (
      <p role="status" className="absolute top-2 left-1/2 z-40 -translate-x-1/2 rounded-md border bg-popover px-3 py-1.5 text-xs text-popover-foreground shadow-md">
        {transferNote}
      </p>
    ) : null}
    <ResearchWorkbench
      libraryData={{
        sentences: Object.values(DEMO_CITATIONS).map(c => ({ id: c.id, text: c.quote ?? '', source: c.paperTitle, section: 'Results', intent: '实验涨点归因' })),
        experiments: [{ id: 'anc-1', title: '峰值驻点热流降幅', value: '41%', source: 'Anderson et al., 2024 · P.4' }],
        onOpenSentence: id => { const c = DEMO_CITATIONS[id]; if (c) handleOpenCitation(c) },
        onUseSentence: id => { const c = DEMO_CITATIONS[id]; if (c?.quote) { setDraft(c.quote); setScreen('stream') } },
        onOpenExperiment: () => openHref(DEMO_LINK_PAPER),
        ingest: { running: true, paused: false, done: 1, total: 2, mineruChannel: '云端', jobs: [
          { sourceId: 'sample-paper', title: '乘波体前缘热流研究（演示）', stage: 'deriving', parseDone: true, deriveDone: false, embedDone: false, extractor: 'mineru-cli' },
          { sourceId: 'sample-finished', title: '前缘半径的敏感度分析（演示）', stage: 'ready', parseDone: true, deriveDone: true, embedDone: true, condenseDone: true, condenseStatus: 'degraded', condenseReason: '演示：模型未连接', extractor: 'mineru-cli' },
        ] },
        onControl: action => setTransferNote(`队列操作：${action.action}（演示）`),
      }}
      modelSettings={{
        runtime: '演示 · 引擎未连接', packages: { text: { status: 'missing' }, vision: { status: 'missing' } },
        knowledge: {
          autoExtract: true, defaultInChat: true, weakModel: null, strongModel: null, pendingPapers: 1,
          reason: '演示数据，不会调用模型。',
          models: [{ id: 'demo-flash', label: 'DeepSeek · V4 Flash', provider: 'deepseek-official', model: 'deepseek-v4-flash', efforts: [{ id: 'high', label: '高' }, { id: 'max', label: '最高' }] }],
          onChange: patch => setTransferNote(`已保存：${Object.keys(patch).join('、')}（演示）`),
          onRequeue: () => setTransferNote('已将 1 篇论文加入领域知识抽取（演示）'),
        },
      }}
      renderAgentHub={(view) => <TeamHubDemo activeView={view} hideHeader />}
      agentHubCount={5}
      {...(className !== undefined ? { className } : {})}
      demo
      colorMode={mode}
      density={density}
      skin={skin === "caffeine" || skin === "mono" ? skin : "studio"}
      onColorModeChange={(next) => {
        if (next === "light" || next === "dark") setMode(next)
      }}
      onDensityChange={setDensity}
      onSkinChange={setSkin}
      firstRunMediaBaseUrl={ONBOARDING_MEDIA_BASE}
      onFirstRunCreateTopic={handleFirstRunCreateTopic}
      firstRun={{
        preview: true,
        answers: firstRunDraft,
        profileConfirmed: Boolean(firstRunAccepted),
        extras: firstRunExtras,
        onAssist: previewFirstRunAssist,
        model: {
          state: "available",
          options: FIRST_RUN_MODEL_OPTIONS,
          current: firstRunModel,
          effort: firstRunEffort,
          renderPicker: (pick, change) => (
            <ComposerModelPicker
              catalogMode
              providers={FIRST_RUN_PROVIDERS}
              modelId={pick.key}
              reasoningEffort={pick.effort}
              onModelChange={(key) => change({ key })}
              onReasoningEffortChange={(next) => change({ key: pick.key, effort: next })}
            />
          ),
          onSave: async (key, next) => {
            setFirstRunModel(key)
            setFirstRunEffort(next)
          },
        },
        settings: [],
        onDraft: async (answers, _next, value) => {
          setFirstRunDraft(answers)
          setFirstRunExtras(value ?? {})
        },
        onConfirm: async (answers) => {
          setFirstRunDraft(answers)
          setFirstRunAccepted(answers)
        },
        onSkipProfile: async () => {
          const retained = firstRunAccepted ?? {}
          setFirstRunDraft(retained)
          setFirstRunExtras({})
          return retained
        },
        onFinish: async () => {
          setTransferNote("已完成四阶段首启引导（演示）")
        },
      }}
      userName={DEMO_USER_NAME}
      userRole={DEMO_USER_ROLE}
      agents={DEMO_AGENTS}
      edges={DEMO_EDGES}
      quickActions={DEMO_QUICK_ACTIONS}
      inspirations={DEMO_INSPIRATIONS}
      materials={DEMO_MATERIALS}
      glossaryTerms={DEMO_GLOSSARY_TERMS}
      papers={DEMO_PAPERS}
      experiments={DEMO_EXPERIMENTS}
      textMaterials={DEMO_TEXT_MATERIALS}
      retrieval={DEMO_RETRIEVAL}
      modules={DEMO_MODULES}
      skillItems={DEMO_SKILL_ITEMS}
      checks={DEMO_CHECKS}
      dossierHeadline={DEMO_DOSSIER_HEADLINE}
      dossierInterests={DEMO_DOSSIER_INTERESTS}
      workspaceEntries={DEMO_WORKSPACE_ENTRIES}
      workspaceDegraded={DEMO_WORKSPACE_DEGRADED}
      screen={screen}
      sessionId={sessionId}
      documentReader={documentReader}
      pendingFile={pendingFile}
      {...(settingsRequest ? { settingsRequest } : {})}
      onTransferFile={(file) => setTransferNote(`已把 ${file.name} 交给输入框（演示）`)}
      onOpenExternal={(address) => setTransferNote(`用系统应用打开 ${address}`)}
      onScreenChange={setScreen}
      activeAgentId={activeAgentId}
      onActiveAgentChange={(agent) => {
        setActiveAgentId(agent.id)
        if (lineage && agent.id !== "werden-literature") {
          setLineage(undefined)
        }
      }}
      lineage={lineage}
      onReturnToParent={handleReturnToParent}
      dossierMetrics={DEMO_DOSSIER_METRICS}
      topics={topics}
      graphNodes={graphNodes}
      {...(activeTopicId !== undefined ? { activeTopicId } : {})}
      onTopicChange={setActiveTopicId}
      composer={
        <ComposerPanel
          conversation
          value={draft}
          onValueChange={setDraft}
          status={status}
          placeholder={`问问${activeAgent?.name ?? "小准"}。这是组件库演示，不会发给模型。`}
          onSubmit={(payload) => send(payload.text)}
          onStop={() => setStatus("idle")}
          knowledge={{
            state: knowledgeEnabled ? "pending" : "off",
            enabled: knowledgeEnabled,
            followsDefault: knowledgeOverride === null,
            cardCount: 1, insightCount: 0, deadEndCount: 0,
            progress: { done: 1, total: 2 },
            onToggle: setKnowledgeOverride,
            onResetDefault: () => setKnowledgeOverride(null),
            onDistill: () => setTransferNote("已请求蒸馏当前课题（演示）"),
            onOpenSettings: () => setSettingsRequest({ nonce: Date.now(), tab: "models" }),
          }}
        />
      }
      thread={
        <AgentChatThread
          messages={activeMessages}
          onToolDecision={onToolDecision}
          onOpenArtifact={(artifact) => {
            const tab = DEMO_DETAIL_TABS.find((item) => item.id === artifact.tabId)
            if (tab !== undefined) openTab(tab)
          }}
          onOpenDeliverable={handleOpenDeliverable}
          onOpenCitation={handleOpenCitation}
          onOpenSubagentSession={handleOpenSubagentSession}
          onSelectPaper={() => {
            const paperTab = DEMO_DETAIL_TABS.find((t) => t.kind === "paper")
            if (paperTab) openTab(paperTab)
          }}
          onActivateLink={openHref}
          className="h-full"
        />
      }
      detailOpen={detailOpen}
      onDetailOpenChange={setDetailOpen}
      detailTabs={tabs}
      onDetailTabsChange={setTabs}
      {...(activeTabId !== undefined ? { activeDetailTabId: activeTabId } : {})}
      onActiveDetailTabChange={setActiveTabId}
      onQuickPrompt={setDraft}
      onMiniSubmit={send}
      onExit={() => undefined}
      runningAgentIds={DEMO_RUNNING_AGENT_IDS}
      detailGuides={DEMO_PLUGIN_GUIDES}
      resolveGuide={resolveDemoGuide}
      renderDetailBody={renderDemoPluginBody}
      renderEmbeddedDetail={(active, context) =>
        active.id in DEMO_OBJECTS ? (
          <ObjectDetailStage
            objectId={active.id as DemoObjectId}
            openTabIds={tabs.map((t) => t.id)}
            actions={context.actions}
            onOpenObject={handleOpenDemoObject}
            onAsk={handleAskObjectRef}
          />
        ) : undefined
      }
      threadActivityKey={activeMessages.length}
      onNewSession={handleNewSession}
      onCreateTopic={handleCreateTopic}
      onAskWithReference={(_topicId, reference) => setDraft(`@${reference.address} `)}
      onShareObject={(targetTopicId, objectId) => {
        setGraphNodes((current) => {
          const external = current.find((node) => node.id === objectId && node.topicId === targetTopicId && node.ghost)
          const source = external?.ghost && current.find((node) => node.id === objectId && node.topicId === external.ghost?.topicId && !node.ghost)
          if (!external || !source) return current
          const sharedTopics = topics.filter((topic) => topic.id === targetTopicId || current.some((node) => node.id === objectId && node.topicId === topic.id && !node.ghost))
            .map(({ id, title }) => ({ id, title }))
          return current.map((node) => {
            if (node === external) {
              const placement = { ...node }
              delete placement.ghost
              return { ...placement, sharedTopics, placementRevision: 0 }
            }
            return node.id === objectId && !node.ghost ? { ...node, sharedTopics } : node
          })
        })
      }}
      onMoveObject={(targetTopicId, objectId, position, expectedRevision) => {
        setGraphNodes((current) => current.map((node) => node.id === objectId && node.topicId === targetTopicId && node.placementRevision === expectedRevision
          ? { ...node, ...position, placementRevision: expectedRevision + 1 }
          : node))
      }}
      onCreateObject={(targetTopicId, input) => {
        const id = `demo-object-${++createdObjectSequence.current}`
        setGraphNodes((current) => [...current, {
          id, topicId: targetTopicId, kind: input.kind, title: input.title,
          ...input.position, state: "idle", placementRevision: 0,
        }])
      }}
      onExportTopic={(targetTopicId) => {
        const topic = topics.find((item) => item.id === targetTopicId)
        if (!topic) return
        const objects = graphNodes.filter((node) => node.kind !== "topic" && !node.ghost && node.topicId === targetTopicId)
        const markdown = [`# ${topic.title}`, topic.summary, ...objects.map((node) => `## ${node.title}\n\n${node.preview?.markdown ?? node.preview?.summary ?? ""}`)].join("\n\n")
        const url = URL.createObjectURL(new Blob([markdown], { type: "text/markdown;charset=utf-8" }))
        const link = document.createElement("a")
        link.href = url
        link.download = `${targetTopicId}-demo.md`
        link.click()
        window.setTimeout(() => URL.revokeObjectURL(url), 1000)
      }}
    />
    </div>
  )
}

export function ResearchWorkbenchDemoFrame({ className }: { className?: string }) {
  return (
    <div className={cn("h-svh bg-background", className)}>
      <ResearchWorkbenchDemo className="h-full rounded-none border-0" />
    </div>
  )
}
