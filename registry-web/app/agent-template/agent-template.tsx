"use client"

import * as React from "react"

import { AgentWorkspace } from "@/registry/blocks/agent-ui/workspace/agent-workspace"
import {
  DEFAULT_AGENTS,
  DEFAULT_CHATS,
  type WorkspaceAgent,
  type WorkspaceChatPreview,
} from "@/registry/blocks/agent-ui/workspace/workspace-data"
import {
  AgentChatThread,
  type AgentThreadMessage,
} from "@/registry/blocks/agent-ui/agent-chat-thread"
import {
  ComposerPanel,
  DEFAULT_MCP_SERVERS,
  DEFAULT_MODEL_PROVIDERS,
  DEFAULT_TRIGGER_SUGGESTIONS,
  type ComposerAttachmentItem,
  type ComposerMcpServer,
  type ComposerPermissionMode,
  type ComposerTriggerSuggestion,
} from "@/registry/blocks/agent-ui/composer-panel"
import { useMotionConfig } from "@/registry/hooks/use-motion-config"
import { cn } from "@/registry/lib/utils"

const SUGGESTIONS: ComposerTriggerSuggestion[] = [
  ...DEFAULT_TRIGGER_SUGGESTIONS,
  ...DEFAULT_AGENTS.map((agent) => ({
    id: `agent-${agent.id}`,
    trigger: "@" as const,
    kind: "agent" as const,
    label: agent.name,
    description: agent.role,
  })),
  {
    id: "cmd-contract",
    trigger: "/",
    kind: "command",
    label: "概括合同",
    description: "期限、席位和下一次续约",
  },
  {
    id: "cmd-email",
    trigger: "/",
    kind: "command",
    label: "起草邮件",
    description: "用克制的语气跟进未结账单",
  },
  {
    id: "cmd-brief",
    trigger: "/",
    kind: "command",
    label: "销售简报",
    description: "本季收入和管道",
  },
]

const FOLLOW_UPS = ["写成任务", "缩短一点", "改成给客户的邮件"]

function modelLabel(modelId: string) {
  for (const provider of DEFAULT_MODEL_PROVIDERS) {
    const match = provider.models.find((item) => item.id === modelId)
    if (match) return match.name
  }
  return modelId
}

function userMessage(text: string, references: ComposerTriggerSuggestion[]): AgentThreadMessage {
  const mention = references.map((item) => item.label).join("、")
  const body = [mention ? `引用了 ${mention}` : "", text].filter(Boolean).join("\n")
  return {
    id: `user-${Date.now()}`,
    role: "user",
    parts: [{ type: "text", text: body || "（仅附件）" }],
  }
}

function assistantReply(
  id: string,
  agent: WorkspaceAgent,
  modelId: string,
  prompt: string,
  streaming: boolean
): AgentThreadMessage {
  return {
    id,
    role: "assistant",
    authorLabel: `${agent.name} · ${modelLabel(modelId)}`,
    streaming,
    metricsLabel: streaming ? undefined : "耗时 1.4s · 860 Tokens",
    parts: [
      {
        type: "reasoning",
        id: "reason",
        status: streaming ? "streaming" : "done",
        duration: streaming ? undefined : "0.8s",
        text: streaming
          ? "先看工作区里还开着的合同、账单和最近一次通话。"
          : "先看工作区里还开着的合同、账单和最近一次通话，再决定要不要起草下一步。",
      },
      {
        type: "task-list",
        id: "tasks",
        run: streaming,
        revealed: streaming ? undefined : 8,
        workingLabel: streaming ? "正在核对工作区记录…" : false,
        tasks: [
          {
            title: "已核对 3 处记录",
            runningTitle: "正在核对工作区记录…",
            steps: [
              { label: "查看生效合同与下一次续约日期" },
              { label: "查看未结账单", query: prompt.slice(0, 24) },
              { label: "对照记忆里的沟通偏好" },
            ],
          },
        ],
      },
      ...(streaming
        ? []
        : [
            {
              type: "text" as const,
              text: `围绕「${prompt.slice(0, 80) || "这个问题"}」，建议先做这三步：\n\n- 确认北岸实验室的续约日期和席位。\n- 把南湾制造的逾期发票单独列出来。\n- 内部消息里不要写死金额，财务只认邮件。`,
            },
          ]),
    ],
  }
}

