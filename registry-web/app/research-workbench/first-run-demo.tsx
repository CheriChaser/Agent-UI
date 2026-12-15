"use client"

import * as React from "react"
import { ComposerModelPicker } from "@/registry/blocks/agent-ui/composer-panel"
import { ResearchFirstRunModal } from "@/registry/blocks/agent-ui/research-workbench/research-first-run-flow"
import type { FirstRunTopicDraft } from "@/registry/blocks/agent-ui/research-workbench/research-first-run-data"
import { PROFILE_CARDS, profileItems } from "@/registry/blocks/agent-ui/research-workbench/research-onboarding"
import type {
  ProfileExtras,
  ResearchFirstRun,
  ResearchProfileAnswers,
} from "@/registry/blocks/agent-ui/research-workbench/research-types"
import { Button } from "@/registry/ui/button"
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/registry/ui/empty"

const GALLERY_BASE = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/$/, "")
const ONBOARDING_MEDIA_BASE = `${GALLERY_BASE}/gallery/onboarding`

const options = ["V4 Flash", "V4 Pro"].map((name) => ({ id: name, label: `DeepSeek · ${name}` }))
const providers = [
  {
    id: "deepseek-official",
    name: "DeepSeek",
    models: options.map(({ id }) => ({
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

const previewAssist: ResearchFirstRun["onAssist"] = async (input) => {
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

/** Interactive Agent-UI gallery preview for the 4-stage Cloud Sea onboarding modal. */
export function FirstRunDemo() {
  const [draft, setDraft] = React.useState<ResearchProfileAnswers>({})
  const [accepted, setAccepted] = React.useState<ResearchProfileAnswers>()
  const [createdTopic, setCreatedTopic] = React.useState<FirstRunTopicDraft | null>(null)
  const [done, setDone] = React.useState(false)
  const [model, setModel] = React.useState("V4 Flash")
  const [effort, setEffort] = React.useState<string>()
  const [extras, setExtras] = React.useState<ProfileExtras>({})

  return (
    <div className="relative flex h-full min-h-0 w-full min-w-0 max-w-full flex-col overflow-hidden bg-background text-foreground">
      {done ? (
        <div className="grid h-full place-items-center p-6">
          <Empty>
            <EmptyHeader>
              <EmptyTitle>已进入第一个课题：{createdTopic?.title || "未命名科研课题"}</EmptyTitle>
              <EmptyDescription>
                {accepted ? "研究者画像已确认。" : "本次跳过画像。"}
                后台模型下载进度可在设置页继续查看。
              </EmptyDescription>
            </EmptyHeader>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setDraft({})
                setAccepted(undefined)
                setCreatedTopic(null)
                setModel("V4 Flash")
                setEffort(undefined)
                setExtras({})
                setDone(false)
              }}
            >
              重新体验四阶段首启引导
            </Button>
          </Empty>
        </div>
      ) : (
        <ResearchFirstRunModal
          mediaBaseUrl={ONBOARDING_MEDIA_BASE}
          onCreateTopic={(topic) => setCreatedTopic(topic)}
          setup={{
            preview: true,
            answers: draft,
            profileConfirmed: Boolean(accepted),
            extras,
            onAssist: previewAssist,
            model: {
              state: "available",
              options,
              current: model,
              effort,
              renderPicker: (pick, change) => (
                <ComposerModelPicker
                  catalogMode
                  providers={providers}
                  modelId={pick.key}
                  reasoningEffort={pick.effort}
                  onModelChange={(key) => change({ key })}
                  onReasoningEffortChange={(next) => change({ key: pick.key, effort: next })}
                />
              ),
              onSave: async (key, next) => {
                setModel(key)
                setEffort(next)
              },
            },
            settings: [],
            onDraft: async (answers, _next, value) => {
              setDraft(answers)
              setExtras(value ?? {})
            },
            onConfirm: async (answers) => {
              setDraft(answers)
              setAccepted(answers)
            },
            onSkipProfile: async () => {
              const retained = accepted ?? {}
              setDraft(retained)
              setExtras({})
              return retained
            },
            onFinish: async () => setDone(true),
          }}
        />
      )}
    </div>
  )
}
