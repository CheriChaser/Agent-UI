"use client"

import * as React from "react"
import {
  CheckCircle2Icon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloudDownloadIcon,
  CopyIcon,
  ExternalLinkIcon,
  FolderPlusIcon,
  GlobeIcon,
  Loader2Icon,
  Maximize2Icon,
  MessageSquarePlusIcon,
  PlayIcon,
  RefreshCwIcon,
  Settings2Icon,
  SparklesIcon,
  Trash2Icon,
  UserRoundCheckIcon,
  WalletIcon,
  XIcon,
} from "lucide-react"

import { AuthCard } from "@/registry/blocks/agent-ui/auth-card"
import { useMotionConfig } from "@/registry/hooks/use-motion-config"
import { SideRays } from "@/registry/motion/backgrounds/side-rays"
import { cn } from "@/registry/lib/utils"
import { Badge } from "@/registry/ui/badge"
import { Button } from "@/registry/ui/button"
import { Carousel, CarouselItem } from "@/registry/ui/carousel"
import { IconButton } from "@/registry/ui/icon-button"
import { Input } from "@/registry/ui/input"
import { Progress } from "@/registry/ui/progress"
import { StageStepper, type StageStepperItem } from "@/registry/ui/stage-stepper"
import { Textarea } from "@/registry/ui/textarea"

import {
  DEFAULT_SETUP_ITEMS,
  DEFAULT_SHOWCASE_SLIDES,
  resolveOnboardingMedia,
  type BackgroundSetupTask,
  type ExternalAgentBusInfo,
  type FirstRunSourceRef,
  type FirstRunTopicDraft,
  type FirstRunVisualVariant,
  type InstitutionActionResult,
  type InstitutionGatewayMode,
  type InstitutionLoginPayload,
  type InstitutionSchoolOption,
  type OnboardingStageId,
  type SetupItemSpec,
  type SetupItemStatus,
  type ShowcaseClip,
  type ShowcaseSlide,
  type ToolProbePayload,
} from "./research-first-run-data"
import { formatMicroCnyYuan } from "./research-account-dialog"
import {
  PROFILE_CARDS,
  ResearchProfileRailContent,
  profileItems,
  type ProfileRailStepId,
} from "./research-onboarding"
import type {
  ProfileExtras,
  ResearchAccountActions,
  ResearchAccountState,
  ResearchFirstRun,
  ResearchProfileAnswers,
  SetupModelPick,
} from "./research-types"

const STAGES: readonly StageStepperItem[] = [
  { id: "showcase", title: "认识工作台" },
  { id: "setup", title: "账号与环境配置" },
  { id: "profile", title: "研究者画像" },
  { id: "topic", title: "新建第一个课题" },
]

const TOPIC_STEPS = [
  { id: "basics", label: "01 课题信息" },
  { id: "sources", label: "02 关联资料" },
  { id: "confirm", label: "03 核对并创建" },
] as const

type TopicStepId = (typeof TOPIC_STEPS)[number]["id"]

export interface ResearchFirstRunModalProps {
  readonly setup: ResearchFirstRun
  readonly slides?: readonly ShowcaseSlide[]
  readonly setupItems?: readonly SetupItemSpec[]
  readonly account?: ResearchAccountState
  readonly accountActions?: ResearchAccountActions
  readonly backgroundTasks?: readonly BackgroundSetupTask[]
  readonly onStartBackgroundTask?: (itemId: string, optionId?: string) => void
  readonly onProbeTool?: (
    itemId: string,
    payload?: ToolProbePayload,
  ) => Promise<{ ready: boolean; detail: string; fingerprint?: string }>
  readonly onSaveStrategy?: (itemId: string, optionId: string, secretOrPath?: string) => Promise<void>
  readonly mineruKeyUrl?: string
  readonly onSearchSchools?: (query: string) => Promise<readonly InstitutionSchoolOption[]>
  readonly onStartInstitutionLogin?: (payload: InstitutionLoginPayload) => Promise<InstitutionActionResult>
  readonly onCancelInstitutionLogin?: () => Promise<void> | void
  readonly onProbeInstitution?: (payload: InstitutionLoginPayload) => Promise<InstitutionActionResult>
  readonly onClearInstitutionSession?: () => Promise<void> | void
  readonly externalAgentBus?: ExternalAgentBusInfo
  readonly onOpenSettingsProgress?: () => void
  readonly onExitToHost?: () => void
  readonly onDefer?: () => void
  readonly onStageChange?: (stage: OnboardingStageId) => void
  readonly onCreateTopic?: (draft: FirstRunTopicDraft) => Promise<void> | void
  readonly onOrganizeTopic?: (draft: FirstRunTopicDraft) => Promise<Partial<FirstRunTopicDraft>>
  readonly onPickFolder?: () => Promise<FirstRunSourceRef | null>
  readonly onPickSession?: () => Promise<FirstRunSourceRef | null>
  readonly sampleFolders?: readonly string[]
  readonly sampleSessions?: readonly string[]
  /** Base URL directory hosting `G01.gif` / `G01-poster.png` onboarding media assets. */
  readonly mediaBaseUrl?: string
  /** Visual direction preset for the modal shell over the dark SideRays backdrop. */
  readonly visualVariant?: FirstRunVisualVariant
  readonly initialStage?: OnboardingStageId
  readonly className?: string
}

interface LightboxMedia {
  readonly title: string
  readonly subtitle: string
  readonly src: string
}