function transcriptFor(
  chat: WorkspaceChatPreview,
  agent: WorkspaceAgent,
  modelId: string
): { title: string; messages: AgentThreadMessage[]; followUps: string[] } {
  const author = `${agent.name} · ${modelLabel(modelId)}`
  switch (chat.id) {
    case "quarterly":
      return {
        title: chat.title,
        followUps: ["展开成一页简报", "只保留数字"],
        messages: [
          {
            id: "m-q",
            role: "marker",
            markerLabel: "已挂载港湾工作室的本季样本",
            parts: [],
          },
          {
            id: "u-q",
            role: "user",
            parts: [{ type: "text", text: "整理本季销售简报，先给结论。" }],
          },
          {
            id: "a-q",
            role: "assistant",
            authorLabel: author,
            metricsLabel: "耗时 1.8s · 1,120 Tokens",
            parts: [
              {
                type: "reasoning",
                id: "r-q",
                status: "done",
                duration: "0.9s",
                text: "收入按已收和已开票分开看，管道只统计还没赢单的金额。",
              },
              {
                type: "task-list",
                id: "t-q",
                run: false,
                revealed: 8,
                workingLabel: false,
                tasks: [
                  {
                    title: "已汇总收入、管道和逾期",
                    steps: [
                      { label: "年度经常性收入 $1,842,000" },
                      { label: "本月已收 $22,480" },
                      { label: "逾期 $18,420，集中在南湾制造" },
                    ],
                  },
                ],
              },
              {
                type: "text",
                text: "本季结论：收入稳住了，风险在逾期而不是新单。赢单 22 个，从新建到赢单大约留下三分之一。建议简报第一页只放这三行。",
              },
            ],
          },
        ],
      }
    case "feedback":
      return {
        title: chat.title,
        followUps: ["按客户分组", "写成服务台工单"],
        messages: [
          {
            id: "u-f",
            role: "user",
            parts: [{ type: "text", text: "客户反馈里哪些问题在重复？" }],
          },
          {
            id: "a-f",
            role: "assistant",
            authorLabel: author,
            metricsLabel: "耗时 1.1s · 640 Tokens",
            parts: [
              {
                type: "text",
                text: "重复出现的有两件：导入时外部编号冲突，以及希望在续约前看到使用数据。前者适合改服务台流程，后者适合放进续约清单。",
              },
            ],
          },
        ],
      }
    case "reminders":
      return {
        title: chat.title,
        followUps: ["改得更短", "加上续约日期"],
        messages: [
          {
            id: "u-r",
            role: "user",
            parts: [{ type: "text", text: "给即将到期的合同草拟提醒。" }],
          },
          {
            id: "a-r",
            role: "assistant",
            authorLabel: author,
            metricsLabel: "耗时 0.9s · 540 Tokens",
            parts: [
              {
                type: "text",
                text: "北岸实验室的年度合同在 11 月 18 日续约。提醒里先约一次看使用数据的谈话，不要在同一封信里改席位报价。",
              },
            ],
          },
        ],
      }
    case "leads":
      return {
        title: chat.title,
        followUps: ["只留网站表单", "交给 Quinn"],
        messages: [
          {
            id: "u-l",
            role: "user",
            parts: [{ type: "text", text: "标出上周新进来的高意向线索。" }],
          },
          {
            id: "a-l",
            role: "assistant",
            authorLabel: author,
            streaming: false,
            parts: [
              {
                type: "reasoning",
                id: "r-l",
                status: "done",
                duration: "0.6s",
                text: "活动名单噪声大，按记忆里的约定先看网站表单。",
              },
              {
                type: "tool-call",
                id: "tool-l",
                toolName: "export_table",
                title: "导出上周高意向线索",
                status: "approval-requested",
                command: "workspace export leads --since 7d --min-intent high",
              },
            ],
          },
        ],
      }
    case "agenda":
      return {
        title: chat.title,
        followUps: ["改成 30 分钟", "加上负责人"],
        messages: [
          {
            id: "u-a",
            role: "user",
            parts: [{ type: "text", text: "生成本周同步会的议程。" }],
          },
          {
            id: "a-a",
            role: "assistant",
            authorLabel: author,
            metricsLabel: "耗时 0.7s · 410 Tokens",
            parts: [
              {
                type: "text",
                text: "1. 逾期发票（南湾制造）\n2. 北岸续约要带的使用数据\n3. 网站表单里的新线索是否建档\n\n每项五分钟，最后留时间确认负责人。",
              },
            ],
          },
        ],
      }
    default: {
      const unreachable: never = chat.id
      return unreachable
    }
  }
}

