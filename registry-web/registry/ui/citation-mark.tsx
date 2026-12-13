"use client"

import * as React from "react"

import { cn } from "@/registry/lib/utils"
import {
  splitCitationMarks,
  type CitationDetail,
  type CitationKind,
  type CitationRef,
  type CitationResolution,
  type CitationSourceState,
} from "@/registry/lib/citation-marks"
import { Button } from "@/registry/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/ui/popover"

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

function metaLine(detail: CitationDetail | null | undefined, yearFallback?: string): string {
  if (!detail) return ""
  const venue = detail.journal ?? detail.venue
  const year = detail.year ?? yearFallback
  return [venue, year].filter((value) => value !== undefined && String(value).trim() !== "").join(" · ")
}

function CitationCard({
  index,
  kind,
  value,
  detail,
  onOpen,
}: {
  index: number
  kind: CitationKind
  value?: string
  detail: CitationDetail | null
  onOpen?: () => void
}) {
  if (!detail) {
    const missing = kind === "paper" ? (value ?? "") : `DOI ${value ?? ""}`
    return <p className="text-xs text-muted-foreground">查无此文：{missing}</p>
  }
  const authors = authorLine(detail)
  const meta = metaLine(detail)
  const doi = detail.doi ?? (kind === "doi" ? value : "")
  return (
    <div data-slot="citation-card" className="flex flex-col gap-1 text-xs leading-relaxed">
      <p className="font-semibold break-words text-popover-foreground">{detail.title || "（无标题）"}</p>
      {authors !== "" ? <p className="text-muted-foreground">{authors}</p> : null}
      {meta !== "" ? <p className="text-muted-foreground">{meta}</p> : null}
      {doi !== undefined && doi !== "" ? <p className="break-all text-muted-foreground">DOI: {doi}</p> : null}
      {kind === "paper" && onOpen ? (
        <Button type="button" variant="outline" size="xs" className="mt-1 w-fit" onClick={onOpen}>
          打开
        </Button>
      ) : null}
    </div>
  )
}

function InvalidSourceCard({ index }: { index: number }) {
  return (
    <div data-slot="citation-card" className="flex flex-col gap-1 text-xs leading-relaxed">
      <p className="font-semibold text-warning">{INVALID_LABEL}</p>
      <p className="text-muted-foreground">
        这篇论文已不在课题文献库中，引用编号 [{index}] 保留供对照。
      </p>
    </div>
  )
}

function CitationMark({
  index,
  kind = "paper",
  citationKey,
  value,
  state = "loading",
  detail = null,
  onOpen,
  highlighted = false,
  className,
}: CitationMarkProps) {
  const [open, setOpen] = React.useState(false)
  const closeTimer = React.useRef<number | null>(null)
  const triggerRef = React.useRef<HTMLButtonElement | null>(null)
  const contentRef = React.useRef<HTMLDivElement | null>(null)
  const label = `[${index}]`
  const reveal = () => {
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current)
    setOpen(true)
  }
  const conceal = (next?: EventTarget | null) => {
    if (nodeInside(next ?? null, contentRef.current) || nodeInside(next ?? null, triggerRef.current)) return
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current)
    closeTimer.current = window.setTimeout(() => setOpen(false), 80)
  }
  const focusAction = () => {
    const action = contentRef.current?.querySelector("button")
    if (!(action instanceof HTMLElement)) return false
    action.focus()
    return true
  }
  React.useEffect(() => () => {
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current)
  }, [])
  const interactive = state === "ready" || state === "invalid-source"
  const markClass = cn(
    "mx-0.5 inline-flex h-5 items-center rounded-md border-0 px-1 align-baseline text-xs font-medium tabular-nums outline-none",
    state === "invalid-source"
      ? "bg-warning/15 text-warning"
      : state === "ready"
        ? "bg-primary/15 text-primary"
        : "bg-muted text-muted-foreground",
    interactive && "cursor-pointer",
    highlighted && "ring-2 ring-primary/50",
    className,
  )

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
    <Popover open={open} onOpenChange={setOpen}>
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
          onMouseEnter={reveal}
          onMouseLeave={(event) => conceal(event.relatedTarget)}
          onFocus={reveal}
          onBlur={(event) => conceal(event.relatedTarget)}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setOpen(false)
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
        className="pointer-events-auto w-80 max-w-[min(20rem,calc(100vw-1.5rem))] p-3"
        onMouseEnter={reveal}
        onMouseLeave={(event) => conceal(event.relatedTarget)}
        onOpenAutoFocus={(event) => event.preventDefault()}
      >
        <div
          ref={contentRef}
          onBlur={(event) => {
            if (nodeInside(event.relatedTarget, contentRef.current)) return
            if (event.relatedTarget === triggerRef.current) return
            conceal(event.relatedTarget)
          }}
          onKeyDown={(event) => {
            if (event.key !== "Tab" || !event.shiftKey) return
            const action = contentRef.current?.querySelector("button")
            if (event.target !== action) return
            event.preventDefault()
            triggerRef.current?.focus()
          }}
        >
          {state === "invalid-source" ? (
            <InvalidSourceCard index={index} />
          ) : (
            <CitationCard index={index} kind={kind} value={value} detail={detail} onOpen={onOpen} />
          )}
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
