"use client"

import * as React from "react"

import { cn } from "@/registry/lib/utils"
import {
  formatReference,
  splitCitationMarks,
  type CitationDetail,
  type CitationKind,
  type CitationRef,
  type CitationResolution,
  type CitationSourceState,
} from "@/registry/lib/citation-marks"
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/ui/popover"
import {
  citationIndexClass,
  ReferenceHoverPanel,
  type ReferenceHoverModel,
} from "@/registry/ui/reference-hover-card"

const UNRESOLVABLE_HINT = "这条引用暂时查不到题录"
const INVALID_LABEL = "来源已失效"

function nodeInside(node: EventTarget | null, root: HTMLElement | null): boolean {
  return node instanceof Node && root !== null && (root === node || root.contains(node))
}

export interface CitationMarkProps {
  index: number
  kind?: CitationKind
  citationKey?: string
  /** 论文 id 或 DOI。查不到题录时用作提示。 */
  value?: string
  /** 标记里写的年份。题录没有年份时，卡片和复制都用它。 */
  year?: string
  state?: CitationSourceState | "loading"
  detail?: CitationDetail | null
  onOpen?: () => void
  highlighted?: boolean
  className?: string
}

function authorLine(detail: CitationDetail | null | undefined): string {
  if (!detail) return ""
  if (Array.isArray(detail.authors)) return detail.authors.filter(Boolean).join(", ")
  return typeof detail.creators === "string" ? detail.creators : ""
}

function markModel(
  index: number,
  kind: CitationKind,
  value: string | undefined,
  detail: CitationDetail | null,
  invalid: boolean,
  markerYear?: string,
): ReferenceHoverModel {
  if (invalid) {
    return {
      kind: "paper",
      badge: "失效",
      title: INVALID_LABEL,
      body: `这篇论文已不在课题文献库中，引用编号 [${index}] 保留供对照。`,
    }
  }
  if (!detail) {
    const missing = kind === "paper" ? (value ?? "") : `DOI ${value ?? ""}`
    return { kind: "paper", badge: "查无", title: "查无此文", body: missing }
  }
  const authors = authorLine(detail)
  const venue = detail.journal ?? detail.venue
  const fromDetail = detail.year !== undefined && String(detail.year).trim() !== "" ? String(detail.year) : undefined
  const fromMarker = markerYear !== undefined && markerYear.trim() !== "" ? markerYear.trim() : undefined
  const year = fromDetail ?? fromMarker
  const doi = detail.doi ?? (kind === "doi" ? value : "")
  return {
    kind: "paper",
    badge: kind === "doi" ? "DOI" : "论文",
    title: detail.title || "（无标题）",
    authors: authors === "" ? undefined : authors,
    venue: venue === undefined || venue.trim() === "" ? undefined : venue,
    year,
    note: doi !== undefined && doi !== "" ? `DOI ${doi}` : undefined,
  }
}