export function AgentTemplate({ className }: { className?: string }) {
  const { shouldAnimate } = useMotionConfig()
  const [agent, setAgent] = React.useState<WorkspaceAgent>(DEFAULT_AGENTS[0])
  const [draft, setDraft] = React.useState("")
  const [status, setStatus] = React.useState<"idle" | "streaming">("idle")
  const [permission, setPermission] = React.useState<ComposerPermissionMode>("workspace-write")
  const [modelId, setModelId] = React.useState("anthropic/claude-4.5-sonnet")
  const [effort, setEffort] = React.useState(2)
  const [mcpServers, setMcpServers] =
    React.useState<ComposerMcpServer[]>(DEFAULT_MCP_SERVERS)
  const [attachments, setAttachments] = React.useState<ComposerAttachmentItem[]>([])
  const [messages, setMessages] = React.useState<AgentThreadMessage[]>([])
  const [conversationTitle, setConversationTitle] = React.useState<string | null>(null)
  const [followUps, setFollowUps] = React.useState<string[]>([])
  const timers = React.useRef<number[]>([])

  React.useEffect(() => {
    return () => {
      for (const id of timers.current) window.clearTimeout(id)
    }
  }, [])

  function clearTimers() {
    for (const id of timers.current) window.clearTimeout(id)
    timers.current = []
  }

  function settleReply(replyId: string, prompt: string, active: WorkspaceAgent, model: string) {
    setMessages((prev) =>
      prev.map((item) =>
        item.id === replyId ? assistantReply(replyId, active, model, prompt, false) : item
      )
    )
    setStatus("idle")
    setFollowUps(FOLLOW_UPS)
  }

  function pushReply(prompt: string, active: WorkspaceAgent, model: string) {
    clearTimers()
    const replyId = `assistant-${Date.now()}`
    setStatus("streaming")
    setFollowUps([])
    setMessages((prev) => [...prev, assistantReply(replyId, active, model, prompt, !shouldAnimate ? false : true)])
    if (!shouldAnimate) {
      setStatus("idle")
      setFollowUps(FOLLOW_UPS)
      return
    }
    const timer = window.setTimeout(() => settleReply(replyId, prompt, active, model), 900)
    timers.current.push(timer)
  }

  function openChat(chatId: string) {
    const chat = DEFAULT_CHATS.find((item) => item.id === chatId)
    if (!chat) return
    const owner = DEFAULT_AGENTS.find((item) => item.id === chat.agentId) ?? agent
    const transcript = transcriptFor(chat, owner, modelId)
    clearTimers()
    setStatus("idle")
    setAgent(owner)
    setConversationTitle(transcript.title)
    setMessages(transcript.messages)
    setFollowUps(transcript.followUps)
  }

  function closeConversation() {
    clearTimers()
    setStatus("idle")
    setConversationTitle(null)
    setMessages([])
    setFollowUps([])
  }

  const composer = (
    <ComposerPanel
      conversation={conversationTitle !== null}
      value={draft}
      onValueChange={setDraft}
      status={status}
      placeholder={`问问 ${agent.name}。输入 @ 点名，输入 / 调用技能。`}
      contextPercent={42}
      contextTokensLabel="84K / 200K Tokens"
      attachments={attachments}
      onRemoveAttachment={(id) =>
        setAttachments((prev) => prev.filter((item) => item.id !== id))
      }
      onAddAttachment={(kind) => {
        const id = `file-${Date.now()}`
        setAttachments((prev) => [
          ...prev,
          { id, name: `附件-${prev.length + 1}`, kind, progress: 30 },
        ])
        const timer = window.setTimeout(() => {
          setAttachments((prev) =>
            prev.map((item) => (item.id === id ? { ...item, progress: undefined } : item))
          )
        }, shouldAnimate ? 700 : 0)
        timers.current.push(timer)
      }}
      mcpServers={mcpServers}
      onToggleMcpServer={(id, enabled) =>
        setMcpServers((prev) =>
          prev.map((item) => (item.id === id ? { ...item, enabled } : item))
        )
      }
      suggestions={SUGGESTIONS}
      permission={permission}
      onPermissionChange={setPermission}
      modelId={modelId}
      onModelChange={setModelId}
      effort={effort}
      onEffortChange={setEffort}
      onStop={() => {
        clearTimers()
        setStatus("idle")
        setMessages((prev) =>
          prev.map((item) =>
            item.streaming ? { ...item, streaming: false, metricsLabel: "已停止" } : item
          )
        )
      }}
      onSubmit={(payload) => {
        const prompt = payload.text || payload.references.map((item) => item.label).join("、")
        const title = conversationTitle ?? (prompt.slice(0, 28) || "新的对话")
        setConversationTitle(title)
        setMessages((prev) => [...prev, userMessage(payload.text, payload.references)])
        setDraft("")
        pushReply(prompt, agent, payload.modelId)
      }}
    />
  )

  return (
    <div data-slot="agent-template" className="contents">
    <AgentWorkspace
      className={cn(className)}
      activeAgentId={agent.id}
      onActiveAgentChange={setAgent}
      conversationTitle={conversationTitle}
      followUps={conversationTitle ? followUps : []}
      onOpenChat={openChat}
      onQuickPrompt={setDraft}
      onNewChat={closeConversation}
      onCloseConversation={closeConversation}
      composer={composer}
      thread={
        <AgentChatThread
          messages={messages}
          pendingLabel={status === "streaming" && messages.at(-1)?.role === "user" ? "正在开始…" : null}
          onRegenerate={() => {
            const lastUser = [...messages].reverse().find((item) => item.role === "user")
            const text = lastUser?.parts.find((part) => part.type === "text")
            const prompt = text && text.type === "text" ? text.text : conversationTitle ?? ""
            setMessages((prev) =>
              prev.at(-1)?.role === "assistant" ? prev.slice(0, -1) : prev
            )
            pushReply(prompt, agent, modelId)
          }}
          onToolDecision={(messageId, toolCallId, decision) => {
            setMessages((prev) =>
              prev.map((message) => {
                if (message.id !== messageId) return message
                const parts = message.parts.map((part) => {
                  if (part.type !== "tool-call" || part.id !== toolCallId) return part
                  return {
                    ...part,
                    status: decision === "deny" ? ("denied" as const) : ("completed" as const),
                    exitCode: decision === "deny" ? undefined : 0,
                    terminalOutput:
                      decision === "deny"
                        ? undefined
                        : "exported 1 row\n海岸零售 · 网站表单 · 意向高",
                  }
                })
                const note =
                  decision === "deny"
                    ? "已跳过导出。线索仍留在列表里，可以改口令后再试。"
                    : "导出完成。上周只有海岸零售这一条同时来自网站表单且意向高，活动名单没有放进去。"
                const hasAnswer = parts.some((part) => part.type === "text")
                return {
                  ...message,
                  metricsLabel: "耗时 1.2s · 700 Tokens",
                  parts: hasAnswer ? parts : [...parts, { type: "text" as const, text: note }],
                }
              })
            )
            setFollowUps(["只留网站表单", "交给 Quinn"])
          }}
        />
      }
    />
    </div>
  )
}
