"use client"

import * as React from "react"
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  PencilIcon,
  SparklesIcon,
  RefreshCwIcon,
  CircleAlertIcon,
  CircleCheckIcon,
  CircleXIcon,
  ClipboardListIcon,
  type LucideIcon,
} from "lucide-react"

import { cn } from "@/registry/lib/utils"
import { useMotionConfig } from "@/registry/hooks/use-motion-config"
import { Button } from "@/registry/ui/button"
import { ConnectAppPanel, ConnectAppSwitchRow } from "@/registry/ui/connect-app-dialog"
import { Skeleton } from "@/registry/ui/skeleton"
import { Textarea } from "@/registry/ui/textarea"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/registry/ui/empty"

import type {
  ProfileAssistInput, ProfileAssistResult, ProfileExtras, SetupModelPick,
  Readiness, ResearchFirstRun, ResearchOnboardingProps, ResearchProfileAnswer, ResearchProfileAnswers,
} from "./research-types"

interface ReadinessView {
  label: string
  icon: LucideIcon
  iconClass: string
  badgeClass: string
}

function readinessView(status: Readiness): ReadinessView {
  switch (status) {
    case "ready":
      return {
        label: "已就绪",
        icon: CircleCheckIcon,
        iconClass: "text-success",
        badgeClass: "bg-success/15 text-success",
      }
    case "missing":
      return {
        label: "未配置",
        icon: CircleAlertIcon,
        iconClass: "text-warning",
        badgeClass: "bg-warning/15 text-warning",
      }
    case "failed":
      return {
        label: "不可用",
        icon: CircleXIcon,
        iconClass: "text-destructive",
        badgeClass: "bg-destructive/10 text-destructive",
      }
    default: {
      const unreachable: never = status
      return unreachable
    }
  }
}