function CitationMark({
  index,
  kind = "paper",
  citationKey,
  value,
  year,
  state = "loading",
  detail = null,
  onOpen,
  highlighted = false,
  className,
}: CitationMarkProps) {
  const [open, setOpen] = React.useState(false)
  const [copied, setCopied] = React.useState(false)
  const openTimer = React.useRef<number | null>(null)
  const closeTimer = React.useRef<number | null>(null)
  const blockOpen = React.useRef(false)
  const releaseOpen = React.useRef<((event: PointerEvent) => void) | null>(null)
  const triggerRef = React.useRef<HTMLButtonElement | null>(null)
  const contentRef = React.useRef<HTMLDivElement | null>(null)
  const interactive = state === "ready" || state === "invalid-source"
  const interactiveRef = React.useRef(interactive)
  interactiveRef.current = interactive
  const label = `[${index}]`
  const clearHoverTimers = () => {
    if (openTimer.current !== null) window.clearTimeout(openTimer.current)
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current)
    openTimer.current = null
    closeTimer.current = null
  }
  const reveal = (mode: "pointer" | "keyboard" = "pointer") => {
    if (blockOpen.current) return
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current)
    closeTimer.current = null
    if (mode === "keyboard" || open) {
      if (openTimer.current !== null) window.clearTimeout(openTimer.current)
      openTimer.current = null
      if (!open) setOpen(true)
      return
    }
    if (openTimer.current !== null) window.clearTimeout(openTimer.current)
    openTimer.current = window.setTimeout(() => {
      openTimer.current = null
      if (!interactiveRef.current) return
      setOpen(true)
    }, 150)
  }
  const conceal = (next?: EventTarget | null) => {
    if (nodeInside(next ?? null, contentRef.current) || nodeInside(next ?? null, triggerRef.current)) return
    clearHoverTimers()
    closeTimer.current = window.setTimeout(() => {
      closeTimer.current = null
      setOpen(false)
    }, 200)
  }
  const dismiss = () => {
    clearHoverTimers()
    blockOpen.current = true
    setOpen(false)
    if (releaseOpen.current) window.removeEventListener("pointermove", releaseOpen.current)
    const release = (event: PointerEvent) => {
      const target = event.target
      if (nodeInside(target, triggerRef.current) || nodeInside(target, contentRef.current)) return
      blockOpen.current = false
      window.removeEventListener("pointermove", release)
      if (releaseOpen.current === release) releaseOpen.current = null
    }
    releaseOpen.current = release
    window.addEventListener("pointermove", release)
  }
  const focusAction = () => {
    const action = contentRef.current?.querySelector("button")
    if (!(action instanceof HTMLElement)) return false
    action.focus()
    return true
  }
  React.useEffect(() => () => {
    if (openTimer.current !== null) window.clearTimeout(openTimer.current)
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current)
    if (releaseOpen.current) window.removeEventListener("pointermove", releaseOpen.current)
  }, [])
  React.useEffect(() => {
    if (interactive) return
    if (openTimer.current !== null) window.clearTimeout(openTimer.current)
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current)
    openTimer.current = null
    closeTimer.current = null
    setOpen(false)
  }, [interactive])
  const tone = state === "invalid-source" ? "warning" : state === "ready" ? "ready" : "muted"
  const markClass = cn(
    "mx-0.5",
    citationIndexClass(tone),
    highlighted && "ring-2 ring-primary/50",
    className,
  )
  const model = markModel(index, kind, value, detail, state === "invalid-source", year)
  const citationText = detail
    ? formatReference({ key: citationKey ?? "", index, kind, value: value ?? "", year }, detail)
    : ""

  if (!interactive) {
    const title = state === "unresolvable" && kind === "paper" ? UNRESOLVABLE_HINT : value
    return (
      <span
        data-slot="citation-mark"
        data-citation-key={citationKey}
        data-citation-state={kind === "doi" ? "doi" : state}
        title={title}
        className={markClass}
      >
        {label}
      </span>
    )
  }

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        if (next && blockOpen.current) return
        if (!next) clearHoverTimers()
        setOpen(next)
      }}
    >
      <PopoverTrigger asChild>
        <button
          ref={triggerRef}
          type="button"
          data-slot="citation-mark"
          data-citation-key={citationKey}
          data-citation-state={state}
          tabIndex={0}
          aria-label={`引用 ${label}`}
          className={markClass}
          onMouseEnter={() => reveal()}
          onMouseLeave={(event) => conceal(event.relatedTarget)}
          onFocus={() => reveal("keyboard")}
          onBlur={(event) => {
            if (nodeInside(event.relatedTarget, contentRef.current)) return
            blockOpen.current = false
            if (releaseOpen.current) {
              window.removeEventListener("pointermove", releaseOpen.current)
              releaseOpen.current = null
            }
            conceal(event.relatedTarget)
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              dismiss()
              return
            }
            if (event.key === "Tab" && !event.shiftKey && open && focusAction()) event.preventDefault()
          }}
          onClick={(event) => event.preventDefault()}
        >
          {label}
        </button>
      </PopoverTrigger>
      <PopoverContent
        side="top"
        align="start"
        sideOffset={6}
        data-slot="citation-popover"
        className="pointer-events-auto w-auto overflow-hidden p-0"
        onMouseEnter={() => reveal()}
        onMouseLeave={(event) => conceal(event.relatedTarget)}
        onOpenAutoFocus={(event) => event.preventDefault()}
      >
        <div
          ref={contentRef}
          data-slot="citation-card"
          onBlur={(event) => {
            if (nodeInside(event.relatedTarget, contentRef.current)) return
            if (event.relatedTarget === triggerRef.current) return
            conceal(event.relatedTarget)
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              dismiss()
              triggerRef.current?.focus()
              return
            }
            if (event.key !== "Tab" || !event.shiftKey) return
            const action = contentRef.current?.querySelector("button")
            if (event.target !== action) return
            event.preventDefault()
            triggerRef.current?.focus()
          }}
        >
          <ReferenceHoverPanel
            model={model}
            copied={copied}
            openLabel="打开"
            onOpen={
              state === "ready" && kind === "paper" && onOpen
                ? () => {
                    dismiss()
                    onOpen()
                  }
                : undefined
            }
            onCopy={
              citationText === ""
                ? undefined
                : () => {
                    const clipboard = typeof navigator === "undefined" ? undefined : navigator.clipboard
                    if (!clipboard) return
                    void clipboard.writeText(citationText).then(() => {
                      setCopied(true)
                      window.setTimeout(() => setCopied(false), 1600)
                    })
                  }
            }
          />
        </div>
      </PopoverContent>
    </Popover>
  )
}

