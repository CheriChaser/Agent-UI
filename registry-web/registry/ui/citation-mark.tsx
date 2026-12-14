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

export { CitationMark, CitationPassage }
