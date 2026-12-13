"use client"

import * as React from "react"
import { PROFILE_CARDS, ResearchSetup, profileItems } from "@/registry/blocks/agent-ui/research-workbench/research-onboarding"
import type { ProfileExtras, ResearchProfileAnswers, ResearchFirstRun } from "@/registry/blocks/agent-ui/research-workbench/research-types"
import { ComposerModelPicker } from "@/registry/blocks/agent-ui/composer-panel"
import { Button } from "@/registry/ui/button"
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/registry/ui/empty"

const options = ["V4 Flash", "V4 Pro"].map((name) => ({ id: name, label: `DeepSeek · ${name}` }))
const providers = [{ id: "deepseek-official", name: "DeepSeek", models: options.map(({ id }) => ({ id, name: id, reasoning: { efforts: [{ id: "high", name: "高" }, { id: "max", name: "最高" }] } })) }]
const previewAssist: ResearchFirstRun["onAssist"] = async (input) => {
  if (input.kind === "polish") {
    const label = PROFILE_CARDS.find(card => card.id === input.section)?.label ?? "回答"
    return { kind: "polish", bullets: [`我的${label}：${input.text.replace(/\s+/g, " ").slice(0, 48)}`] }
  }
  if (input.kind === "summary") {
    const notes = PROFILE_CARDS.flatMap(card => {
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
      const example = examples.find(item => item.question === row.question)
      if (example) additions[example.section] = [row.answer.trim().slice(0, 120)]
    }
    return { kind: "organize", additions }
  }
  return { kind: "questions", questions: examples.map(item => item.question) }
}
const switches = [
  { id: "autoIngest", label: "论文整理", question: "导入论文后，自动整理吗？", hint: "启用后会在后台处理新导入的论文，不影响手动整理。", title: "自动整理新论文", detail: "如已配置云解析，PDF 原件可能发往 MinerU。" },
  { id: "domainKnowledgeAutoExtract", label: "领域知识", question: "要从论文中自动提炼知识吗？", hint: "这项功能会在入库后调用模型，可能消耗额度。", title: "自动提炼领域知识", detail: "将论文片段交给模型归纳，保留可回查的原文位置。" },
  { id: "defaultPageCitations", label: "页码引用", question: "引用时要显示页码吗？", hint: "这只改变展示方式，不改变出处核验要求。", title: "显示页码引用", detail: "仅在来源有可核对的页码时显示。" },
  { id: "notifyLongTasks", label: "任务提醒", question: "长任务结束后要提醒你吗？", hint: "无需一直停留在对话里等待。", title: "长任务完成提醒", detail: "适用于文献整理等耗时任务。" },
]

/** Only the gallery owns these examples. Nothing is sent to a model or written to storage. */
export function FirstRunDemo() {
  const [draft, setDraft] = React.useState<ResearchProfileAnswers>({})
  const [accepted, setAccepted] = React.useState<ResearchProfileAnswers>()
  const [done, setDone] = React.useState(false)
  const [model, setModel] = React.useState("V4 Flash")
  const [effort, setEffort] = React.useState<string>()
  const [extras, setExtras] = React.useState<ProfileExtras>({})
  const [values, setValues] = React.useState<Record<string, boolean>>({ defaultPageCitations: true, notifyLongTasks: true })
  return (
    <div className="relative flex h-full min-h-0 w-full min-w-0 max-w-full flex-col overflow-hidden bg-background text-foreground">
      <div className="px-4 py-2 text-xs text-muted-foreground">组件预览 · AI 使用本地示例，不调用模型或保存资料</div>
      {done ? (
        <Empty>
          <EmptyHeader>
            <EmptyTitle>已走完首启引导</EmptyTitle>
            <EmptyDescription>{accepted ? "已在本页复核画像。" : "本次未确认画像。"}预览没有连接宿主或模型。</EmptyDescription>
          </EmptyHeader>
          <Button type="button" variant="outline" onClick={() => {
            setDraft({})
            setAccepted(undefined)
            setModel("V4 Flash")
            setEffort(undefined)
            setExtras({})
            setValues({ defaultPageCitations: true, notifyLongTasks: true })
            setDone(false)
          }}>重新体验</Button>
        </Empty>
      ) : (
        <ResearchSetup setup={{
          preview: true, answers: draft, profileConfirmed: Boolean(accepted), extras, onAssist: previewAssist,
          model: {
            state: "available", options, current: model, effort,
            renderPicker: (pick, change) => <ComposerModelPicker catalogMode providers={providers} modelId={pick.key} reasoningEffort={pick.effort} onModelChange={key => change({ key })} onReasoningEffortChange={next => change({ key: pick.key, effort: next })} />,
            onSave: async (key, next) => { setModel(key); setEffort(next) },
          },
          settings: switches.map((row) => ({ ...row, value: values[row.id] ?? false, onSave: async (value) => setValues((prev) => ({ ...prev, [row.id]: value })) })),
          onDraft: async (answers, _next, value) => { setDraft(answers); setExtras(value ?? {}) },
          onConfirm: async (answers) => { setDraft(answers); setAccepted(answers) },
          onSkipProfile: async () => {
            const retained = accepted ?? {}
            setDraft(retained)
            setExtras({})
            return retained
          },
          onFinish: async () => setDone(true),
        }} />
      )}
    </div>
  )
}