export interface CitationPassageProps {
  text: string
  numbering: ReadonlyMap<string, number>
  resolutions?: ReadonlyMap<string, CitationResolution>
  onOpen?: (ref: CitationRef) => void
  highlightedKey?: string
  className?: string
}

/** 把一段正文里的引用标记换成行内编号。题录由调用方传入。 */
function CitationPassage({
  text,
  numbering,
  resolutions,
  onOpen,
  highlightedKey,
  className,
}: CitationPassageProps) {
  const parts = splitCitationMarks(text, numbering)
  return (
    <span data-slot="citation-passage" className={className}>
      {parts.map((part, index) => {
        if (part.type === "text") return <React.Fragment key={`t-${index}`}>{part.text}</React.Fragment>
        const resolution = resolutions?.get(part.key)
        const state = part.kind === "doi" ? "unresolvable" : (resolution?.state ?? "loading")
        return (
          <CitationMark
            key={`c-${index}`}
            index={part.index}
            kind={part.kind}
            citationKey={part.key}
            value={part.value}
            year={part.year}
            state={state}
            detail={resolution?.detail ?? null}
            highlighted={highlightedKey === part.key}
            onOpen={onOpen ? () => onOpen(part) : undefined}
          />
        )
      })}
    </span>
  )
}

export type CitationVerificationState =
  | "located"
  | "verified"
  | "stale"
  | "abstract_only"
  | "unverified"

export interface CitationAnchorItem {
  /** 锚点唯一标识，对应正文中的 `[[cite:anchorId]]` */
  id: string
  /** 正文展示序号（如 1、2） */
  index: number
  /** 论文或来源短标题 */
  paperTitle: string
  /** 作者与年份摘要，如 "Anderson et al., 2024" */
  authorsYear?: string
  /** 页码（页级或块级锚点具备） */
  page?: number
  /** 原文摘录片段 */
  quote?: string
  /** 核验状态 */
  state: CitationVerificationState
  /** 解析引擎来源 */
  parseEngine?: "mineru" | "pdfjs" | "abstract"
  /** 定位精度 */
  precision?: "block" | "page" | "text-only"
  /** 点击跳转详情栏的资源地址。带行号时写成 `werden:paper/<id>#L86`。 */
  address?: string
  /** 胶囊上的短名，如「Zhang 2021」。有行号时替代 `[n · P.x]`。 */
  shortName?: string
  /** 解析稿行号，从 1 起。 */
  line?: number
  lineEnd?: number
}

export interface CitationBadgeProps {
  citation: CitationAnchorItem
  onOpenDetail?: (citation: CitationAnchorItem) => void
  /** 由正文承载原文时仅作可展开按钮，不额外叠加悬浮卡。 */
  disclosure?: { id: string; expanded: boolean }
  className?: string
}

const VERIFICATION_META: Record<CitationVerificationState, { label: string; pillClass: string }> = {
  located: {
    label: "原文已定位",
    pillClass: "border-info/35 bg-info/10 text-foreground hover:bg-info/18",
  },
  verified: {
    label: "结论已核实",
    pillClass: "border-success/35 bg-success/10 text-foreground hover:bg-success/18",
  },
  stale: {
    label: "解析版次已更新",
    pillClass: "border-info/35 bg-info/10 text-foreground hover:bg-info/18",
  },
  abstract_only: {
    label: "仅题录摘要",
    pillClass: "border-warning/40 bg-warning/12 text-foreground hover:bg-warning/20",
  },
  unverified: {
    label: "待核实原文",
    pillClass: "border-destructive/40 bg-destructive/12 text-destructive hover:bg-destructive/20",
  },
}

const ENGINE_LABEL: Record<NonNullable<CitationAnchorItem["parseEngine"]>, string> = {
  mineru: "MinerU 坐标级解析",
  pdfjs: "PDF.js 页级提取",
  abstract: "公开题录摘要",
}

function anchorNote(citation: CitationAnchorItem): string {
  if (citation.parseEngine) return ENGINE_LABEL[citation.parseEngine]
  switch (citation.precision) {
    case "block":
      return "块级坐标锚点"
    case "page":
      return "页级锚点"
    case "text-only":
    case undefined:
      return "文本锚点"
    default: {
      const unreachable: never = citation.precision
      return unreachable
    }
  }
}

function quoteModel(citation: CitationAnchorItem, badge: string, location: string): ReferenceHoverModel {
  const fallback =
    citation.state === "abstract_only"
      ? "未获取开放 PDF 全文，当前仅能核对公开摘要，不可作为全文实验细节定论。"
      : "暂无原文片段摘录，请前往右侧详情栏复核。"
  return {
    kind: "quote",
    title: citation.paperTitle,
    authors: citation.authorsYear,
    note: anchorNote(citation),
    badge,
    location,
    body: citation.quote ?? fallback,
  }
}