function ResearchOnboarding({ checks, onClose }: ResearchOnboardingProps) {
  const readyCount = checks.filter((check) => check.status === "ready").length

  return (
    <section
      data-slot="research-onboarding"
      aria-label="引导"
      className="@container/onboarding flex min-h-0 w-full min-w-0 flex-1 flex-col overflow-y-auto bg-background text-foreground"
    >
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-4 py-8">
        <div className="flex min-w-0 items-start justify-between gap-4">
          <div className="flex min-w-0 flex-col gap-1">
            <h1 className="truncate text-xl font-semibold tracking-tight">
              开始之前
            </h1>
            <p className="text-sm text-muted-foreground tabular-nums">
              环境清单：{readyCount} / {checks.length} 项已就绪
            </p>
          </div>
          <Button type="button" variant="outline" onClick={onClose}>
            关闭引导
          </Button>
        </div>

        {checks.length === 0 ? (
          <Empty className="border p-4 md:p-6">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <ClipboardListIcon />
              </EmptyMedia>
              <EmptyTitle className="text-base">没有需要检查的项</EmptyTitle>
              <EmptyDescription>
                环境清单为空，暂时没有需要配置的内容。
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <ul className="flex flex-col gap-3">
            {checks.map((check) => {
              const view = readinessView(check.status)
              const Icon = view.icon
              return (
                <li
                  key={check.id}
                  data-slot="research-onboarding-check"
                  data-status={check.status}
                  className="flex min-w-0 items-start gap-3 rounded-xl border bg-card p-4 text-card-foreground"
                >
                  <Icon
                    aria-hidden
                    className={cn("mt-0.5 size-5 shrink-0", view.iconClass)}
                  />
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="min-w-0 flex-1 truncate text-sm font-medium">
                        {check.label}
                      </span>
                      <span
                        className={cn(
                          "shrink-0 rounded-full px-2 py-0.5 text-xs",
                          view.badgeClass
                        )}
                      >
                        {view.label}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {check.detail}
                    </p>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </section>
  )
}

export { ResearchOnboarding }

/** These are long-lived researcher attributes, not a prompt for the current project. */
export const PROFILE_CARDS = [
  { id: "background", label: "研究背景", question: "你现在处于哪个科研阶段？", hint: "可以多选，也可以用自己的话介绍研究背景。", tags: ["本科生", "硕士研究生", "博士研究生", "博士后", "高校教师", "工程师"], example: "例如，我刚加入实验室，正在学习怎么读论文。" },
  { id: "fields", label: "研究领域", question: "你长期关注哪些研究方向？", hint: "选择常接触的领域，不用填写具体课题。", tags: ["数学与统计", "计算机科学", "工程技术", "自然科学", "生命科学", "人文社科"], example: "例如，城市气候、空间数据分析。" },
  { id: "skills", label: "经验与能力", question: "哪些研究方法或工具你已经很熟悉？", hint: "选出能独立完成的工作，也可以写下常用工具。", tags: ["文献调研", "实验设计", "数据分析", "编程建模", "访谈与田野调查", "论文写作"], example: "例如，我常用 Python 清理数据和绘图。" },
  { id: "knowledge", label: "知识基础", question: "哪些知识你希望小准讲得更细？", hint: "标出想补强的部分，或说明已经掌握的基础。", tags: ["基础概念", "数学推导", "统计方法", "代码实现", "实验原理", "英文术语"], example: "例如，熟悉微积分，但还不太了解贝叶斯统计。" },
  { id: "collaboration", label: "协作方式", question: "你希望小准怎样和你讨论问题？", hint: "选出适合你的沟通方式。", tags: ["先讲结论", "逐步推导", "列出选项再决定", "边问边做", "用例子解释", "主动质疑假设"], example: "例如，先告诉我关键分歧，再讲细节。" },
  { id: "rhythm", label: "工作节奏", question: "你通常什么时候能专心做研究？", hint: "用来描述习惯，不会创建日程或定时提醒。", tags: ["清晨", "上午", "下午", "工作日晚上", "深夜", "周末整段时间"], example: "例如，平日只有零散时间，周六可以集中写作。" },
  { id: "goals", label: "长期目标", question: "接下来一两年，你更想实现什么？", hint: "不用给出期限，选出你在意的方向就好。", tags: ["打好科研基础", "发表论文", "完成学位", "继续深造", "进入研究机构", "推动成果落地"], example: "例如，我想能独立设计并完成一项小研究。" },
  { id: "boundaries", label: "偏好与边界", question: "有哪些习惯或边界需要小准记住？", hint: "这些是协作偏好，不会改变文件、网络或工具权限。", tags: ["使用中文", "保留英文术语", "标出不确定性", "引用定位到页", "修改前先问我", "少用缩写"], example: "例如，不要未经确认就改动我的原始数据。" },
] as const

const emptyAnswer = (): ResearchProfileAnswer => ({ selected: [], lines: [] })
const cardLabels = PROFILE_CARDS.map((card) => card.label)
export function profileItems(answer?: ResearchProfileAnswer) {
  if (!answer) return []
  return [...new Set([...answer.selected, ...answer.lines].map((line) => line.trim()).filter(Boolean))]
}

function ProfileProgress({ count }: { count: number }) {
  return (
    <div className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground tabular-nums" role="status">
      已填 {count} / {PROFILE_CARDS.length}
      <svg aria-hidden viewBox="0 0 24 24" className="size-7 -rotate-90 fill-none" strokeWidth="2.5">
        <circle cx="12" cy="12" r="9" className="stroke-muted" />
        <circle cx="12" cy="12" r="9" pathLength={PROFILE_CARDS.length} strokeDasharray={`${count} ${PROFILE_CARDS.length}`} strokeLinecap="round" className="stroke-chart-1" />
      </svg>
    </div>
  )
}

function ProfileQuestion({ card, answer, disabled, onChange }: {
  card: (typeof PROFILE_CARDS)[number]
  answer: ResearchProfileAnswer
  disabled: boolean
  onChange: (answer: ResearchProfileAnswer) => void
}) {
  return (
    <fieldset disabled={disabled} data-slot="research-profile-question" className="grid min-w-0 grid-cols-1 gap-5">
      <legend className="sr-only">{card.question}</legend>
      <div className="flex flex-wrap gap-2" role="group" aria-label={`${card.label}，可多选`}>
        {card.tags.map((tag) => {
          const selected = answer.selected.includes(tag)
          return (
            <Button key={tag} type="button" variant={selected ? "default" : "outline"} size="sm" aria-pressed={selected}
              onClick={() => onChange({ ...answer, selected: selected ? answer.selected.filter((item) => item !== tag) : [...answer.selected, tag] })}>
              {selected ? <CheckIcon aria-hidden /> : null}{tag}
            </Button>
          )
        })}
      </div>
      <label className="grid min-w-0 gap-2 text-sm">
        <span>自己补充 <span className="text-xs text-muted-foreground">（选填，每行一条）</span></span>
        <Textarea rows={3} maxLength={3600} className="max-h-40 resize-none" value={answer.lines.join("\n")} placeholder={card.example}
          onChange={(event) => onChange({ ...answer, lines: event.target.value.split("\n") })} />
      </label>
    </fieldset>
  )
}

/** A host receipt, not optimistic selection, advances each persisted step. */
export function ResearchSetup({ setup, reducedMotion = false }: { setup: ResearchFirstRun; reducedMotion?: boolean }) {
  if (setup.status) {
    return (
      <div data-slot="research-setup-status" className="grid h-full place-items-center overflow-auto p-4">
        {setup.status === "loading" ? (
          <div role="status" className="grid w-full max-w-md gap-4 text-sm text-muted-foreground">
            正在读取研究者画像…<Skeleton className="h-8 w-2/3" /><Skeleton className="h-24 w-full" />
          </div>
        ) : (
          <Empty>
            <EmptyHeader><EmptyTitle>暂时读不到画像</EmptyTitle><EmptyDescription>没有覆盖原有记录。可以重试，也可以先进入工作台。</EmptyDescription></EmptyHeader>
            <div className="flex flex-wrap gap-2">
              {setup.onDefer ? <Button type="button" variant="ghost" onClick={setup.onDefer}>暂不设置</Button> : null}
              {setup.onReload ? <Button type="button" onClick={setup.onReload}>重新读取</Button> : null}
            </div>
          </Empty>
        )}
      </div>
    )
  }
  return <SetupDeck setup={setup} reducedMotion={reducedMotion} />
}

function SetupDeck({ setup, reducedMotion }: { setup: ResearchFirstRun; reducedMotion: boolean }) {
  const { model, settings } = setup
  const [answers, setAnswers] = React.useState<ResearchProfileAnswers>(setup.answers ?? {})
  const [page, setPage] = React.useState(setup.initialStep ?? PROFILE_CARDS[0].id)
  const [editing, setEditing] = React.useState(false)
  const confirmed = setup.profileConfirmed === true
  const [choice, setChoice] = React.useState<SetupModelPick>()
  const [assistantPick, setAssistantPick] = React.useState<SetupModelPick>()
  const [extras, setExtras] = React.useState<ProfileExtras>(setup.extras ?? {})
  const [followIndex, setFollowIndex] = React.useState<number | null>(null)
  const [result, setResult] = React.useState<ProfileAssistResult>()
  const [generating, setGenerating] = React.useState<ProfileAssistInput["kind"]>()
  const [aiError, setAiError] = React.useState("")
  const request = React.useRef<AbortController | null>(null)
  React.useEffect(() => () => { request.current?.abort() }, [])
  const [overrides, setOverrides] = React.useState<Record<string, boolean>>({})
  const [saving, setSaving] = React.useState(false)
  const [error, setError] = React.useState("")
  const lock = React.useRef(false)
  const panel = React.useRef<HTMLDivElement>(null)
  const motion = useMotionConfig(panel)
  const animate = motion.shouldAnimate && !reducedMotion
  const index = PROFILE_CARDS.findIndex((item) => item.id === page)
  const card = PROFILE_CARDS[index]
  const review = page === "review"
  const count = PROFILE_CARDS.filter((item) => profileItems(answers[item.id]).length).length
  const answer = card ? answers[card.id] ?? emptyAnswer() : emptyAnswer()
  const hasAnswer = profileItems(answer).length > 0
  const settingIndex = settings.findIndex((row) => row.id === page)
  const setting = settings[settingIndex]
  const modelStep = !card && !review && !setting
  const labels = ["对话模型", ...settings.map((row) => row.label)]
  const last = !card && !review && settingIndex === settings.length - 1
  const baseline = { key: model.current, effort: model.effort }
  const selectedModel = choice ?? baseline
  const aiModel = assistantPick ?? baseline
  const modelChanged = modelStep && choice !== undefined && (choice.key !== model.current || choice.effort !== model.effort)
  const supplement = followIndex === null ? undefined : extras.followups?.[followIndex]
  const busy = saving || Boolean(generating)
  const freeText = answer.lines.join("\n").trim()
  const showAssist = Boolean(setup.onAssist && (review ? count : card && freeText.length >= 4))
  const canGenerate = model.state === "available" && model.options.some(item => item.id === aiModel.key)
  const answered = extras.followups?.filter(item => item.answer.trim()) ?? []
  const settingChanged = setting && overrides[setting.id] !== undefined && overrides[setting.id] !== setting.value
  const nextCard = PROFILE_CARDS[index + 1]?.id ?? "review"
  const pageKey = supplement ? `question-${followIndex}` : page
  const previous = React.useRef(pageKey)
  React.useEffect(() => {
    if (previous.current === pageKey) return
    previous.current = pageKey
    panel.current?.querySelector("h2")?.focus()
  }, [pageKey])

  function cancelAssist() {
    request.current?.abort()
    request.current = null
    setGenerating(undefined)
    setAiError("")
    setResult(undefined)
  }
  function move(next: string) {
    cancelAssist()
    setFollowIndex(null)
    setError("")
    setPage(next)
  }
  async function run(task: () => Promise<void>) {
    if (lock.current) return
    lock.current = true
    setSaving(true)
    setError("")
    try { await task() }
    catch (cause) { setError(cause instanceof Error ? cause.message : "未能保存，请重试。") }
    finally { lock.current = false; setSaving(false) }
  }
  async function saveExtras(next: ProfileExtras, nextAnswers = answers) {
    await setup.onDraft(nextAnswers, "review", next)
    setExtras(next)
    setAnswers(nextAnswers)
    setResult(undefined)
  }
  async function ask(input: ProfileAssistInput) {
    if (!setup.onAssist || !canGenerate || request.current || lock.current) return
    const controller = new AbortController()
    request.current = controller
    setGenerating(input.kind)
    setAiError("")
    setError("")
    setResult(undefined)
    try {
      const response = await setup.onAssist(input, aiModel, controller.signal)
      if (controller.signal.aborted || request.current !== controller) return
      if (response.kind !== input.kind) throw new Error("模型返回的内容不匹配，请重试。")
      if (response.kind === "summary") {
        setGenerating(undefined)
        await run(() => saveExtras({ ...extras, summary: response.summary }))
      } else if (response.kind === "questions" && response.questions.length) {
        const rows = response.questions.map(question => ({ question, answer: extras.followups?.find(old => old.question === question)?.answer ?? "" }))
        setGenerating(undefined)
        await run(async () => {
          await saveExtras({ ...extras, followups: rows })
          setFollowIndex(0)
        })
      } else setResult(response)
    } catch (cause) {
      if (!controller.signal.aborted) setAiError(cause instanceof Error ? cause.message : "画像助手暂不可用，仍可手动填写。")
    } finally {
      if (request.current === controller) { request.current = null; setGenerating(undefined) }
    }
  }
  function changeAnswer(value: ResearchProfileAnswer) {
    if (!card) return
    cancelAssist()
    setAnswers({ ...answers, [card.id]: value })
    setExtras(current => current.followups ? { followups: current.followups } : {})
    setError("")
  }
  function nextFollowup(target: number | null) {
    void run(async () => {
      await saveExtras(extras)
      setFollowIndex(target)
    })
  }
  async function checkpoint(next: string, skip = false) {
    const nextAnswers = { ...answers }
    if (card) {
      const lines = [...new Set(answer.lines.map((line) => line.trim()).filter(Boolean))]
      if (skip || !hasAnswer) delete nextAnswers[card.id]
      else {
        if (lines.length > 12 || lines.some((line) => line.length > 300)) throw new Error("最多补充 12 条，每条不超过 300 字。")
        nextAnswers[card.id] = { selected: answer.selected, lines }
      }
    }
    const kept = skip && hasAnswer ? (extras.followups ? { followups: extras.followups } : {}) : extras
    await setup.onDraft(nextAnswers, next, kept)
    setExtras(kept)
    setAnswers(nextAnswers)
    setEditing(false)
    move(next)
  }
  async function advance() {
    if (card) return checkpoint(editing ? "review" : nextCard)
    if (review) {
      if (!count) return
      await setup.onConfirm(answers, extras)
      setExtras(extras.summary ? { summary: extras.summary } : {})
      return move("model")
    }
    if (modelChanged) {
      await model.onSave(selectedModel.key, selectedModel.effort)
      setChoice(undefined)
    }
    if (setting && settingChanged) await setting.onSave(overrides[setting.id]!)
    if (last) return setup.onFinish()
    move(settings[settingIndex + 1]!.id)
  }
  function back() {
    if (card || review) {
      const target = review ? PROFILE_CARDS[PROFILE_CARDS.length - 1]!.id : editing ? "review" : PROFILE_CARDS[index - 1]?.id
      if (target) void run(() => checkpoint(target))
    } else if (modelStep) {
      setChoice(undefined)
      move(count ? "review" : PROFILE_CARDS[0].id)
    }
    else {
      if (setting) setOverrides((values) => ({ ...values, [setting.id]: setting.value }))
      move(settings[settingIndex - 1]?.id ?? "model")
    }
  }
  const skipProfile = () => void run(async () => {
    const retained = await setup.onSkipProfile()
    setAnswers(retained)
    setExtras({})
    setEditing(false)
    move("model")
  })
  function acceptAdditions(additions: Record<string, string[]>) {
    void run(async () => {
      const next = { ...answers }
      for (const { id } of PROFILE_CARDS) {
        const rows = additions[id]
        if (!rows?.length) continue
        const old = next[id] ?? emptyAnswer()
        const lines = [...new Set([...old.lines, ...rows])].filter(line => !old.selected.includes(line))
        if (lines.length > 12) throw new Error("部分小节超过 12 条，请先精简再合入。")
        next[id] = { ...old, lines }
      }
      await saveExtras({}, next)
    })
  }
  const heading = supplement?.question ?? card?.question ?? (review ? "这样介绍你，合适吗？" : setting?.question ?? "对话时使用哪个模型？")
  const description = supplement ? "补充回答先保留在草稿里，整理并采纳后才会进入画像。" : card?.hint ?? (review
    ? confirmed && !count ? "本次没有填写内容。保留原画像后，科研对话仍会使用上次确认的版本。" : "确认后，这份画像会随科研对话发给所选模型。只有你填过的内容会被使用。"
    : setting?.hint ?? "默认沿用 DSH。更换默认模型也会影响普通 DSH 对话，不会自动试发消息。")
  const picker = (pick: SetupModelPick, onChange: (next: SetupModelPick) => void) => (
    <div className="min-w-0 max-w-full" inert={busy}>
      {model.renderPicker?.(pick, onChange) ?? <span className="text-sm text-muted-foreground">{model.options.find(option => option.id === pick.key)?.label || "尚未选择模型"}</span>}
    </div>
  )
  const assistant = showAssist && !supplement ? (
    <div data-slot="profile-assistant" className="grid min-w-0 grid-cols-1 gap-2 border-t pt-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground"><SparklesIcon aria-hidden className="size-4 text-chart-1" />画像助手</span>
        {model.state === "available" ? picker(aiModel, next => { cancelAssist(); setAssistantPick(next) }) : (
          <span className="text-xs text-muted-foreground">{model.state === "loading" ? "读取模型中…" : "模型不可用，可继续手填"}</span>
        )}
      </div>
      <p className="text-xs leading-5 text-muted-foreground">
        {setup.preview ? "演示建议，不调用模型。" : card ? "点击后仅发送本题补充文字，可能计费。" : "点击后将已填画像发送给所选模型，整理草稿还会发送补问回答，可能计费。"}
        选模仅限画像助手。
      </p>
      {generating ? (
        <div className="flex items-center justify-between gap-2 text-sm" role="status">
          <span>{generating === "polish" ? "正在润色…" : generating === "questions" ? "正在准备补问…" : generating === "organize" ? "正在整理草稿…" : "正在写画像速写…"}</span>
          <Button type="button" size="sm" variant="outline" onClick={cancelAssist}>取消</Button>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          {card ? (
            <Button type="button" variant="outline" size="sm" disabled={!canGenerate || saving} onClick={() => void ask({ kind: "polish", section: card.id, text: freeText })}>帮我理成一条</Button>
          ) : (
            <>
              <Button type="button" variant="outline" size="sm" disabled={!canGenerate || saving} onClick={() => void ask({ kind: "summary", answers })}>{extras.summary ? "重写速写" : "生成画像速写"}</Button>
              {extras.followups?.length ? (
                <Button type="button" variant="outline" size="sm" disabled={saving} onClick={() => { cancelAssist(); setFollowIndex(0) }}>继续补问（{answered.length}/{extras.followups.length}）</Button>
              ) : (
                <Button type="button" variant="outline" size="sm" disabled={!canGenerate || saving} onClick={() => void ask({ kind: "questions", answers })}>让小准再问几个问题</Button>
              )}
              {answered.length > 0 ? <Button type="button" variant="outline" size="sm" disabled={!canGenerate || saving} onClick={() => void ask({ kind: "organize", answers, followups: answered })}>整理补问为草稿</Button> : null}
            </>
          )}
          {!canGenerate && model.onRetry ? <Button type="button" size="sm" variant="ghost" onClick={model.onRetry}>重新检测</Button> : null}
        </div>
      )}
      {aiError ? <p role="alert" className="text-sm text-destructive">{aiError}</p> : null}
      {result?.kind === "polish" ? (
        <div className="grid min-w-0 gap-2 text-sm">
          {result.bullets.map((line) => (
            <div key={line} className="flex min-w-0 items-center justify-between gap-2">
              <p className="min-w-0 break-words">{line}</p>
              <Button type="button" size="xs" variant="outline" disabled={answer.lines.length >= 12 || profileItems(answer).includes(line)} onClick={() => changeAnswer({ ...answer, lines: [...answer.lines, line] })}>用这句</Button>
            </div>
          ))}
          <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">采用后追加一行，保留原文。<Button type="button" size="xs" variant="ghost" onClick={cancelAssist}>不用</Button></div>
        </div>
      ) : null}
      {result?.kind === "questions" && !result.questions.length ? <p role="status" className="text-sm text-muted-foreground">暂无需要补充的问题。</p> : null}
      {result?.kind === "organize" ? (
        <div className="grid gap-2 rounded-lg bg-muted/50 p-3 text-sm">
          {Object.keys(result.additions).length ? (
            <>
              <p className="font-medium">建议追加的内容</p>
              {PROFILE_CARDS.map(item => result.additions[item.id]?.map(line => <p key={`${item.id}:${line}`} className="break-words">{item.label}：{line}</p>))}
              <div className="flex flex-wrap gap-2">
                <Button type="button" size="sm" variant="outline" disabled={saving} onClick={() => acceptAdditions(result.additions)}>加入待确认稿</Button>
                <Button type="button" size="sm" variant="ghost" disabled={saving} onClick={cancelAssist}>不用</Button>
              </div>
            </>
          ) : <p>暂无可追加内容，原回答已保留。</p>}
        </div>
      ) : null}
      {review && answered.length > 0 ? <p className="text-xs text-muted-foreground">补问尚未合入。直接确认将舍弃补问回答，只采用下方八项。</p> : null}
      {review && extras.summary ? <div className="space-y-1 rounded-lg bg-muted/50 p-3"><p className="text-xs font-medium text-muted-foreground">画像速写 · 不替代原回答</p><p className="break-words whitespace-pre-line text-sm leading-6">{extras.summary}</p></div> : null}
    </div>
  ) : null
  const action = card ? (editing ? "返回复核" : index === PROFILE_CARDS.length - 1 ? "查看画像" : "下一题")
    : review ? "确认画像" : last ? "完成设置" : modelChanged || settingChanged ? "保存并继续" : "下一步"

  return (
    <section data-slot="research-setup" data-step={page} aria-label="科研工作台首启引导" className="@container flex h-full min-h-0 w-full min-w-0 flex-col overflow-y-auto bg-background text-foreground">
      <div className="mx-auto my-auto w-full min-w-0 max-w-xl px-3 py-8 @lg:px-5">
        <div className="mb-4 flex min-w-0 items-center justify-between gap-2">
          <p className="flex items-center gap-2 text-sm font-medium">
            <span aria-hidden className="grid size-6 place-items-center rounded-lg bg-primary text-xs text-primary-foreground">准</span>
            {card || review ? "建立研究者画像" : "科研工作台设置"}
          </p>
          {card || (review && !supplement && count > 0) ? <Button type="button" size="xs" variant="ghost" disabled={busy} onClick={skipProfile}>{confirmed ? "保留原画像" : "跳过画像"}</Button> : null}
        </div>
        <div className="relative isolate min-w-0">
          {card ? <div aria-hidden className="absolute inset-x-3 inset-y-0 -z-10 translate-y-2 rounded-2xl border bg-card shadow-xs" /> : null}
          <ConnectAppPanel
            variant="embedded" animate={animate} ref={motion.ref} stickyActions={review && !supplement}
            steps={supplement ? extras.followups!.map((_, i) => `补充提问 ${i + 1}`) : card ? cardLabels : review ? ["画像复核"] : labels}
            step={followIndex ?? (card ? index : review ? 0 : settingIndex + 1)}
            progressExtra={!supplement && (card || review) ? <ProfileProgress count={count} /> : undefined}
            heading={heading} description={description}
            footer={supplement && followIndex !== null ? (
              <>
                <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={() => nextFollowup(null)}>返回复核</Button>
                <div className="ml-auto flex flex-wrap gap-2">
                  {followIndex > 0 ? <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={() => nextFollowup(followIndex - 1)}>上一问</Button> : null}
                  <Button type="button" disabled={busy} onClick={() => nextFollowup(followIndex + 1 < extras.followups!.length ? followIndex + 1 : null)}>{followIndex + 1 === extras.followups!.length ? "完成补问" : supplement.answer.trim() ? "下一问" : "跳过这问"}</Button>
                </div>
              </>
            ) : (
              <>
                {index === 0 && !editing ? <span /> : <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={back}><ArrowLeftIcon aria-hidden />上一步</Button>}
                <div className="ml-auto flex flex-wrap justify-end gap-2">
                  {card && !editing && hasAnswer ? <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={() => void run(() => checkpoint(nextCard, true))}>跳过本题</Button> : null}
                  {review && !count ? <Button type="button" disabled={busy} onClick={skipProfile}>{confirmed ? "保留原画像" : "暂不建立画像"}</Button> : (
                    <Button type="button" disabled={busy} onClick={() => void run(advance)}>
                      {saving ? "正在保存…" : card && !hasAnswer && !editing && index < PROFILE_CARDS.length - 1 ? "跳过本题" : action}
                      {last ? <CheckIcon aria-hidden /> : <ArrowRightIcon aria-hidden />}
                    </Button>
                  )}
                </div>
              </>
            )}
          >
            <div key={pageKey} aria-busy={busy} className={cn("grid min-w-0 grid-cols-1 gap-3", animate && "motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-right-1 motion-safe:duration-150")}>
              {supplement ? (
                <Textarea aria-label="补充回答" placeholder="写下你的想法，也可以先跳过。" rows={4} maxLength={2000} disabled={busy} value={supplement.answer} onChange={event => {
                  const text = event.target.value
                  setExtras({ ...extras, followups: extras.followups!.map((item, i) => i === followIndex ? { ...item, answer: text } : item) })
                }} />
              ) : card ? (
                <>
                  <ProfileQuestion card={card} answer={answer} disabled={saving} onChange={changeAnswer} />
                  {assistant}
                </>
              ) : review ? (
                <>
                {assistant}
                <ul aria-label="画像内容" className="min-w-0 divide-y [&_button]:scroll-mb-20">
                  {PROFILE_CARDS.map((item) => {
                    const lines = profileItems(answers[item.id])
                    return (
                      <li key={item.id} className="flex min-w-0 items-start justify-between gap-3 py-2">
                        <div className="min-w-0">
                          <p className="text-sm font-medium">{item.label}</p>
                          <p className="break-words whitespace-pre-line text-sm text-muted-foreground">{lines.join("\n") || "未填写"}</p>
                        </div>
                        <Button type="button" variant="ghost" size="xs" aria-label={`修改${item.label}`} disabled={busy} onClick={() => { setEditing(true); move(item.id) }}><PencilIcon aria-hidden />{lines.length ? "修改" : "补充"}</Button>
                      </li>
                    )
                  })}
                </ul>
                </>
              ) : setting ? (
                <ConnectAppSwitchRow title={setting.title} body={setting.detail} checked={overrides[setting.id] ?? setting.value} disabled={saving} onChange={(value) => setOverrides({ ...overrides, [setting.id]: value })} />
              ) : model.state === "loading" ? (
                <div role="status" className="grid gap-2 text-sm text-muted-foreground">正在读取模型目录…<Skeleton className="h-9 w-full" /></div>
              ) : model.state !== "available" || !model.options.length ? (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p role="status" className="text-sm text-muted-foreground">{model.state === "failed" ? "模型目录暂不可用。" : "DSH 尚未提供可用模型。"}可以先继续。</p>
                  {model.onRetry ? <Button type="button" variant="outline" size="sm" disabled={saving} onClick={model.onRetry}><RefreshCwIcon aria-hidden />重新检测</Button> : null}
                </div>
              ) : picker(selectedModel, setChoice)}
              {error ? (
                <div role="alert" className="flex flex-wrap items-center justify-between gap-2">
                  <p className="min-w-0 break-words text-sm text-destructive">{error}</p>
                  {setup.onReload ? <Button type="button" size="xs" variant="outline" onClick={setup.onReload}>重载已保存内容</Button> : null}
                </div>
              ) : null}
            </div>
          </ConnectAppPanel>
        </div>
        {card ? <p className="mt-6 text-center text-xs leading-5 text-muted-foreground">{setup.preview ? "预览中的回答只在本页保留。" : "翻页时保存本地草稿。确认前不会用于对话。"}</p> : null}
      </div>
    </section>
  )
}

export type ProfileRailStepId = (typeof PROFILE_CARDS)[number]["id"] | "review"

export interface ResearchProfileRailContentProps {
  readonly setup: ResearchFirstRun
  readonly activeStep: ProfileRailStepId
  readonly answers: ResearchProfileAnswers
  readonly extras: ProfileExtras
  readonly onAnswersChange: (next: ResearchProfileAnswers) => void
  readonly onExtrasChange: (next: ProfileExtras) => void
  readonly onSelectStep: (step: ProfileRailStepId) => void
  readonly busy?: boolean
}

/**
 * Rail-embedded M4 researcher profile content: strips duplicate outer steppers
 * so the unified 4-stage shell's left vertical rail owns all navigation.
 */
export function ResearchProfileRailContent({
  setup,
  activeStep,
  answers,
  extras,
  onAnswersChange,
  onExtrasChange,
  onSelectStep,
  busy: externalBusy = false,
}: ResearchProfileRailContentProps) {
  const { model } = setup
  const [assistantPick, setAssistantPick] = React.useState<SetupModelPick>()
  const [followIndex, setFollowIndex] = React.useState<number | null>(null)
  const [result, setResult] = React.useState<ProfileAssistResult>()
  const [generating, setGenerating] = React.useState<ProfileAssistInput["kind"]>()
  const [aiError, setAiError] = React.useState("")
  const requestRef = React.useRef<AbortController | null>(null)

  React.useEffect(() => () => { requestRef.current?.abort() }, [])

  const card = PROFILE_CARDS.find((item) => item.id === activeStep)
  const isReview = activeStep === "review"
  const count = PROFILE_CARDS.filter((item) => profileItems(answers[item.id]).length).length
  const answer = card ? answers[card.id] ?? emptyAnswer() : emptyAnswer()
  const baseline = { key: model.current, effort: model.effort }
  const aiModel = assistantPick ?? baseline
  const freeText = answer.lines.join("\n").trim()
  const showAssist = Boolean(setup.onAssist && (isReview ? count > 0 : card && freeText.length >= 4))
  const canGenerate = model.state === "available" && model.options.some((item) => item.id === aiModel.key)
  const answered = extras.followups?.filter((item) => item.answer.trim()) ?? []
  const supplement = followIndex === null ? undefined : extras.followups?.[followIndex]
  const busy = externalBusy || Boolean(generating)

  function cancelAssist() {
    requestRef.current?.abort()
    requestRef.current = null
    setGenerating(undefined)
    setAiError("")
    setResult(undefined)
  }

  React.useEffect(() => {
    cancelAssist()
    setFollowIndex(null)
  }, [activeStep])

  async function ask(input: ProfileAssistInput) {
    if (!setup.onAssist || !canGenerate || requestRef.current || externalBusy) return
    const controller = new AbortController()
    requestRef.current = controller
    setGenerating(input.kind)
    setAiError("")
    setResult(undefined)
    try {
      const response = await setup.onAssist(input, aiModel, controller.signal)
      if (controller.signal.aborted || requestRef.current !== controller) return
      if (response.kind !== input.kind) throw new Error("模型返回的内容不匹配，请重试。")
      if (response.kind === "summary") {
        onExtrasChange({ ...extras, summary: response.summary })
      } else if (response.kind === "questions" && response.questions.length) {
        const rows = response.questions.map((question) => ({
          question,
          answer: extras.followups?.find((old) => old.question === question)?.answer ?? "",
        }))
        onExtrasChange({ ...extras, followups: rows })
        setFollowIndex(0)
      } else {
        setResult(response)
      }
    } catch (cause) {
      if (!controller.signal.aborted) {
        setAiError(cause instanceof Error ? cause.message : "画像助手暂不可用，仍可手动填写。")
      }
    } finally {
      if (requestRef.current === controller) {
        requestRef.current = null
        setGenerating(undefined)
      }
    }
  }

  function changeAnswer(value: ResearchProfileAnswer) {
    if (!card) return
    cancelAssist()
    onAnswersChange({ ...answers, [card.id]: value })
    onExtrasChange(extras.followups ? { followups: extras.followups } : {})
  }

  function acceptAdditions(additions: Record<string, string[]>) {
    const next = { ...answers }
    for (const { id } of PROFILE_CARDS) {
      const rows = additions[id]
      if (!rows?.length) continue
      const old = next[id] ?? emptyAnswer()
      const lines = [...new Set([...old.lines, ...rows])].filter((line) => !old.selected.includes(line))
      if (lines.length <= 12) next[id] = { ...old, lines }
    }
    onAnswersChange(next)
    onExtrasChange({})
    setResult(undefined)
  }

  const heading = supplement?.question ?? card?.question ?? "这样介绍你，合适吗？"
  const description = supplement
    ? "补充回答先保存在草稿里，整理并采纳后才会进入画像。"
    : card?.hint ?? "确认后，这份画像会随科研对话发给所选模型；只有你填过的内容会被使用。"

  return (
    <div data-slot="research-profile-rail" className="flex min-w-0 flex-col gap-5">
      <div className="flex min-w-0 items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <h2 className="text-lg font-semibold tracking-tight text-foreground">{heading}</h2>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
        <ProfileProgress count={count} />
      </div>

      {supplement && followIndex !== null ? (
        <div className="flex flex-col gap-3">
          <Textarea
            aria-label="补充回答"
            placeholder="写下你的想法，也可以先跳过。"
            rows={4}
            maxLength={2000}
            disabled={busy}
            value={supplement.answer}
            onChange={(event) => {
              const text = event.target.value
              onExtrasChange({
                ...extras,
                followups: extras.followups!.map((item, i) => (i === followIndex ? { ...item, answer: text } : item)),
              })
            }}
          />
          <div className="flex items-center justify-between gap-2">
            <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={() => setFollowIndex(null)}>
              返回复核
            </Button>
            <div className="flex items-center gap-2">
              {followIndex > 0 ? (
                <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={() => setFollowIndex(followIndex - 1)}>
                  上一问
                </Button>
              ) : null}
              <Button
                type="button"
                size="sm"
                disabled={busy}
                onClick={() => setFollowIndex(followIndex + 1 < extras.followups!.length ? followIndex + 1 : null)}
              >
                {followIndex + 1 === extras.followups!.length ? "完成补问" : supplement.answer.trim() ? "下一问" : "跳过这问"}
              </Button>
            </div>
          </div>
        </div>
      ) : card ? (
        <ProfileQuestion card={card} answer={answer} disabled={busy} onChange={changeAnswer} />
      ) : (
        <ul aria-label="画像内容" className="min-w-0 divide-y rounded-xl border bg-card px-4">
          {PROFILE_CARDS.map((item) => {
            const lines = profileItems(answers[item.id])
            return (
              <li key={item.id} className="flex min-w-0 items-start justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground">{item.label}</p>
                  <p className="break-words whitespace-pre-line text-xs text-muted-foreground">
                    {lines.join(" · ") || "未填写"}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  aria-label={`修改${item.label}`}
                  disabled={busy}
                  onClick={() => onSelectStep(item.id)}
                >
                  <PencilIcon aria-hidden />
                  {lines.length ? "修改" : "补充"}
                </Button>
              </li>
            )
          })}
        </ul>
      )}

      {showAssist && !supplement ? (
        <div data-slot="profile-assistant" className="grid min-w-0 grid-cols-1 gap-2 rounded-xl border bg-muted/30 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <SparklesIcon aria-hidden className="size-4 text-primary" />
              画像助手
            </span>
            {model.state === "available" && model.renderPicker ? (
              <div className="min-w-0 max-w-full" inert={busy}>
                {model.renderPicker(aiModel, (next) => {
                  cancelAssist()
                  setAssistantPick(next)
                })}
              </div>
            ) : (
              <span className="text-xs text-muted-foreground">
                {model.state === "loading" ? "读取模型中…" : "先在阶段 2 配通模型后可用"}
              </span>
            )}
          </div>
          {generating ? (
            <div className="flex items-center justify-between gap-2 text-sm" role="status">
              <span>
                {generating === "polish"
                  ? "正在润色…"
                  : generating === "questions"
                    ? "正在准备补问…"
                    : generating === "organize"
                      ? "正在整理草稿…"
                      : "正在写画像速写…"}
              </span>
              <Button type="button" size="sm" variant="outline" onClick={cancelAssist}>
                取消
              </Button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              {card ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={!canGenerate || externalBusy}
                  onClick={() => void ask({ kind: "polish", section: card.id, text: freeText })}
                >
                  帮我理成一条
                </Button>
              ) : (
                <>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={!canGenerate || externalBusy}
                    onClick={() => void ask({ kind: "summary", answers })}
                  >
                    {extras.summary ? "重写速写" : "生成画像速写"}
                  </Button>
                  {extras.followups?.length ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={externalBusy}
                      onClick={() => {
                        cancelAssist()
                        setFollowIndex(0)
                      }}
                    >
                      继续补问（{answered.length}/{extras.followups.length}）
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={!canGenerate || externalBusy}
                      onClick={() => void ask({ kind: "questions", answers })}
                    >
                      让小准再问几个问题
                    </Button>
                  )}
                  {answered.length > 0 ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={!canGenerate || externalBusy}
                      onClick={() => void ask({ kind: "organize", answers, followups: answered })}
                    >
                      整理补问为草稿
                    </Button>
                  ) : null}
                </>
              )}
            </div>
          )}
          {aiError ? (
            <p role="alert" className="text-xs text-destructive">
              {aiError}
            </p>
          ) : null}
          {result?.kind === "polish" ? (
            <div className="grid min-w-0 gap-2 text-sm">
              {result.bullets.map((line) => (
                <div key={line} className="flex min-w-0 items-center justify-between gap-2">
                  <p className="min-w-0 break-words">{line}</p>
                  <Button
                    type="button"
                    size="xs"
                    variant="outline"
                    disabled={answer.lines.length >= 12 || profileItems(answer).includes(line)}
                    onClick={() => changeAnswer({ ...answer, lines: [...answer.lines, line] })}
                  >
                    用这句
                  </Button>
                </div>
              ))}
            </div>
          ) : null}
          {result?.kind === "organize" && Object.keys(result.additions).length > 0 ? (
            <div className="grid gap-2 rounded-lg bg-card p-3 text-sm">
              <p className="font-medium">建议追加的内容</p>
              {PROFILE_CARDS.map((item) =>
                result.additions[item.id]?.map((line) => (
                  <p key={`${item.id}:${line}`} className="break-words text-xs text-muted-foreground">
                    {item.label}：{line}
                  </p>
                )),
              )}
              <div className="flex flex-wrap gap-2">
                <Button type="button" size="sm" variant="outline" onClick={() => acceptAdditions(result.additions)}>
                  加入待确认稿
                </Button>
                <Button type="button" size="sm" variant="ghost" onClick={cancelAssist}>
                  不用
                </Button>
              </div>
            </div>
          ) : null}
          {isReview && extras.summary ? (
            <div className="space-y-1 rounded-lg bg-card p-3">
              <p className="text-xs font-medium text-muted-foreground">画像速写 · 不替代原回答</p>
              <p className="break-words whitespace-pre-line text-sm leading-6">{extras.summary}</p>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