function ClipVisualStage({
  clip,
  mediaUrl,
  posterUrl,
  isPlaying,
  shouldAnimate,
  compact = false,
  onZoom,
}: {
  readonly clip: ShowcaseClip
  readonly mediaUrl?: string | undefined
  readonly posterUrl?: string | undefined
  readonly isPlaying: boolean
  readonly shouldAnimate: boolean
  readonly compact?: boolean
  readonly onZoom?: (() => void) | undefined
}) {
  const resolvedSrc = compact
    ? (posterUrl ?? mediaUrl)
    : isPlaying && shouldAnimate
      ? (mediaUrl ?? posterUrl)
      : (posterUrl ?? mediaUrl)

  if (resolvedSrc) {
    if (compact) {
      return (
        <div data-slot="showcase-thumb-stage" className="flex w-full flex-col overflow-hidden bg-card">
          <div className="relative h-14 w-full overflow-hidden bg-foreground/95 dark:bg-muted">
            <img
              src={resolvedSrc}
              alt={clip.title}
              loading="eager"
              className="size-full object-cover"
            />
            <span className="absolute top-1 left-1 rounded bg-background/85 px-1.5 py-0.5 font-mono text-xs font-semibold text-foreground backdrop-blur-xs">
              {clip.code}
            </span>
          </div>
          <div className="flex items-center justify-between gap-1.5 px-2 py-1.5">
            <span className="truncate text-xs font-medium text-foreground">{clip.title}</span>
          </div>
        </div>
      )
    }

    return (
      <div
        data-slot="showcase-visual-stage"
        className="relative flex h-full w-full items-center justify-center overflow-hidden bg-foreground/95 dark:bg-muted/90"
      >
        <img
          src={resolvedSrc}
          alt={clip.title}
          loading="eager"
          className="size-full object-contain"
        />
        <div className="pointer-events-none absolute inset-x-2.5 top-2.5 flex items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-full border bg-background/90 px-2 py-0.5 font-mono text-xs font-semibold text-foreground backdrop-blur-xs">
            {clip.code} · {isPlaying && shouldAnimate ? "● 播放中" : "静态终帧"}
          </span>
          {onZoom ? (
            <Button
              type="button"
              size="xs"
              variant="secondary"
              onClick={onZoom}
              className="pointer-events-auto"
              aria-label={`放大预览 ${clip.code}`}
            >
              <Maximize2Icon />
              放大
            </Button>
          ) : null}
        </div>
      </div>
    )
  }

  return (
    <div
      data-slot="showcase-visual-stage"
      className={cn(
        "relative flex w-full flex-col justify-between overflow-hidden bg-muted/60 p-4",
        compact ? "h-20 p-2.5" : "h-48 p-5",
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <Badge variant={isPlaying ? "default" : "secondary"}>{clip.code}</Badge>
        <span className="truncate text-xs text-muted-foreground">{clip.tag}</span>
      </div>
      {compact ? (
        <p className="line-clamp-2 text-xs font-medium leading-snug text-foreground">{clip.title}</p>
      ) : (
        <div className="my-auto flex flex-col gap-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="inline-flex size-6 items-center justify-center rounded-full bg-primary/15 text-primary">
              <PlayIcon className="size-3" />
            </span>
            <span>{isPlaying ? "动图演示位 · 当前焦点播放中" : "悬停或点击缩略图切换播放"}</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div className="h-14 rounded-lg border bg-card/80 p-2">
              <div className="h-2 w-12 rounded-full bg-primary/35" />
              <div className="mt-2 h-2 w-full rounded-full bg-muted" />
              <div className="mt-1.5 h-2 w-2/3 rounded-full bg-muted" />
            </div>
            <div className="h-14 rounded-lg border bg-card/80 p-2">
              <div className="h-2 w-16 rounded-full bg-chart-1/40" />
              <div className="mt-2 h-2 w-5/6 rounded-full bg-muted" />
              <div className="mt-1.5 h-2 w-1/2 rounded-full bg-muted" />
            </div>
            <div className="h-14 rounded-lg border bg-card/80 p-2">
              <div className="h-2 w-10 rounded-full bg-chart-2/40" />
              <div className="mt-2 h-2 w-full rounded-full bg-muted" />
              <div className="mt-1.5 h-2 w-3/4 rounded-full bg-muted" />
            </div>
          </div>
        </div>
      )}
      {!compact ? (
        <p className="line-clamp-1 text-xs text-muted-foreground">{clip.caption}</p>
      ) : null}
    </div>
  )
}

function Card05MediaBanner({
  caption,
  mediaUrl,
  posterUrl,
  shouldAnimate = true,
  onZoom,
  className,
}: {
  readonly caption: string
  readonly mediaUrl?: string | undefined
  readonly posterUrl?: string | undefined
  readonly shouldAnimate?: boolean
  readonly onZoom?: (() => void) | undefined
  readonly className?: string
}) {
  const activeSrc = shouldAnimate ? (mediaUrl ?? posterUrl) : (posterUrl ?? mediaUrl)
  return (
    <div
      data-slot="card05-media"
      className={cn(
        "relative flex min-h-36 w-full flex-1 items-center justify-center overflow-hidden rounded-xl border border-border/55 bg-background",
        className,
      )}
    >
      {activeSrc ? (
        <>
          <img src={activeSrc} alt={caption} loading="eager" className="size-full object-contain" />
          {onZoom ? (
            <Button
              type="button"
              size="icon-xs"
              variant="secondary"
              onClick={onZoom}
              className="absolute right-2 bottom-2"
              aria-label="放大预览"
            >
              <Maximize2Icon />
            </Button>
          ) : null}
        </>
      ) : (
        <div aria-hidden="true" className="grid w-2/3 grid-cols-3 gap-2.5 opacity-60">
          <div className="h-20 rounded-lg border border-border/60 bg-muted/40" />
          <div className="h-20 rounded-lg border border-border/60 bg-muted/40" />
          <div className="h-20 rounded-lg border border-border/60 bg-muted/40" />
        </div>
      )}
    </div>
  )
}

function maskSecretToken(raw: string): string {
  const trimmed = raw.trim()
  if (trimmed.length <= 4) return "••••"
  if (trimmed.length <= 8) return `••••${trimmed.slice(-4)}`
  return `${trimmed.slice(0, 3)}••••${trimmed.slice(-4)}`
}

export function ResearchFirstRunModal({
  setup,
  slides = DEFAULT_SHOWCASE_SLIDES,
  setupItems = DEFAULT_SETUP_ITEMS,
  account,
  accountActions,
  backgroundTasks: externalTasks,
  onStartBackgroundTask,
  onProbeTool,
  onSaveStrategy,
  mineruKeyUrl = "https://mineru.net/apiManage",
  onSearchSchools,
  onStartInstitutionLogin,
  onCancelInstitutionLogin,
  onProbeInstitution,
  onClearInstitutionSession,
  externalAgentBus,
  onOpenSettingsProgress,
  onExitToHost,
  onDefer,
  onStageChange,
  onCreateTopic,
  onOrganizeTopic,
  onPickFolder,
  onPickSession,
  sampleFolders = ["D:/科研资料/3DGS-论文集", "D:/实验笔记/2026-基线复现"],
  sampleSessions = ["文献初筛 · 扩散模型去噪", "实验脚本排错 · CUDA OOM"],
  mediaBaseUrl,
  visualVariant = "obsidian-glass",
  initialStage = "showcase",
  className,
}: ResearchFirstRunModalProps) {
  const { shouldAnimate } = useMotionConfig()
  const [stage, setStage] = React.useState<OnboardingStageId>(initialStage)
  const [completedStages, setCompletedStages] = React.useState<Set<number>>(() => new Set())
  const [lightbox, setLightbox] = React.useState<LightboxMedia | null>(null)

  React.useEffect(() => {
    if (!lightbox) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLightbox(null)
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [lightbox])

  // Stage 1 (M1): slide + active clip inside slide
  const [slideId, setSlideId] = React.useState(slides[0]?.id ?? "visibility")
  const [activeClipId, setActiveClipId] = React.useState<string>(slides[0]?.clips[0]?.id ?? "")

  // Stage 2 (M2 / M3): setup tab + per-item states + inline account & local background tasks
  const [setupTabId, setSetupTabId] = React.useState(setupItems[0]?.id ?? "account")
  const [itemStatus, setItemStatus] = React.useState<Record<string, SetupItemStatus>>(() => ({
    account: account?.status === "authenticated" ? "ready" : "pending",
    model: setup.model.state === "available" && setup.model.current ? "ready" : "pending",
  }))
  const [selectedStrategy, setSelectedStrategy] = React.useState<Record<string, string>>({
    parse: "mineru-cloud",
    retrieval: "digup-multimodal",
  })
  const [secretInputs, setSecretInputs] = React.useState<Record<string, string>>({})
  const [savedSecrets, setSavedSecrets] = React.useState<Record<string, string>>({})
  const [editingSecrets, setEditingSecrets] = React.useState<Record<string, boolean>>({})
  const [savingSecretId, setSavingSecretId] = React.useState<string | null>(null)
  const [secretErrors, setSecretErrors] = React.useState<Record<string, string>>({})
  const [pathInputs, setPathInputs] = React.useState<Record<string, string>>({})
  const [extraInputs, setExtraInputs] = React.useState<Record<string, string>>({})
  const [scansciGateway, setScansciGateway] = React.useState<InstitutionGatewayMode>("carsi")
  const [schoolQuery, setSchoolQuery] = React.useState("")
  const [selectedSchoolId, setSelectedSchoolId] = React.useState("")
  const [schoolMatches, setSchoolMatches] = React.useState<readonly InstitutionSchoolOption[]>([])
  const [instLoginRunning, setInstLoginRunning] = React.useState(false)
  const [busClientTab, setBusClientTab] = React.useState<"claude" | "codex" | "cursor" | "http">("claude")
  const [busSafetyMode, setBusSafetyMode] = React.useState<"safe" | "readonly">("safe")
  const [busCopied, setBusCopied] = React.useState(false)
  const [probeNotes, setProbeNotes] = React.useState<Record<string, { readonly label: string; readonly detail?: string }>>({})
  const [editingTools, setEditingTools] = React.useState<Record<string, boolean>>({})
  const [probingId, setProbingId] = React.useState<string | null>(null)
  const [modelChoice, setModelChoice] = React.useState<SetupModelPick>({
    key: setup.model.current,
    effort: setup.model.effort,
  })
  const [localTasks, setLocalTasks] = React.useState<BackgroundSetupTask[]>([])
  const [showBgPopover, setShowBgPopover] = React.useState(false)

  // Account auth state powered by native AuthCard
  const [authMode, setAuthMode] = React.useState<"login" | "register">("login")
  const [authNotice, setAuthNotice] = React.useState("")
  const [localSignedIn, setLocalSignedIn] = React.useState(account?.status === "authenticated")
  const [localAccountName, setLocalAccountName] = React.useState(account?.user?.username ?? "")

  // Stage 3 (M4): Researcher Profile (8 cards + review, rail-driven)
  const [profileStep, setProfileStep] = React.useState<ProfileRailStepId>(PROFILE_CARDS[0].id)
  const [answers, setAnswers] = React.useState<ResearchProfileAnswers>(setup.answers ?? {})
  const [extras, setExtras] = React.useState<ProfileExtras>(setup.extras ?? {})

  // Stage 4 (M5): Unified Topic Creation Wizard
  const [topicStep, setTopicStep] = React.useState<TopicStepId>("basics")
  const [topicDraft, setTopicDraft] = React.useState<FirstRunTopicDraft>({
    title: "",
    coreQuestion: "",
    goal: "",
    subject: "",
    folders: [],
    sessions: [],
  })
  const [organizing, setOrganizing] = React.useState(false)
  const [organizeProgress, setOrganizeProgress] = React.useState(0)
  const [creatingTopic, setCreatingTopic] = React.useState(false)

  const stageIndex = STAGES.findIndex((item) => item.id === stage)
  const activeSlide = slides.find((item) => item.id === slideId) ?? slides[0]!
  const activeSetupItem = setupItems.find((item) => item.id === setupTabId) ?? setupItems[0]!
  const allBackgroundTasks = externalTasks ?? localTasks
  const runningTasks = allBackgroundTasks.filter((t) => t.status === "running")
  const profileAnsweredCount = PROFILE_CARDS.filter((c) => profileItems(answers[c.id]).length > 0).length
  const isAuthenticated = account?.status === "authenticated" || localSignedIn

  React.useEffect(() => {
    const firstClip = activeSlide.clips[0]?.id ?? ""
    if (!activeSlide.clips.some((c) => c.id === activeClipId)) {
      setActiveClipId(firstClip)
    }
  }, [activeSlide, activeClipId])

  // Demo background progress ticker when host does not provide external backgroundTasks
  React.useEffect(() => {
    if (externalTasks || !localTasks.some((t) => t.status === "running")) return
    const timer = window.setInterval(() => {
      setLocalTasks((prev) =>
        prev.map((task) => {
          if (task.status !== "running") return task
          const next = Math.min(100, task.progress + 12)
          if (next >= 100) {
            setItemStatus((s) => ({ ...s, [task.itemId]: "ready" }))
            return { ...task, progress: 100, status: "done", detail: "已完成并同步至设置页" }
          }
          return { ...task, progress: next }
        }),
      )
    }, 900)
    return () => window.clearInterval(timer)
  }, [externalTasks, localTasks])

  function markStageDone(idx: number) {
    setCompletedStages((prev) => {
      const next = new Set(prev)
      next.add(idx)
      return next
    })
  }

  function triggerBackgroundInstall(item: SetupItemSpec, optionId?: string) {
    setItemStatus((prev) => ({ ...prev, [item.id]: "downloading" }))
    if (onStartBackgroundTask) {
      onStartBackgroundTask(item.id, optionId)
    } else {
      const id = `bg-${item.id}`
      setLocalTasks((prev) => {
        if (prev.some((t) => t.id === id)) return prev
        return [
          ...prev,
          {
            id,
            itemId: item.id,
            label: `${item.railLabel} · 后台下载中`,
            progress: 16,
            status: "running",
            detail: "可继续配置其余项，设置页随时可见进度",
          },
        ]
      })
    }
    // Immediately advance to the next item so the user never waits!
    const idx = setupItems.findIndex((x) => x.id === item.id)
    const nextItem = setupItems[idx + 1]
    if (nextItem) setSetupTabId(nextItem.id)
  }

  async function handleSaveSecret(item: SetupItemSpec, optionId: string) {
    const raw = (secretInputs[item.id] ?? "").trim()
    if (!raw) {
      setSecretErrors((prev) => ({ ...prev, [item.id]: "请先粘贴有效 Token 后再保存。" }))
      return
    }
    setSavingSecretId(item.id)
    setSecretErrors((prev) => ({ ...prev, [item.id]: "" }))
    try {
      if (onSaveStrategy) {
        await onSaveStrategy(item.id, optionId, raw)
      } else {
        await new Promise((resolve) => setTimeout(resolve, 350))
      }
      setSavedSecrets((prev) => ({ ...prev, [item.id]: maskSecretToken(raw) }))
      setEditingSecrets((prev) => ({ ...prev, [item.id]: false }))
      setItemStatus((prev) => ({ ...prev, [item.id]: "ready" }))
    } catch (err) {
      setSecretErrors((prev) => ({
        ...prev,
        [item.id]: err instanceof Error ? err.message : "Token 验证失败，请检查后重试。",
      }))
    } finally {
      setSavingSecretId(null)
    }
  }

  React.useEffect(() => {
    onStageChange?.(stage)
  }, [stage, onStageChange])

  React.useEffect(() => {
    if (scansciGateway !== "webvpn" || !onSearchSchools) return
    let cancelled = false
    const timer = window.setTimeout(() => {
      void onSearchSchools(schoolQuery.trim()).then((list) => {
        if (!cancelled) setSchoolMatches(list.slice(0, 6))
      })
    }, 180)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [scansciGateway, schoolQuery, onSearchSchools])

  async function handleStartInstitutionLogin() {
    setInstLoginRunning(true)
    const schoolIdVal = selectedSchoolId || schoolQuery.trim()
    const entryUrlVal = pathInputs.scansci?.trim() ?? ""
    const payload: InstitutionLoginPayload = {
      method: scansciGateway,
      ...(schoolIdVal ? { schoolId: schoolIdVal } : {}),
      ...(entryUrlVal ? { entryUrl: entryUrlVal } : {}),
    }
    try {
      if (onStartInstitutionLogin) {
        const res = await onStartInstitutionLogin(payload)
        setItemStatus((prev) => ({ ...prev, scansci: res.ok ? "ready" : "error" }))
        setProbeNotes((prev) => ({
          ...prev,
          scansci: { label: res.detail, ...(res.fingerprint ? { detail: res.fingerprint } : {}) },
        }))
        if (res.ok) setEditingTools((prev) => ({ ...prev, scansci: false }))
      } else {
        await new Promise((resolve) => setTimeout(resolve, 600))
        const gwLabel = { carsi: "CARSI 联盟", webvpn: "校园 WebVPN", ezproxy: "EZProxy", oa: "仅开放获取" }[
          scansciGateway
        ]
        setItemStatus((prev) => ({ ...prev, scansci: "ready" }))
        setProbeNotes((prev) => ({
          ...prev,
          scansci: {
            label: "机构登录态已保存至本机",
            detail: selectedSchoolId ? `${selectedSchoolId} · ${gwLabel}` : gwLabel,
          },
        }))
        setEditingTools((prev) => ({ ...prev, scansci: false }))
      }
    } finally {
      setInstLoginRunning(false)
    }
  }

  async function handleProbeTool(item: SetupItemSpec) {
    setProbingId(item.id)
    const pathVal = (pathInputs[item.id] ?? "").trim()
    const extraVal = (extraInputs[item.id] ?? "").trim()
    const secretVal = (secretInputs[item.id] ?? "").trim()
    const schoolIdVal = selectedSchoolId || schoolQuery.trim()
    try {
      if (item.id === "scansci" && onProbeInstitution) {
        const res = await onProbeInstitution({
          method: scansciGateway,
          ...(schoolIdVal ? { schoolId: schoolIdVal } : {}),
          ...(pathVal ? { entryUrl: pathVal } : {}),
        })
        setItemStatus((prev) => ({ ...prev, scansci: res.ok ? "ready" : "error" }))
        setProbeNotes((prev) => ({
          ...prev,
          scansci: { label: res.detail, ...(res.fingerprint ? { detail: res.fingerprint } : {}) },
        }))
        if (res.ok) setEditingTools((prev) => ({ ...prev, scansci: false }))
        return
      }
      if (onProbeTool) {
        const payload: ToolProbePayload = {
          ...(pathVal ? { path: pathVal } : {}),
          ...(extraVal ? { extra: extraVal } : {}),
          ...(secretVal ? { secret: secretVal } : {}),
          ...(item.id === "scansci" ? { gateway: scansciGateway } : {}),
          ...(item.id === "scansci" && schoolIdVal ? { schoolId: schoolIdVal } : {}),
          ...(item.id === "external-agents" ? { collaborationMode: busSafetyMode } : {}),
        }
        const res = await onProbeTool(item.id, payload)
        setItemStatus((prev) => ({ ...prev, [item.id]: res.ready ? "ready" : "error" }))
        setProbeNotes((prev) => ({
          ...prev,
          [item.id]: { label: res.detail, ...(res.fingerprint ? { detail: res.fingerprint } : {}) },
        }))
        if (res.ready) setEditingTools((prev) => ({ ...prev, [item.id]: false }))
      } else {
        await new Promise((resolve) => setTimeout(resolve, 400))
        setItemStatus((prev) => ({ ...prev, [item.id]: "ready" }))
        let note: { readonly label: string; readonly detail?: string } = {
          label: "已检测到本机环境并保存",
          ...(pathVal ? { detail: pathVal } : {}),
        }
        if (item.id === "vision") {
          const parts = [pathVal, secretVal ? maskSecretToken(secretVal) : ""].filter(Boolean)
          note =
            parts.length > 0
              ? { label: "视觉服务已验证并保存", detail: parts.join(" · ") }
              : { label: "已沿用全局视觉模型并验证可用" }
        } else if (item.id === "scansci") {
          const gw = { carsi: "CARSI 联盟", webvpn: "校园 WebVPN", ezproxy: "EZProxy", oa: "仅开放获取" }[
            scansciGateway
          ]
          const target = selectedSchoolId || pathVal
          note = {
            label: "通道畅通 · 开放获取与机构路由就绪",
            detail: target ? `${gw} · ${target}` : gw,
          }
        } else if (item.id === "compute-ssh") {
          const parts = [pathVal || "本机默认 SSH 配置", extraVal].filter(Boolean)
          note = { label: "SSH 算力通道已连通并保存", detail: parts.join(" · ") }
        } else if (item.id === "domain-tools") {
          const parts = [pathVal || "Lean 4 (Elan)", extraVal].filter(Boolean)
          note = { label: "Lean 4 核验内核已检测并保存", detail: parts.join(" · ") }
        } else if (item.id === "external-agents") {
          const modeLabel = busSafetyMode === "safe" ? "安全协作（暂存核验）" : "仅只读协作"
          note = {
            label: "本地 MCP 协作总线已就绪",
            detail: `${externalAgentBus?.connectedPeer ?? "Claude Code / Codex"} · ${modeLabel}`,
          }
        }
        setProbeNotes((prev) => ({ ...prev, [item.id]: note }))
        setEditingTools((prev) => ({ ...prev, [item.id]: false }))
      }
    } finally {
      setProbingId(null)
    }
  }

  async function handleAccountSubmit(formData: FormData) {
    const email = String(formData.get("email") ?? "").trim()
    const password = String(formData.get("password") ?? "")
    const username = String(formData.get("name") ?? "").trim()
    if (!email || !password) {
      setAuthNotice("请填写邮箱与密码。")
      return
    }
    setAuthNotice("")
    try {
      if (authMode === "register" && accountActions?.onRegister) {
        await accountActions.onRegister({
          email,
          username: username || email.split("@")[0] || "researcher",
          password,
        })
        setAuthMode("login")
        setAuthNotice("注册成功，请点击登录。")
      } else if (accountActions?.onLogin) {
        await accountActions.onLogin({ email, password })
        setItemStatus((prev) => ({ ...prev, account: "ready" }))
      } else {
        await new Promise((resolve) => setTimeout(resolve, 350))
        setLocalSignedIn(true)
        setLocalAccountName(username || email.split("@")[0] || "科研用户")
        setItemStatus((prev) => ({ ...prev, account: "ready" }))
        setAuthNotice("已登录云账号，对话模型已解锁。")
      }
    } catch (err) {
      setAuthNotice(err instanceof Error ? err.message : "登录失败，请稍后重试。")
    }
  }

  async function handleOrganizeTopic() {
    setOrganizing(true)
    setOrganizeProgress(25)
    try {
      if (onOrganizeTopic) {
        const result = await onOrganizeTopic(topicDraft)
        setTopicDraft((prev) => ({ ...prev, ...result }))
      } else {
        await new Promise((resolve) => setTimeout(resolve, 350))
        setOrganizeProgress(70)
        await new Promise((resolve) => setTimeout(resolve, 350))
        setTopicDraft((prev) => ({
          ...prev,
          title: prev.title || "多模态科研图表理解中的幻觉抑制研究",
          coreQuestion: prev.coreQuestion || "如何在复杂科学图表问答中将模型推理严格锚定到原始坐标轴与表格数值？",
          goal: prev.goal || "构建可溯源的图文证据对齐框架，降低长尾科研图表的定量误读率。",
          subject: prev.subject || "科学论文图表与实验结果表（3DGS / 多模态基准）",
        }))
      }
      setOrganizeProgress(100)
      setTopicStep("confirm")
    } finally {
      setOrganizing(false)
    }
  }

  async function handleNext() {
    if (stage === "showcase") {
      const idx = slides.findIndex((s) => s.id === activeSlide.id)
      if (idx < slides.length - 1) {
        setSlideId(slides[idx + 1]!.id)
        return
      }
      markStageDone(0)
      setStage("setup")
      return
    }

    if (stage === "setup") {
      const item = activeSetupItem
      if (item.kind === "model" && (modelChoice.key !== setup.model.current || modelChoice.effort !== setup.model.effort)) {
        await setup.model.onSave(modelChoice.key, modelChoice.effort)
        setItemStatus((prev) => ({ ...prev, model: "ready" }))
      } else if (item.kind === "strategy") {
        const picked = selectedStrategy[item.id] ?? item.options?.[0]?.id ?? ""
        if (onSaveStrategy) await onSaveStrategy(item.id, picked, secretInputs[item.id])
        setItemStatus((prev) => ({
          ...prev,
          [item.id]: prev[item.id] === "downloading" ? "downloading" : picked.includes("local") || picked.includes("keyword") ? "degraded" : "ready",
        }))
      }
      const idx = setupItems.findIndex((x) => x.id === item.id)
      if (idx < setupItems.length - 1) {
        setSetupTabId(setupItems[idx + 1]!.id)
        return
      }
      markStageDone(1)
      setStage("profile")
      return
    }

    if (stage === "profile") {
      const order: ProfileRailStepId[] = [...PROFILE_CARDS.map((c) => c.id), "review"]
      const idx = order.indexOf(profileStep)
      if (idx < order.length - 1) {
        const nextStep = order[idx + 1]!
        await setup.onDraft(answers, nextStep, extras)
        setProfileStep(nextStep)
        return
      }
      if (profileAnsweredCount > 0) {
        await setup.onConfirm(answers, extras)
      } else {
        await setup.onSkipProfile()
      }
      markStageDone(2)
      setStage("topic")
      return
    }

    if (stage === "topic") {
      const order: TopicStepId[] = ["basics", "sources", "confirm"]
      const idx = order.indexOf(topicStep)
      if (idx < order.length - 1) {
        setTopicStep(order[idx + 1]!)
        return
      }
      setCreatingTopic(true)
      try {
        await onCreateTopic?.(topicDraft)
        await setup.onFinish()
        markStageDone(3)
      } finally {
        setCreatingTopic(false)
      }
    }
  }

  function handlePrev() {
    if (stage === "showcase") {
      const idx = slides.findIndex((s) => s.id === activeSlide.id)
      if (idx > 0) setSlideId(slides[idx - 1]!.id)
      return
    }
    if (stage === "setup") {
      const idx = setupItems.findIndex((x) => x.id === activeSetupItem.id)
      if (idx > 0) {
        setSetupTabId(setupItems[idx - 1]!.id)
      } else {
        setStage("showcase")
      }
      return
    }
    if (stage === "profile") {
      const order: ProfileRailStepId[] = [...PROFILE_CARDS.map((c) => c.id), "review"]
      const idx = order.indexOf(profileStep)
      if (idx > 0) {
        setProfileStep(order[idx - 1]!)
      } else {
        setStage("setup")
      }
      return
    }
    if (stage === "topic") {
      const order: TopicStepId[] = ["basics", "sources", "confirm"]
      const idx = order.indexOf(topicStep)
      if (idx > 0) {
        setTopicStep(order[idx - 1]!)
      } else {
        setStage("profile")
      }
    }
  }

  function handleSkipOptionalRemaining() {
    setItemStatus((prev) => {
      const next = { ...prev }
      for (const item of setupItems) {
        if (item.tier === "optional" && (!next[item.id] || next[item.id] === "pending")) {
          next[item.id] = "skipped"
        }
      }
      return next
    })
    markStageDone(1)
    setStage("profile")
  }

  const isFirstOfAll = stage === "showcase" && activeSlide.id === slides[0]?.id
  const isFinalConfirm = stage === "topic" && topicStep === "confirm"

  const panelHeading =
    stage === "showcase"
      ? activeSlide.title
      : stage === "setup"
        ? activeSetupItem.kind === "account"
          ? ""
          : activeSetupItem.title
        : stage === "profile"
          ? profileStep === "review"
            ? "研究者画像复核"
            : (PROFILE_CARDS.find((c) => c.id === profileStep)?.label ?? "研究者画像")
          : topicStep === "basics"
            ? "先给你的第一个课题起个名字"
            : topicStep === "sources"
              ? "挂载已有本地资料或历史会话（只读）"
              : "核对你的第一个课题"

  const subProgress = React.useMemo(() => {
    if (stage === "showcase") {
      const idx = Math.max(0, slides.findIndex((s) => s.id === activeSlide.id))
      return { index: idx, total: slides.length, percent: Math.round(((idx + 1) / slides.length) * 100) }
    }
    if (stage === "setup") {
      const idx = Math.max(0, setupItems.findIndex((s) => s.id === activeSetupItem.id))
      return { index: idx, total: setupItems.length, percent: Math.round(((idx + 1) / setupItems.length) * 100) }
    }
    if (stage === "profile") {
      const order: ProfileRailStepId[] = [...PROFILE_CARDS.map((c) => c.id), "review"]
      const idx = Math.max(0, order.indexOf(profileStep))
      return { index: idx, total: order.length, percent: Math.round(((idx + 1) / order.length) * 100) }
    }
    const idx = Math.max(0, TOPIC_STEPS.findIndex((s) => s.id === topicStep))
    return { index: idx, total: TOPIC_STEPS.length, percent: Math.round(((idx + 1) / TOPIC_STEPS.length) * 100) }
  }, [stage, slides, activeSlide.id, setupItems, activeSetupItem.id, profileStep, topicStep])

  return (
    <section
      data-slot="research-first-run-stage"
      aria-label="科研工作台首启引导"
      className={cn(
        "relative flex h-full min-h-0 w-full min-w-0 items-center justify-center overflow-hidden p-3 md:p-6",
        className,
      )}
    >
      {/* Fixed-dark SideRays WebGL2 backdrop (@react-bits/SideRays-JS-CSS) */}
      <div
        data-theme="carbon"
        aria-hidden="true"
        className="dark pointer-events-none absolute inset-0 bg-background"
      >
        <SideRays origin="top-right" dust={0.22} />
      </div>

      {/* Subtle top-right safety escape bar over the dusk cloud sea */}
      {onExitToHost ? (
        <div className="absolute top-3 right-4 z-20 flex items-center gap-2">
          <Button type="button" variant="secondary" size="sm" onClick={onExitToHost}>
            返回 DSH 会话
          </Button>
        </div>
      ) : null}

      {/* Compact focused obsidian composition: unboxed floating stepper + unboxed floating vertical progress + tighter glass island */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Werden 科研工作台引导"
        data-slot="research-first-run-modal"
        data-theme="carbon"
        data-visual-variant={visualVariant}
        style={{ colorScheme: "dark" }}
        className="dark relative z-10 flex h-[min(660px,90dvh)] w-[min(780px,94vw)] flex-col gap-4 text-foreground"
      >
        {/* Unboxed Floating Top Stepper (@ss-components/stepper-11) — zero box, zero background */}
        <header className="relative flex shrink-0 items-center justify-center px-8 pt-1">
          <StageStepper
            steps={STAGES}
            activeIndex={stageIndex}
            completedIndices={completedStages}
            onStepSelect={(idx) => {
              const target = STAGES[idx]?.id as OnboardingStageId | undefined
              if (target) setStage(target)
            }}
            className="w-full max-w-xl"
          />

          {allBackgroundTasks.length > 0 || onDefer ? (
            <div className="absolute top-1 right-0 flex items-center gap-2">
              {allBackgroundTasks.length > 0 ? (
                <div className="relative">
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    onClick={() => setShowBgPopover((v) => !v)}
                  >
                    {runningTasks.length > 0 ? (
                      <Loader2Icon className="animate-spin" />
                    ) : (
                      <CheckCircle2Icon />
                    )}
                    {runningTasks.length > 0
                      ? `后台 ${runningTasks.length} · ${runningTasks[0]!.progress}%`
                      : `已安装 (${allBackgroundTasks.length})`}
                  </Button>
                  {showBgPopover ? (
                    <div className="absolute top-10 right-0 z-30 w-80 rounded-xl border bg-popover p-3 text-popover-foreground shadow-lg">
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold">后台模型与组件下载进度</span>
                        {onOpenSettingsProgress ? (
                          <Button type="button" variant="ghost" size="xs" onClick={onOpenSettingsProgress}>
                            <Settings2Icon />
                            在设置页查看
                          </Button>
                        ) : null}
                      </div>
                      <ul className="space-y-2.5">
                        {allBackgroundTasks.map((task) => (
                          <li key={task.id} className="space-y-1 text-xs">
                            <div className="flex items-center justify-between gap-2">
                              <span className="truncate font-medium">{task.label}</span>
                              <span className="shrink-0 tabular-nums text-muted-foreground">
                                {task.progress}%
                              </span>
                            </div>
                            <Progress value={task.progress} />
                            {task.detail ? (
                              <p className="text-muted-foreground">{task.detail}</p>
                            ) : null}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>
              ) : null}

              {onDefer ? (
                <Button type="button" variant="ghost" size="xs" onClick={onDefer}>
                  稍后继续
                </Button>
              ) : null}
            </div>
          ) : null}
        </header>

        {/* Unboxed Floating Left Vertical Progress + Fixed-Dimension Main Content Area */}
        <div
          className={cn(
            "flex min-h-0 flex-1 items-stretch",
            visualVariant === "obsidian-framed" ? "gap-3.5" : "gap-5",
          )}
        >
          {/* Unboxed Floating Left Vertical Large Top-to-Bottom Progress (@ss-components/progress-12) */}
          <aside
            aria-label="当前阶段进度"
            className="flex w-12 shrink-0 flex-col items-center justify-between gap-3 py-3"
          >
            <span className="font-mono text-xs font-semibold tabular-nums text-foreground drop-shadow-sm">
              {subProgress.percent}%
            </span>
            <div className="flex min-h-0 flex-1 items-stretch py-1">
              <Progress
                orientation="vertical"
                fillDirection="top-to-bottom"
                size="large"
                value={subProgress.percent}
                aria-label={`当前阶段进度 ${subProgress.percent}%`}
              />
            </div>
            <span className="font-mono text-xs font-medium tabular-nums text-foreground/80 drop-shadow-sm">
              {subProgress.index + 1}/{subProgress.total}
            </span>
          </aside>

          {/* Main Stage Column (tight, zero wasted horizontal whitespace, zero bottom footer bar) */}
          <div className="flex min-h-0 min-w-0 flex-1 flex-col">
            <div
              data-slot="research-first-run-panel"
              className={cn(
                "flex min-h-0 flex-1 flex-col overflow-hidden text-card-foreground transition-colors duration-200",
                visualVariant === "obsidian-solid"
                  ? "rounded-2xl border border-border bg-card shadow-2xl"
                  : visualVariant === "obsidian-framed"
                    ? "rounded-3xl border border-border/45 bg-background/55 backdrop-blur-xl"
                    : "rounded-3xl border border-border/60 bg-background/82 shadow-2xl ring-1 ring-border/35 backdrop-blur-2xl",
              )}
            >
              {/* Unified Panel Top Row: Heading on left + Skip & Prev/Next arrows on right (replaces bottom footer!) */}
              <div className="flex shrink-0 items-center justify-between gap-3 px-5 pt-4 pb-2.5">
                <h3 className="min-w-0 truncate text-sm font-semibold text-foreground">{panelHeading}</h3>
                <div className="flex shrink-0 items-center gap-1.5">
                  {stage === "showcase" ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="xs"
                      onClick={() => {
                        markStageDone(0)
                        setStage("setup")
                      }}
                    >
                      跳过
                    </Button>
                  ) : null}
                  {stage === "setup" && activeSetupItem.tier === "optional" ? (
                    <Button type="button" variant="ghost" size="xs" onClick={handleSkipOptionalRemaining}>
                      跳过其余
                    </Button>
                  ) : null}
                  {stage === "profile" ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="xs"
                      onClick={async () => {
                        await setup.onSkipProfile()
                        markStageDone(2)
                        setStage("topic")
                      }}
                    >
                      跳过
                    </Button>
                  ) : null}

                  <IconButton
                    icon={<ChevronLeftIcon />}
                    size="small"
                    aria-label="上一步"
                    disabled={isFirstOfAll || creatingTopic}
                    onClick={handlePrev}
                  />
                  {isFinalConfirm ? (
                    <Button
                      type="button"
                      size="sm"
                      disabled={creatingTopic}
                      onClick={() => void handleNext()}
                    >
                      {creatingTopic ? "创建中…" : "创建课题"}
                      <CheckIcon />
                    </Button>
                  ) : (
                    <IconButton
                      icon={<ChevronRightIcon />}
                      size="small"
                      aria-label="下一步"
                      disabled={creatingTopic}
                      onClick={() => void handleNext()}
                    />
                  )}
                </div>
              </div>

              {/* STAGE 1 (M1): 7-Slide Native Thumbnail Carousel (full-bleed edge-to-edge GIF, zero bottom footer) */}
              {stage === "showcase" ? (
                <div className="flex min-h-0 flex-1 flex-col justify-between overflow-y-auto px-5 pb-4">
                  {(() => {
                    const slide = activeSlide
                    const activeIdx = Math.max(
                      0,
                      slide.clips.findIndex((c) => c.id === activeClipId),
                    )
                    const currentClip = slide.clips[activeIdx] ?? slide.clips[0]!
                    return (
                      <div key={slide.id} className="flex min-h-0 flex-1 flex-col justify-between gap-3">
                        <Carousel
                          aria-label={slide.railLabel}
                          index={activeIdx}
                          onIndexChange={(nextIndex) => {
                            const nextClip = slide.clips[nextIndex]
                            if (nextClip) setActiveClipId(nextClip.id)
                          }}
                          showArrows={false}
                          showDots={false}
                          align="center"
                          gap={12}
                        >
                          {slide.clips.map((clip, clipIdx) => {
                            const isCurrent = clipIdx === activeIdx
                            const clipMedia = resolveOnboardingMedia(
                              mediaBaseUrl,
                              clip.code,
                              clip.mediaUrl,
                              clip.posterUrl,
                            )
                            const resolvedSrc =
                              isCurrent && shouldAnimate
                                ? (clipMedia.mediaUrl ?? clipMedia.posterUrl)
                                : (clipMedia.posterUrl ?? clipMedia.mediaUrl)
                            return (
                              <CarouselItem key={clip.id}>
                                <div className="relative flex h-98 w-full items-center justify-center overflow-hidden rounded-2xl border border-border/55 bg-background">
                                  {resolvedSrc ? (
                                    <img
                                      src={resolvedSrc}
                                      alt={clip.title}
                                      loading="eager"
                                      className="size-full object-contain"
                                    />
                                  ) : (
                                    <ClipVisualStage
                                      clip={clip}
                                      isPlaying={isCurrent}
                                      shouldAnimate={shouldAnimate}
                                    />
                                  )}
                                  {resolvedSrc ? (
                                    <Button
                                      type="button"
                                      size="icon-xs"
                                      variant="secondary"
                                      onClick={() =>
                                        setLightbox({
                                          title: clip.title,
                                          subtitle: clip.caption,
                                          src:
                                            (shouldAnimate ? clipMedia.mediaUrl : clipMedia.posterUrl) ??
                                            resolvedSrc,
                                        })
                                      }
                                      className="absolute top-2.5 right-2.5"
                                      aria-label={`放大预览 ${clip.title}`}
                                    >
                                      <Maximize2Icon />
                                    </Button>
                                  ) : null}
                                </div>
                              </CarouselItem>
                            )
                          })}
                        </Carousel>

                        {/* Clean active clip title + properly proportioned 16:10 filmstrip thumbnails */}
                        <div className="flex flex-col items-center gap-2">
                          <p className="max-w-full truncate text-xs font-medium text-muted-foreground">
                            {currentClip.title}
                          </p>
                          <div className="flex w-full items-center justify-center gap-2.5">
                            {slide.clips.map((clip, itemIndex) => {
                              const selected = itemIndex === activeIdx
                              const clipMedia = resolveOnboardingMedia(
                                mediaBaseUrl,
                                clip.code,
                                clip.mediaUrl,
                                clip.posterUrl,
                              )
                              const thumbSrc = clipMedia.posterUrl ?? clipMedia.mediaUrl
                              return (
                                <button
                                  key={clip.id}
                                  type="button"
                                  aria-label={clip.title}
                                  aria-current={selected}
                                  onClick={() => setActiveClipId(clip.id)}
                                  className={cn(
                                    "relative h-16 w-28 shrink-0 cursor-pointer overflow-hidden rounded-lg border bg-background transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                    selected
                                      ? "border-primary ring-1 ring-primary"
                                      : "border-border/65 opacity-60 hover:opacity-100",
                                  )}
                                >
                                  {thumbSrc ? (
                                    <img
                                      src={thumbSrc}
                                      alt=""
                                      loading="eager"
                                      className="size-full object-contain"
                                    />
                                  ) : (
                                    <span className="flex size-full items-center justify-center px-1 text-xs text-muted-foreground">
                                      {clip.tag}
                                    </span>
                                  )}
                                </button>
                              )
                            })}
                          </div>
                        </div>
                      </div>
                    )
                  })()}
                </div>
              ) : null}

              {/* STAGE 2 (M2 + M3): Account Login + Bespoke Per-Item Config (flex-1 pure top image -> zero bottom void) */}
              {stage === "setup" ? (
                <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-5 pb-5">
                  {(() => {
                    const item = activeSetupItem
                    const activeTask = allBackgroundTasks.find((t) => t.itemId === item.id)
                    const pickedOptId = selectedStrategy[item.id] ?? item.options?.[0]?.id
                    const pickedOpt = item.options?.find((o) => o.id === pickedOptId)
                    const itemMedia = resolveOnboardingMedia(
                      mediaBaseUrl,
                      item.mediaCode,
                      item.mediaUrl,
                      item.posterUrl,
                    )

                    if (item.kind === "account") {
                      return (
                        <div
                          key={item.id}
                          className="flex min-h-full flex-1 flex-col items-center justify-center gap-3 py-1"
                        >
                          {isAuthenticated ? (
                            <div className="flex w-full max-w-md items-center justify-between gap-4 rounded-2xl border border-border/70 bg-card/80 p-5">
                              <div className="flex min-w-0 items-center gap-3">
                                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
                                  <UserRoundCheckIcon className="size-5" />
                                </span>
                                <div className="min-w-0">
                                  <p className="truncate text-sm font-medium text-foreground">
                                    {account?.user?.username || localAccountName || "已登录 Werden 账号"}
                                  </p>
                                  <p className="truncate text-xs text-muted-foreground">
                                    当前余额：{formatMicroCnyYuan(account?.wallet?.totalMicroCny ?? 50_000_000)} · 云端模型路由已就绪
                                  </p>
                                </div>
                              </div>
                              <Badge variant="secondary">
                                <WalletIcon />
                                已连通
                              </Badge>
                            </div>
                          ) : (
                            <>
                              <AuthCard
                                mode={authMode === "login" ? "signin" : "signup"}
                                title={authMode === "login" ? "登录 Werden 云账号" : "创建 Werden 云账号"}
                                description={item.summary}
                                providers={[]}
                                headingLevel={3}
                                footnote={authNotice || undefined}
                                onSubmit={(data) => void handleAccountSubmit(data)}
                                onSwitch={() => {
                                  setAuthNotice("")
                                  setAuthMode((m) => (m === "login" ? "register" : "login"))
                                }}
                              />
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setItemStatus((prev) => ({ ...prev, account: "skipped" }))
                                  setSetupTabId("model")
                                }}
                              >
                                暂不登录，沿用 DSH 已有模型
                              </Button>
                            </>
                          )}
                        </div>
                      )
                    }

                    return (
                      <div key={item.id} className="flex min-h-full flex-1 flex-col gap-3.5">
                        <Card05MediaBanner
                          caption={item.title}
                          mediaUrl={itemMedia.mediaUrl}
                          posterUrl={itemMedia.posterUrl}
                          shouldAnimate={shouldAnimate}
                          onZoom={
                            itemMedia.mediaUrl || itemMedia.posterUrl
                              ? () =>
                                  setLightbox({
                                    title: item.title,
                                    subtitle: item.summary,
                                    src:
                                      (shouldAnimate ? itemMedia.mediaUrl : itemMedia.posterUrl) ??
                                      itemMedia.mediaUrl ??
                                      itemMedia.posterUrl ??
                                      "",
                                  })
                              : undefined
                          }
                        />

                        <p className="shrink-0 text-xs leading-relaxed text-muted-foreground">{item.summary}</p>

                        <div className="flex shrink-0 flex-col gap-3">
                          {/* M2: Conversation Model Picker */}
                          {item.kind === "model" ? (
                            <div className="flex flex-col gap-2.5">
                              <div
                                className={cn(
                                  "flex items-center justify-between gap-3 rounded-xl border px-4 py-3 transition-colors",
                                  modelChoice.key
                                    ? "border-primary/40 bg-primary/10"
                                    : "border-border/70 bg-muted/25",
                                )}
                              >
                                <div className="flex min-w-0 items-center gap-2">
                                  {modelChoice.key ? (
                                    <CheckCircle2Icon className="size-4 shrink-0 text-primary" />
                                  ) : null}
                                  <span className="truncate text-xs font-medium text-foreground">
                                    {modelChoice.key ? "默认科研对话模型已保存" : "当前科研对话默认模型"}
                                  </span>
                                </div>
                                {setup.model.state === "available" && setup.model.renderPicker ? (
                                  setup.model.renderPicker(modelChoice, (next) => {
                                    setModelChoice(next)
                                    setItemStatus((prev) => ({ ...prev, model: "ready" }))
                                  })
                                ) : (
                                  <div className="flex items-center gap-2">
                                    <span className="text-xs text-muted-foreground">
                                      {setup.model.options.find((o) => o.id === modelChoice.key)?.label ??
                                        "尚未检测到可用模型，请返回上一步登录云账号"}
                                    </span>
                                    {setup.model.onRetry ? (
                                      <Button type="button" variant="outline" size="xs" onClick={setup.model.onRetry}>
                                        <RefreshCwIcon />
                                        重新检测
                                      </Button>
                                    ) : null}
                                  </div>
                                )}
                              </div>
                            </div>
                          ) : null}

                          {/* M2: L0 Strategy Selector (MinerU / DigUp) */}
                          {item.kind === "strategy" && item.options ? (
                            <div className="flex flex-col gap-2.5">
                              <div
                                className={cn(
                                  "grid gap-2",
                                  item.options.length === 3 ? "grid-cols-1 md:grid-cols-3" : "grid-cols-1 md:grid-cols-2",
                                )}
                              >
                                {item.options.map((opt) => {
                                  const checked = opt.id === pickedOptId
                                  return (
                                    <button
                                      key={opt.id}
                                      type="button"
                                      aria-pressed={checked}
                                      onClick={() =>
                                        setSelectedStrategy((prev) => ({ ...prev, [item.id]: opt.id }))
                                      }
                                      className={cn(
                                        "flex w-full cursor-pointer items-start justify-between gap-2.5 rounded-xl border p-3 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                        checked
                                          ? "border-primary bg-primary/5"
                                          : "border-border hover:bg-muted/40",
                                      )}
                                    >
                                      <div className="min-w-0 space-y-1">
                                        <div className="flex flex-wrap items-center gap-1.5">
                                          <span className="text-xs font-semibold text-foreground">
                                            {opt.title}
                                          </span>
                                          {opt.badge ? <Badge variant="secondary">{opt.badge}</Badge> : null}
                                        </div>
                                        <p className="text-xs leading-relaxed text-muted-foreground">{opt.summary}</p>
                                      </div>
                                      <span
                                        aria-hidden="true"
                                        className={cn(
                                          "mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full border",
                                          checked
                                            ? "border-primary bg-primary text-primary-foreground"
                                            : "border-muted-foreground/40",
                                        )}
                                      >
                                        {checked ? <CheckIcon className="size-2.5" /> : null}
                                      </span>
                                    </button>
                                  )
                                })}
                              </div>

                              {pickedOpt?.requiresKey ? (() => {
                                const savedMask = savedSecrets[item.id]
                                const isSaved = Boolean(savedMask) && !editingSecrets[item.id]
                                const isSaving = savingSecretId === item.id
                                const rawVal = secretInputs[item.id] ?? ""
                                if (isSaved) {
                                  return (
                                    <div className="flex items-center justify-between gap-3 rounded-xl border border-primary/40 bg-primary/10 px-4 py-3">
                                      <div className="flex min-w-0 items-center gap-2.5">
                                        <CheckCircle2Icon className="size-4 shrink-0 text-primary" />
                                        <p className="truncate text-xs font-medium text-foreground">
                                          Token 已验证并保存至本机
                                          <span className="ml-2 font-mono text-muted-foreground">
                                            {savedMask}
                                          </span>
                                        </p>
                                      </div>
                                      <div className="flex shrink-0 items-center gap-1">
                                        <Button
                                          type="button"
                                          variant="ghost"
                                          size="xs"
                                          onClick={() =>
                                            setEditingSecrets((prev) => ({ ...prev, [item.id]: true }))
                                          }
                                        >
                                          更换
                                        </Button>
                                        <Button
                                          type="button"
                                          variant="ghost"
                                          size="xs"
                                          onClick={() => {
                                            setSavedSecrets((prev) => {
                                              const next = { ...prev }
                                              delete next[item.id]
                                              return next
                                            })
                                            setSecretInputs((prev) => ({ ...prev, [item.id]: "" }))
                                            setEditingSecrets((prev) => ({ ...prev, [item.id]: false }))
                                            setItemStatus((prev) => ({ ...prev, [item.id]: "pending" }))
                                          }}
                                        >
                                          清除
                                        </Button>
                                      </div>
                                    </div>
                                  )
                                }
                                return (
                                  <div className="space-y-1.5">
                                    <div className="flex items-center justify-between gap-2">
                                      <label className="text-xs font-medium text-muted-foreground">
                                        {pickedOpt.keyLabel}
                                      </label>
                                      {item.id === "parse" && mineruKeyUrl ? (
                                        <a
                                          href={mineruKeyUrl}
                                          target="_blank"
                                          rel="noreferrer"
                                          className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                                        >
                                          去官网申请 Key
                                          <ExternalLinkIcon className="size-3" />
                                        </a>
                                      ) : null}
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <Input
                                        type="password"
                                        placeholder={pickedOpt.keyPlaceholder}
                                        value={rawVal}
                                        disabled={isSaving}
                                        onChange={(e) => {
                                          setSecretInputs((prev) => ({ ...prev, [item.id]: e.target.value }))
                                          if (secretErrors[item.id]) {
                                            setSecretErrors((prev) => ({ ...prev, [item.id]: "" }))
                                          }
                                        }}
                                        onKeyDown={(e) => {
                                          if (e.key === "Enter" && rawVal.trim() && !isSaving) {
                                            e.preventDefault()
                                            void handleSaveSecret(item, pickedOpt.id)
                                          }
                                        }}
                                      />
                                      <Button
                                        type="button"
                                        size="sm"
                                        variant="secondary"
                                        disabled={!rawVal.trim() || isSaving}
                                        onClick={() => void handleSaveSecret(item, pickedOpt.id)}
                                      >
                                        {isSaving ? <Loader2Icon className="animate-spin" /> : null}
                                        {isSaving ? "验证中…" : "验证并保存"}
                                      </Button>
                                      {savedMask ? (
                                        <Button
                                          type="button"
                                          size="sm"
                                          variant="ghost"
                                          disabled={isSaving}
                                          onClick={() =>
                                            setEditingSecrets((prev) => ({ ...prev, [item.id]: false }))
                                          }
                                        >
                                          取消
                                        </Button>
                                      ) : null}
                                    </div>
                                    {secretErrors[item.id] ? (
                                      <p className="text-xs text-destructive">{secretErrors[item.id]}</p>
                                    ) : null}
                                  </div>
                                )
                              })() : null}

                              {pickedOpt?.supportsBackgroundInstall ? (
                                activeTask?.status === "done" ? (
                                  <div className="flex items-center justify-between gap-3 rounded-xl border border-primary/40 bg-primary/10 px-4 py-3">
                                    <div className="flex min-w-0 items-center gap-2.5">
                                      <CheckCircle2Icon className="size-4 shrink-0 text-primary" />
                                      <p className="truncate text-xs font-medium text-foreground">
                                        {activeTask.label} · 已就绪
                                      </p>
                                    </div>
                                  </div>
                                ) : (
                                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/70 bg-muted/25 px-3.5 py-2.5">
                                    <div className="min-w-0 space-y-1">
                                      <p className="text-xs font-medium text-foreground">
                                        {activeTask
                                          ? `${activeTask.label}（${activeTask.progress}%）`
                                          : pickedOpt.installSizeHint}
                                      </p>
                                      {activeTask ? <Progress value={activeTask.progress} /> : null}
                                    </div>
                                    <Button
                                      type="button"
                                      size="sm"
                                      variant="outline"
                                      disabled={activeTask?.status === "running"}
                                      onClick={() => triggerBackgroundInstall(item, pickedOpt.id)}
                                    >
                                      <CloudDownloadIcon />
                                      {activeTask?.status === "running"
                                        ? "正在后台下载"
                                        : (pickedOpt.installLabel ?? "后台下载并继续")}
                                    </Button>
                                  </div>
                                )
                              ) : null}
                            </div>
                          ) : null}

                          {/* M3: Bespoke per-tool controls (unified verify-and-save -> in-place success bar) */}
                          {item.kind === "tool" ? (() => {
                            const hasSaved = itemStatus[item.id] === "ready"
                            const isDetected = hasSaved && !editingTools[item.id]
                            const isError = itemStatus[item.id] === "error"
                            const isProbing = probingId === item.id
                            const note = probeNotes[item.id]
                            const submitLabel =
                              item.id === "vision"
                                ? isDetected
                                  ? "重新验证"
                                  : "验证并保存"
                                : item.id === "scansci"
                                  ? "检测通路是否畅通"
                                  : item.id === "compute-ssh"
                                    ? isDetected
                                      ? "重新测试"
                                      : "测试连通并保存"
                                    : item.id === "external-agents"
                                      ? isDetected
                                        ? "重新检测"
                                        : "检测本机 CLI"
                                      : isDetected
                                        ? "重新检测"
                                        : "检查并保存"
                            const onEnterSubmit = (e: React.KeyboardEvent<HTMLInputElement>) => {
                              if (e.key === "Enter" && !isProbing) {
                                e.preventDefault()
                                void handleProbeTool(item)
                              }
                            }
                            return (
                            <div className="flex flex-col gap-3">
                              {isDetected ? (
                                <div className="flex items-center justify-between gap-3 rounded-xl border border-primary/40 bg-primary/10 px-4 py-3">
                                  <div className="flex min-w-0 items-center gap-2.5">
                                    <CheckCircle2Icon className="size-4 shrink-0 text-primary" />
                                    <p className="truncate text-xs font-medium text-foreground">
                                      {note?.label || "已验证并保存至本机"}
                                      {note?.detail ? (
                                        <span className="ml-2 font-mono text-muted-foreground">
                                          {note.detail}
                                        </span>
                                      ) : null}
                                    </p>
                                  </div>
                                  <div className="flex shrink-0 items-center gap-1">
                                    <Button
                                      type="button"
                                      variant="ghost"
                                      size="xs"
                                      onClick={() =>
                                        setEditingTools((prev) => ({ ...prev, [item.id]: true }))
                                      }
                                    >
                                      更换
                                    </Button>
                                    <Button
                                      type="button"
                                      variant="ghost"
                                      size="xs"
                                      onClick={() => {
                                        setItemStatus((prev) => ({ ...prev, [item.id]: "pending" }))
                                        setProbeNotes((prev) => {
                                          const next = { ...prev }
                                          delete next[item.id]
                                          return next
                                        })
                                        setPathInputs((prev) => ({ ...prev, [item.id]: "" }))
                                        setExtraInputs((prev) => ({ ...prev, [item.id]: "" }))
                                        setSecretInputs((prev) => ({ ...prev, [item.id]: "" }))
                                        setEditingTools((prev) => ({ ...prev, [item.id]: false }))
                                        if (item.id === "scansci") {
                                          setSelectedSchoolId("")
                                          void onClearInstitutionSession?.()
                                        }
                                      }}
                                    >
                                      {item.id === "scansci" ? "清除登录态" : "清除"}
                                    </Button>
                                  </div>
                                </div>
                              ) : (
                                <>
                                  {item.id === "vision" ? (
                                    <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
                                      <div className="space-y-1.5">
                                        <label className="text-xs font-medium text-muted-foreground">
                                          视觉模型服务地址（留空沿用全局）
                                        </label>
                                        <Input
                                          type="text"
                                          placeholder="https://api.example.com/v1"
                                          value={pathInputs[item.id] ?? ""}
                                          disabled={isProbing}
                                          onKeyDown={onEnterSubmit}
                                          onChange={(e) =>
                                            setPathInputs((prev) => ({ ...prev, [item.id]: e.target.value }))
                                          }
                                        />
                                      </div>
                                      <div className="space-y-1.5">
                                        <label className="text-xs font-medium text-muted-foreground">
                                          视觉服务 API Key（可选）
                                        </label>
                                        <Input
                                          type="password"
                                          placeholder="sk-..."
                                          value={secretInputs[item.id] ?? ""}
                                          disabled={isProbing}
                                          onKeyDown={onEnterSubmit}
                                          onChange={(e) =>
                                            setSecretInputs((prev) => ({ ...prev, [item.id]: e.target.value }))
                                          }
                                        />
                                      </div>
                                    </div>
                                  ) : null}

                                  {item.id === "scansci" ? (
                                    <div className="flex flex-col gap-2">
                                      <div className="grid grid-cols-4 gap-2">
                                        {(
                                          [
                                            { id: "carsi", label: "CARSI 联盟" },
                                            { id: "webvpn", label: "校园 WebVPN" },
                                            { id: "ezproxy", label: "EZProxy" },
                                            { id: "oa", label: "仅开放获取" },
                                          ] as const
                                        ).map((opt) => (
                                          <button
                                            key={opt.id}
                                            type="button"
                                            aria-pressed={scansciGateway === opt.id}
                                            onClick={() => setScansciGateway(opt.id)}
                                            className={cn(
                                              "cursor-pointer rounded-lg border px-2.5 py-2 text-xs font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                              scansciGateway === opt.id
                                                ? "border-primary bg-primary/10 text-foreground"
                                                : "border-border text-muted-foreground hover:bg-muted/40 hover:text-foreground",
                                            )}
                                          >
                                            {opt.label}
                                          </button>
                                        ))}
                                      </div>
                                      {scansciGateway === "webvpn" ? (
                                        <div className="space-y-1.5">
                                          <Input
                                            type="text"
                                            placeholder="搜索内置 140 所高校（例如：清华大学、南京大学）"
                                            value={selectedSchoolId || schoolQuery}
                                            disabled={isProbing || instLoginRunning}
                                            onKeyDown={onEnterSubmit}
                                            onChange={(e) => {
                                              setSelectedSchoolId("")
                                              setSchoolQuery(e.target.value)
                                            }}
                                          />
                                          {schoolMatches.length > 0 && !selectedSchoolId ? (
                                            <div className="flex flex-wrap gap-1.5">
                                              {schoolMatches.map((s) => (
                                                <button
                                                  key={s.schoolId}
                                                  type="button"
                                                  onClick={() => {
                                                    setSelectedSchoolId(s.schoolId)
                                                    setSchoolQuery(s.schoolId)
                                                    setPathInputs((prev) => ({ ...prev, scansci: s.entryUrl }))
                                                  }}
                                                  className="cursor-pointer rounded-md border border-border bg-muted/30 px-2 py-1 text-xs text-foreground transition-colors hover:border-primary"
                                                >
                                                  {s.schoolId}
                                                </button>
                                              ))}
                                            </div>
                                          ) : null}
                                        </div>
                                      ) : (
                                        <Input
                                          type="text"
                                          placeholder={
                                            scansciGateway === "oa"
                                              ? "联系邮箱（用于 Unpaywall / OpenAlex 礼貌池）"
                                              : scansciGateway === "ezproxy"
                                                ? "机构 EZProxy 登录地址（https://ezproxy.university.edu/login）"
                                                : "固定使用 https://www.carsi.edu.cn/ 联盟入口（可留空）"
                                          }
                                          value={pathInputs[item.id] ?? ""}
                                          disabled={isProbing || instLoginRunning}
                                          onKeyDown={onEnterSubmit}
                                          onChange={(e) =>
                                            setPathInputs((prev) => ({ ...prev, [item.id]: e.target.value }))
                                          }
                                        />
                                      )}
                                    </div>
                                  ) : null}

                                  {item.id === "compute-ssh" ? (
                                    <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
                                      <div className="space-y-1.5">
                                        <label className="text-xs font-medium text-muted-foreground">
                                          SSH 主机或别名（~/.ssh/config）
                                        </label>
                                        <Input
                                          type="text"
                                          placeholder="user@gpu-lab.example.edu"
                                          value={pathInputs[item.id] ?? ""}
                                          disabled={isProbing}
                                          onKeyDown={onEnterSubmit}
                                          onChange={(e) =>
                                            setPathInputs((prev) => ({ ...prev, [item.id]: e.target.value }))
                                          }
                                        />
                                      </div>
                                      <div className="space-y-1.5">
                                        <label className="text-xs font-medium text-muted-foreground">
                                          远程实验目录（可选）
                                        </label>
                                        <Input
                                          type="text"
                                          placeholder="~/werden-runs"
                                          value={extraInputs[item.id] ?? ""}
                                          disabled={isProbing}
                                          onKeyDown={onEnterSubmit}
                                          onChange={(e) =>
                                            setExtraInputs((prev) => ({ ...prev, [item.id]: e.target.value }))
                                          }
                                        />
                                      </div>
                                    </div>
                                  ) : null}

                                  {item.id === "domain-tools" ? (
                                    <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
                                      <div className="space-y-1.5">
                                        <label className="text-xs font-medium text-muted-foreground">
                                          Lean 4 可执行路径（留空自动探测）
                                        </label>
                                        <Input
                                          type="text"
                                          placeholder="自动探测 ~/.elan/bin/lean 或 PATH"
                                          value={pathInputs[item.id] ?? ""}
                                          disabled={isProbing}
                                          onKeyDown={onEnterSubmit}
                                          onChange={(e) =>
                                            setPathInputs((prev) => ({ ...prev, [item.id]: e.target.value }))
                                          }
                                        />
                                      </div>
                                      <div className="space-y-1.5">
                                        <label className="text-xs font-medium text-muted-foreground">
                                          Lake 工程目录（可选，含 Mathlib）
                                        </label>
                                        <Input
                                          type="text"
                                          placeholder="留空则按单文件内核校验"
                                          value={extraInputs[item.id] ?? ""}
                                          disabled={isProbing}
                                          onKeyDown={onEnterSubmit}
                                          onChange={(e) =>
                                            setExtraInputs((prev) => ({ ...prev, [item.id]: e.target.value }))
                                          }
                                        />
                                      </div>
                                    </div>
                                  ) : null}

                                  {item.id === "external-agents" ? (() => {
                                    const busUrl = externalAgentBus?.endpoint || "http://127.0.0.1:4180/mcp"
                                    const busToken = externalAgentBus?.tokenPreview || "<WERDEN_BUS_TOKEN>"
                                    const snippets: Record<typeof busClientTab, string> = {
                                      claude: `claude mcp add --transport http werden ${busUrl} --header "Authorization: Bearer ${busToken}"`,
                                      codex: `codex mcp add werden --url ${busUrl}`,
                                      cursor: `{"mcpServers":{"werden":{"url":"${busUrl}","headers":{"Authorization":"Bearer ${busToken}"}}}}`,
                                      http: `POST ${busUrl.replace(/\/mcp$/, "/v1/bus/register")}  Authorization: Bearer ${busToken}`,
                                    }
                                    const currentSnippet = snippets[busClientTab]
                                    return (
                                      <div className="flex flex-col gap-2">
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                          <div className="flex flex-wrap items-center gap-1.5">
                                            {(
                                              [
                                                { id: "claude", label: "Claude Code" },
                                                { id: "codex", label: "Codex CLI" },
                                                { id: "cursor", label: "Cursor / OpenCode" },
                                                { id: "http", label: "HTTP / OpenMathOS" },
                                              ] as const
                                            ).map((tab) => (
                                              <button
                                                key={tab.id}
                                                type="button"
                                                aria-pressed={busClientTab === tab.id}
                                                onClick={() => {
                                                  setBusClientTab(tab.id)
                                                  setBusCopied(false)
                                                }}
                                                className={cn(
                                                  "cursor-pointer rounded-md border px-2 py-1 text-xs font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                                  busClientTab === tab.id
                                                    ? "border-primary bg-primary/10 text-foreground"
                                                    : "border-border text-muted-foreground hover:text-foreground",
                                                )}
                                              >
                                                {tab.label}
                                              </button>
                                            ))}
                                          </div>
                                          <div className="flex items-center gap-1">
                                            {(
                                              [
                                                { id: "safe", label: "安全协作" },
                                                { id: "readonly", label: "仅只读" },
                                              ] as const
                                            ).map((mode) => (
                                              <button
                                                key={mode.id}
                                                type="button"
                                                aria-pressed={busSafetyMode === mode.id}
                                                onClick={() => setBusSafetyMode(mode.id)}
                                                className={cn(
                                                  "cursor-pointer rounded-md border px-2 py-1 text-xs transition-colors",
                                                  busSafetyMode === mode.id
                                                    ? "border-primary bg-primary/10 text-foreground"
                                                    : "border-border text-muted-foreground hover:text-foreground",
                                                )}
                                              >
                                                {mode.label}
                                              </button>
                                            ))}
                                          </div>
                                        </div>
                                        <div className="flex items-center justify-between gap-2 rounded-lg border border-border/70 bg-muted/25 px-3 py-2">
                                          <code className="min-w-0 flex-1 truncate font-mono text-xs text-muted-foreground">
                                            {currentSnippet}
                                          </code>
                                          <Button
                                            type="button"
                                            size="xs"
                                            variant="outline"
                                            onClick={() => {
                                              void navigator.clipboard?.writeText(currentSnippet)
                                              setBusCopied(true)
                                            }}
                                          >
                                            {busCopied ? <CheckIcon /> : <CopyIcon />}
                                            {busCopied ? "已复制" : "复制"}
                                          </Button>
                                        </div>
                                      </div>
                                    )
                                  })() : null}

                                  {item.id !== "vision" &&
                                  item.id !== "scansci" &&
                                  item.id !== "compute-ssh" &&
                                  item.id !== "domain-tools" &&
                                  item.id !== "external-agents" &&
                                  item.pathLabel ? (
                                    <div className="space-y-1.5">
                                      <label className="text-xs font-medium text-muted-foreground">
                                        {item.pathLabel}
                                      </label>
                                      <Input
                                        type="text"
                                        placeholder={item.pathPlaceholder}
                                        value={pathInputs[item.id] ?? ""}
                                        disabled={isProbing}
                                        onKeyDown={onEnterSubmit}
                                        onChange={(e) =>
                                          setPathInputs((prev) => ({ ...prev, [item.id]: e.target.value }))
                                        }
                                      />
                                    </div>
                                  ) : null}

                                  {isError && note?.label ? (
                                    <p className="text-xs text-destructive">{note.label}</p>
                                  ) : null}
                                </>
                              )}

                              {activeTask ? (
                                activeTask.status === "done" ? (
                                  <div className="flex items-center gap-2.5 rounded-xl border border-primary/40 bg-primary/10 px-4 py-3">
                                    <CheckCircle2Icon className="size-4 shrink-0 text-primary" />
                                    <p className="truncate text-xs font-medium text-foreground">
                                      {activeTask.label} · 已就绪
                                    </p>
                                  </div>
                                ) : (
                                  <div className="space-y-1.5 rounded-xl border border-border/70 bg-muted/25 p-3">
                                    <div className="flex items-center justify-between text-xs">
                                      <span className="font-medium">{activeTask.label}</span>
                                      <span className="tabular-nums text-muted-foreground">
                                        {activeTask.progress}%
                                      </span>
                                    </div>
                                    <Progress value={activeTask.progress} />
                                  </div>
                                )
                              ) : null}

                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex flex-wrap items-center gap-2">
                                  {item.id === "scansci" && scansciGateway !== "oa" ? (
                                    instLoginRunning ? (
                                      <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        onClick={() => {
                                          void onCancelInstitutionLogin?.()
                                          setInstLoginRunning(false)
                                        }}
                                      >
                                        <Loader2Icon className="animate-spin" />
                                        等待登录 · 点击取消
                                      </Button>
                                    ) : (
                                      <Button
                                        type="button"
                                        size="sm"
                                        variant="secondary"
                                        disabled={isProbing}
                                        onClick={() => void handleStartInstitutionLogin()}
                                      >
                                        <GlobeIcon />
                                        {isDetected ? "重新登录机构账号" : "打开浏览器登录机构账号"}
                                      </Button>
                                    )
                                  ) : null}
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant={isDetected || (item.id === "scansci" && scansciGateway !== "oa") ? "outline" : "secondary"}
                                    disabled={isProbing || instLoginRunning}
                                    onClick={() => void handleProbeTool(item)}
                                  >
                                    {isProbing ? (
                                      <Loader2Icon className="animate-spin" />
                                    ) : (
                                      <RefreshCwIcon />
                                    )}
                                    {isProbing ? "检测中…" : submitLabel}
                                  </Button>
                                  {!isDetected && item.supportsBackgroundInstall ? (
                                    <Button
                                      type="button"
                                      size="sm"
                                      variant="outline"
                                      disabled={activeTask?.status === "running"}
                                      onClick={() => triggerBackgroundInstall(item)}
                                    >
                                      <CloudDownloadIcon />
                                      {item.installLabel ?? "后台安装并继续"}
                                    </Button>
                                  ) : null}
                                  {hasSaved && editingTools[item.id] ? (
                                    <Button
                                      type="button"
                                      size="sm"
                                      variant="ghost"
                                      disabled={isProbing}
                                      onClick={() =>
                                        setEditingTools((prev) => ({ ...prev, [item.id]: false }))
                                      }
                                    >
                                      取消
                                    </Button>
                                  ) : null}
                                </div>
                                {!isDetected ? (
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => {
                                      setItemStatus((prev) => ({ ...prev, [item.id]: "skipped" }))
                                      const idx = setupItems.findIndex((x) => x.id === item.id)
                                      if (idx < setupItems.length - 1) setSetupTabId(setupItems[idx + 1]!.id)
                                    }}
                                  >
                                    跳过此工具
                                  </Button>
                                ) : null}
                              </div>
                            </div>
                            )
                          })() : null}
                        </div>
                      </div>
                )
              })()}
            </div>
          ) : null}

              {/* STAGE 3 (M4): Researcher Profile (vertical progress driven, zero pill row) */}
              {stage === "profile" ? (
                <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5">
                  <ResearchProfileRailContent
                    setup={setup}
                    activeStep={profileStep}
                    answers={answers}
                    extras={extras}
                    onAnswersChange={setAnswers}
                    onExtrasChange={setExtras}
                    onSelectStep={setProfileStep}
                  />
                </div>
              ) : null}

              {/* STAGE 4 (M5): Redesigned Unified First Topic Creation (flex-1 pure top image -> zero bottom void) */}
              {stage === "topic" ? (
                <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-5 pb-5">
                  {topicStep === "basics" ? (
                    <div className="flex min-h-full flex-1 flex-col gap-3.5">
                      <Card05MediaBanner
                        caption="命名课题并写下初步想法"
                        {...resolveOnboardingMedia(mediaBaseUrl, "G01")}
                        shouldAnimate={shouldAnimate}
                      />
                      <p className="shrink-0 text-xs text-muted-foreground">
                        只需写清大致方向，核心问题与子问题进入工作台后小准会和你一起细化。
                      </p>
                      <div className="flex shrink-0 flex-col gap-3">
                        <div className="space-y-1.5">
                          <label className="text-xs font-medium text-muted-foreground">课题名称</label>
                          <Input
                            placeholder="例如：多模态科学图表理解中的幻觉抑制研究"
                            value={topicDraft.title}
                            onChange={(e) => setTopicDraft((prev) => ({ ...prev, title: e.target.value }))}
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-medium text-muted-foreground">
                            初步核心问题或想法（选填）
                          </label>
                          <Textarea
                            rows={3}
                            placeholder="写下你目前最想解决的问题、困惑或准备复现的方向…"
                            value={topicDraft.coreQuestion}
                            onChange={(e) =>
                              setTopicDraft((prev) => ({ ...prev, coreQuestion: e.target.value }))
                            }
                          />
                        </div>
                      </div>
                    </div>
                  ) : null}

                  {topicStep === "sources" ? (
                    <div className="flex min-h-full flex-1 flex-col gap-3.5">
                      <Card05MediaBanner
                        caption="只读挂载已有资料与会话"
                        {...resolveOnboardingMedia(mediaBaseUrl, "G08")}
                        shouldAnimate={shouldAnimate}
                      />
                      <p className="shrink-0 text-xs text-muted-foreground">
                        原文件夹严格只读、绝不修改原件；空白开题可直接点右上角「›」跳过。
                      </p>
                      <div className="flex shrink-0 flex-col gap-3">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium text-muted-foreground">只读源文件夹</span>
                          <Button
                            type="button"
                            size="xs"
                            variant="outline"
                            onClick={async () => {
                              if (onPickFolder) {
                                const picked = await onPickFolder()
                                if (picked && !topicDraft.folders.includes(picked.label)) {
                                  setTopicDraft((prev) => ({
                                    ...prev,
                                    folders: [...prev.folders, picked.label],
                                    folderRefs: [...(prev.folderRefs ?? []), picked],
                                  }))
                                }
                                return
                              }
                              const next = sampleFolders.find((f) => !topicDraft.folders.includes(f))
                              if (next) {
                                setTopicDraft((prev) => ({ ...prev, folders: [...prev.folders, next] }))
                              }
                            }}
                          >
                            <FolderPlusIcon />
                            挂载本地目录
                          </Button>
                        </div>
                        {topicDraft.folders.length === 0 ? (
                          <p className="rounded-lg border border-dashed p-3 text-xs text-muted-foreground">
                            尚未挂载目录（空白开题可留空）
                          </p>
                        ) : (
                          <ul className="space-y-1.5">
                            {topicDraft.folders.map((folder) => (
                              <li
                                key={folder}
                                className="flex items-center justify-between gap-2 rounded-lg border bg-muted/25 px-3 py-2 text-xs"
                              >
                                <span className="truncate">{folder}</span>
                                <Button
                                  type="button"
                                  size="xs"
                                  variant="ghost"
                                  onClick={() =>
                                    setTopicDraft((prev) => ({
                                      ...prev,
                                      folders: prev.folders.filter((f) => f !== folder),
                                      ...(prev.folderRefs
                                        ? { folderRefs: prev.folderRefs.filter((r) => r.label !== folder) }
                                        : {}),
                                    }))
                                  }
                                >
                                  <Trash2Icon />
                                </Button>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium text-muted-foreground">关联已有 DSH 会话</span>
                          <Button
                            type="button"
                            size="xs"
                            variant="outline"
                            onClick={async () => {
                              if (onPickSession) {
                                const picked = await onPickSession()
                                if (picked && !topicDraft.sessions.includes(picked.label)) {
                                  setTopicDraft((prev) => ({
                                    ...prev,
                                    sessions: [...prev.sessions, picked.label],
                                    sessionRefs: [...(prev.sessionRefs ?? []), picked],
                                  }))
                                }
                                return
                              }
                              const next = sampleSessions.find((s) => !topicDraft.sessions.includes(s))
                              if (next) {
                                setTopicDraft((prev) => ({ ...prev, sessions: [...prev.sessions, next] }))
                              }
                            }}
                          >
                            <MessageSquarePlusIcon />
                            关联历史会话
                          </Button>
                        </div>
                        {topicDraft.sessions.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {topicDraft.sessions.map((session) => (
                              <Badge key={session} variant="secondary">
                                {session}
                              </Badge>
                            ))}
                          </div>
                        ) : null}
                      </div>

                      {organizing ? (
                        <div className="space-y-1.5 rounded-xl border bg-muted/25 p-3">
                          <div className="flex items-center justify-between text-xs">
                            <span>课题整理助手正在读取授权片段并起草问题卡…</span>
                            <span className="tabular-nums">{organizeProgress}%</span>
                          </div>
                          <Progress value={organizeProgress} />
                        </div>
                      ) : (
                        <div className="flex justify-end">
                          <Button
                            type="button"
                            size="sm"
                            variant="secondary"
                            onClick={() => void handleOrganizeTopic()}
                          >
                            <SparklesIcon />
                            用 AI 整理为课题草稿
                          </Button>
                        </div>
                      )}
                      </div>
                    </div>
                  ) : null}

                  {topicStep === "confirm" ? (
                    <div className="flex min-h-full flex-1 flex-col gap-3.5">
                      <Card05MediaBanner
                        caption="确认课题并进入工作台"
                        {...resolveOnboardingMedia(mediaBaseUrl, "G15")}
                        shouldAnimate={shouldAnimate}
                      />
                      <p className="shrink-0 text-xs text-muted-foreground">
                        确认后立即创建并进入该课题主界面，所有内容后续随时可编辑。
                      </p>
                      <div className="grid shrink-0 grid-cols-1 gap-2.5 rounded-xl border border-border/60 bg-muted/25 p-4 text-sm">
                        <div>
                          <p className="text-xs text-muted-foreground">课题名称</p>
                          <p className="font-medium text-foreground">
                            {topicDraft.title.trim() || "未命名科研课题"}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">核心科学问题</p>
                          <p className="text-foreground">
                            {topicDraft.coreQuestion.trim() || "进入主界面后与小准共同梳理"}
                          </p>
                        </div>
                        {topicDraft.goal.trim() ? (
                          <div>
                            <p className="text-xs text-muted-foreground">研究目标</p>
                            <p className="text-foreground">{topicDraft.goal}</p>
                          </div>
                        ) : null}
                        <div className="flex flex-wrap gap-2 pt-1 text-xs text-muted-foreground">
                          <Badge variant="outline">只读目录 {topicDraft.folders.length} 个</Badge>
                          <Badge variant="outline">关联会话 {topicDraft.sessions.length} 个</Badge>
                          <Badge variant="outline">
                            已填画像 {profileAnsweredCount} / {PROFILE_CARDS.length}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      {lightbox ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightbox.title}
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/80 p-6 backdrop-blur-sm"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="flex max-h-screen w-full max-w-4xl flex-col overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3 border-b px-4 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">{lightbox.title}</p>
                <p className="truncate text-xs text-muted-foreground">{lightbox.subtitle}</p>
              </div>
              <Button
                type="button"
                size="icon-sm"
                variant="ghost"
                aria-label="关闭放大预览"
                onClick={() => setLightbox(null)}
              >
                <XIcon />
              </Button>
            </div>
            <div className="flex min-h-0 flex-1 items-center justify-center bg-foreground/95 p-4 dark:bg-muted/90">
              <img
                src={lightbox.src}
                alt={lightbox.title}
                className="max-h-140 max-w-full rounded-lg object-contain"
              />
            </div>
          </div>
        </div>
      ) : null}
    </section>
  )
}