/** 证据角标。和行内编号共用这一份悬浮卡，胶囊上多了核验色和页码或行号。 */
function CitationBadge({ citation, onOpenDetail, disclosure, className }: CitationBadgeProps) {
  const [open, setOpen] = React.useState(false)
  const [copied, setCopied] = React.useState(false)
  const openTimer = React.useRef<number | null>(null)
  const closeTimer = React.useRef<number | null>(null)
  const clearHoverTimers = () => {
    if (openTimer.current !== null) window.clearTimeout(openTimer.current)
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current)
    openTimer.current = null
    closeTimer.current = null
  }
  const showCard = () => {
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current)
    closeTimer.current = null
    if (open) {
      if (openTimer.current !== null) window.clearTimeout(openTimer.current)
      openTimer.current = null
      return
    }
    if (openTimer.current !== null) window.clearTimeout(openTimer.current)
    openTimer.current = window.setTimeout(() => {
      openTimer.current = null
      setOpen(true)
    }, 150)
  }
  const hideCard = () => {
    clearHoverTimers()
    closeTimer.current = window.setTimeout(() => {
      closeTimer.current = null
      setOpen(false)
    }, 200)
  }
  const dismissCard = () => {
    clearHoverTimers()
    setOpen(false)
  }
  React.useEffect(() => () => clearHoverTimers(), [])
  const meta = VERIFICATION_META[citation.state]
  const lineLabel =
    citation.line !== undefined
      ? citation.lineEnd !== undefined && citation.lineEnd !== citation.line
        ? `L${citation.line}–L${citation.lineEnd}`
        : `L${citation.line}`
      : undefined
  const located =
    citation.shortName !== undefined && lineLabel !== undefined ? `${citation.shortName} · ${lineLabel}` : undefined
  const badgeText =
    located ?? (citation.page !== undefined ? `${citation.index} · P.${citation.page}` : String(citation.index))
  const visible = located ?? `[${badgeText}]`
  const place =
    citation.line !== undefined && citation.page !== undefined
      ? `第 ${citation.page} 页 · 第 ${citation.line} 行`
      : citation.line !== undefined
        ? `第 ${citation.line} 行`
        : citation.page !== undefined
          ? `第 ${citation.page} 页`
          : "无页码"

  const trigger = (
    <button
      type="button"
      data-slot="citation-badge"
      data-state-verification={citation.state}
      data-line={citation.line}
      aria-label={`文献引用 ${visible}：${citation.paperTitle}（${meta.label}）`}
      aria-expanded={disclosure?.expanded}
      aria-controls={disclosure?.expanded ? disclosure.id : undefined}
      onMouseEnter={disclosure ? undefined : showCard}
      onMouseLeave={disclosure ? undefined : hideCard}
      onKeyDown={
        disclosure
          ? undefined
          : (event) => {
              if (event.key !== "Escape") return
              event.preventDefault()
              dismissCard()
            }
      }
      onClick={() => {
        dismissCard()
        onOpenDetail?.(citation)
      }}
      className={cn(
        "mx-0.5 inline-flex h-5 cursor-pointer items-center gap-1 rounded-md border px-1.5 align-baseline font-mono text-xs font-medium tabular-nums outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/50",
        meta.pillClass,
        className,
      )}
    >
      <span>{visible}</span>
    </button>
  )
  if (disclosure) return trigger
  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        if (!next) dismissCard()
      }}
    >
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent
        side="top"
        align="end"
        sideOffset={6}
        collisionPadding={16}
        data-slot="citation-popover"
        onMouseEnter={showCard}
        onMouseLeave={hideCard}
        onOpenAutoFocus={(event) => event.preventDefault()}
        className="w-auto overflow-hidden p-0"
      >
        <ReferenceHoverPanel
          model={quoteModel(citation, meta.label, place)}
          copied={copied}
          onCopy={() => {
            const line = [citation.authorsYear, citation.paperTitle].filter(Boolean).join(". ")
            const clipboard = typeof navigator === "undefined" ? undefined : navigator.clipboard
            if (!clipboard || line === "") return
            void clipboard.writeText(line).then(() => {
              setCopied(true)
              window.setTimeout(() => setCopied(false), 1600)
            })
          }}
          onOpen={
            onOpenDetail
              ? () => {
                  dismissCard()
                  onOpenDetail(citation)
                }
              : undefined
          }
          openLabel="对照原文"
        />
      </PopoverContent>
    </Popover>
  )
}

export { CitationBadge, CitationMark, CitationPassage }
