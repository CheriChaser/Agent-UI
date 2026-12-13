"use client"

import * as React from "react"
import { createPortal } from "react-dom"

import { useMotionConfig } from "@/registry/hooks/use-motion-config"
import { layerFrame, useLayerHost } from "@/registry/hooks/use-layer-host"
import {
  HOVER_CARD_WIDTH,
  placePaperHoverCard,
  type HoverAnchor,
  type HoverCardPlacement,
} from "@/registry/lib/paper-hover-placement"
import { cn } from "@/registry/lib/utils"
import { Button } from "@/registry/ui/button"

const SHOW_DELAY_MS = 180
const HIDE_DELAY_MS = 120

export interface PaperHoverDetail {
  title: string
  authors: string
  meta: string
  abstract: string
}

export type PaperHoverAvailability = "known" | "unverified" | "unresolved"

type CopyState = "idle" | "busy" | "done" | "failed"

export interface PaperHoverCardProps {
  /** known 才拉得到题录。unverified / unresolved 只说明为什么没有卡片正文。 */
  state: PaperHoverAvailability
  /** known 时：loading 读取中，null 这次没取到，对象是题录。 */
  detail?: PaperHoverDetail | null | "loading"
  anchor: HoverAnchor
  /** 已经格式化好的引用文本。有它才显示「复制引用」。 */
  citationText?: string
  onOpen?: () => void
  onRetry?: () => void
  onPointerEnter?: () => void
  onPointerLeave?: () => void
  onDismiss?: () => void
  /** 触发器把 Tab 送进卡片时，用来找到「打开详情」。 */
  contentRef?: React.RefObject<HTMLDivElement | null>
  className?: string
}

function unavailableMessage(state: "unverified" | "unresolved"): string {
  switch (state) {
    case "unresolved":
      return "这条引用还没有可定位的题录（DOI 未解析或未入库）。"
    case "unverified":
      return "这条引用暂时查不到题录：不在当前课题文献库里。"
    default: {
      const exhaustive: never = state
      return exhaustive
    }
  }
}

function copyLabel(copy: CopyState): string {
  switch (copy) {
    case "idle":
    case "failed":
      return "复制引用"
    case "busy":
      return "复制中…"
    case "done":
      return "已复制"
    default: {
      const exhaustive: never = copy
      return exhaustive
    }
  }
}

async function writeClipboard(text: string): Promise<void> {
  if (navigator.clipboard !== undefined) {
    try {
      await navigator.clipboard.writeText(text)
      return
    } catch {
      /* 权限被拒时改走选区复制 */
    }
  }
  const selection = document.getSelection()
  const ranges: Range[] = []
  if (selection !== null) {
    for (let index = 0; index < selection.rangeCount; index += 1) ranges.push(selection.getRangeAt(index))
  }
  const previous = document.activeElement
  const area = document.createElement("textarea")
  area.value = text
  area.readOnly = true
  area.tabIndex = -1
  area.style.position = "fixed"
  area.style.opacity = "0"
  document.body.append(area)
  area.focus()
  area.select()
  const copied = document.execCommand("copy")
  area.remove()
  if (previous instanceof HTMLElement) previous.focus()
  if (selection !== null) {
    selection.removeAllRanges()
    for (const range of ranges) selection.addRange(range)
  }
  if (!copied) throw new Error("copy failed")
}

/**
 * 悬停约 180ms 后由宿主挂上卡片。指针移进卡片时取消关闭。
 * prefers-reduced-motion 时不等待。
 */
function anchorOf(target: HTMLElement): HoverAnchor {
  const rect = target.getBoundingClientRect()
  return {
    left: rect.left,
    top: rect.top,
    right: rect.right,
    bottom: rect.bottom,
    width: rect.width,
    element: target,
  }
}

export interface PaperHoverTriggerProps {
  onMouseEnter: (event: React.MouseEvent<HTMLElement>) => void
  onMouseLeave: () => void
  onFocus: (event: React.FocusEvent<HTMLElement>) => void
  onBlur: (event: React.FocusEvent<HTMLElement>) => void
  onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => void
}

export function usePaperHoverDisclosure() {
  const { reducedMotion } = useMotionConfig()
  const [anchor, setAnchor] = React.useState<HoverAnchor | null>(null)
  const showTimer = React.useRef<number | null>(null)
  const hideTimer = React.useRef<number | null>(null)
  const cardRef = React.useRef<HTMLDivElement | null>(null)

  const clear = (timer: React.RefObject<number | null>) => {
    if (timer.current !== null) {
      window.clearTimeout(timer.current)
      timer.current = null
    }
  }

  React.useEffect(() => {
    const show = showTimer
    const hide = hideTimer
    return () => {
      if (show.current !== null) window.clearTimeout(show.current)
      if (hide.current !== null) window.clearTimeout(hide.current)
    }
  }, [])

  const showFrom = React.useCallback((target: HTMLElement, mode: "pointer" | "keyboard" = "pointer") => {
    clear(hideTimer)
    clear(showTimer)
    const open = () => {
      if (!target.isConnected) return
      setAnchor(anchorOf(target))
    }
    if (mode === "keyboard" || reducedMotion) {
      open()
      return
    }
    showTimer.current = window.setTimeout(open, SHOW_DELAY_MS)
  }, [reducedMotion])

  const scheduleHide = React.useCallback(() => {
    clear(showTimer)
    clear(hideTimer)
    hideTimer.current = window.setTimeout(() => setAnchor(null), reducedMotion ? 0 : HIDE_DELAY_MS)
  }, [reducedMotion])

  const cancelHide = React.useCallback(() => {
    clear(hideTimer)
  }, [])

  const dismiss = React.useCallback(() => {
    clear(showTimer)
    clear(hideTimer)
    setAnchor(null)
  }, [])

  const triggerProps = React.useMemo<PaperHoverTriggerProps>(() => ({
    onMouseEnter: (event) => showFrom(event.currentTarget, "pointer"),
    onMouseLeave: () => scheduleHide(),
    onFocus: (event) => showFrom(event.currentTarget, "keyboard"),
    onBlur: (event) => {
      const next = event.relatedTarget
      if (next instanceof Node && cardRef.current?.contains(next)) return
      scheduleHide()
    },
    onKeyDown: (event) => {
      if (event.key === "Escape") {
        event.preventDefault()
        dismiss()
        return
      }
      if (event.key !== "Tab" || event.shiftKey) return
      const action = cardRef.current?.querySelector("button:not([disabled])")
      if (!(action instanceof HTMLElement)) return
      event.preventDefault()
      action.focus()
    },
  }), [dismiss, scheduleHide, showFrom])

  return { anchor, cardRef, showFrom, scheduleHide, cancelHide, dismiss, triggerProps }
}

function PaperHoverCard({
  state,
  detail = "loading",
  anchor,
  citationText,
  onOpen,
  onRetry,
  onPointerEnter,
  onPointerLeave,
  onDismiss,
  contentRef,
  className,
}: PaperHoverCardProps) {
  const host = useLayerHost()
  const localRef = React.useRef<HTMLDivElement | null>(null)
  const cardRef = contentRef ?? localRef
  const [placement, setPlacement] = React.useState<HoverCardPlacement | null>(null)
  const [position, setPosition] = React.useState<"fixed" | "absolute">("fixed")
  const [copy, setCopy] = React.useState<CopyState>("idle")
  const known = state === "known"

  React.useEffect(() => {
    if (copy !== "done") return
    const timer = window.setTimeout(() => setCopy("idle"), 1600)
    return () => window.clearTimeout(timer)
  }, [copy])

  React.useLayoutEffect(() => {
    const node = cardRef.current
    if (node === null || host === null) return
    const measure = () => {
      const frame = layerFrame(host)
      const live = anchor.element
      const rect = live !== undefined && live.isConnected ? live.getBoundingClientRect() : null
      const source = rect === null
        ? anchor
        : { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom, width: rect.width }
      const localAnchor: HoverAnchor = {
        left: source.left - frame.originLeft,
        top: source.top - frame.originTop,
        right: source.right - frame.originLeft,
        bottom: source.bottom - frame.originTop,
        width: source.width,
      }
      const viewport = { width: frame.width, height: frame.height }
      const fitted = placePaperHoverCard(localAnchor, { width: node.offsetWidth, height: 0 }, viewport)
      node.style.width = `${fitted.width}px`
      setPosition(frame.position)
      setPlacement(placePaperHoverCard(
        localAnchor,
        { width: node.offsetWidth, height: node.offsetHeight },
        viewport,
      ))
    }
    measure()
    window.addEventListener("resize", measure)
    window.addEventListener("scroll", measure, true)
    return () => {
      window.removeEventListener("resize", measure)
      window.removeEventListener("scroll", measure, true)
    }
  }, [anchor, host, detail, state, citationText])

  React.useEffect(() => {
    if (!onDismiss) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onDismiss()
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [onDismiss])

  const copyCitation = async () => {
    if (citationText === undefined || citationText === "" || copy === "busy") return
    setCopy("busy")
    try {
      await writeClipboard(citationText)
      setCopy("done")
    } catch {
      setCopy("failed")
    }
  }

  if (host === null) return null

  const cardState = !known
    ? "missing"
    : detail === "loading"
      ? "loading"
      : detail === null
        ? "failed"
        : "ready"

  const body = (() => {
    if (!known) {
      const message = unavailableMessage(state)
      return (
        <>
          <p className="text-xs font-semibold break-words">无法显示论文卡片</p>
          <p className="text-xs leading-relaxed text-muted-foreground">{message}</p>
        </>
      )
    }
    if (detail === "loading") {
      return (
        <p className="text-xs text-muted-foreground" role="status">
          正在读取题录…
        </p>
      )
    }
    if (detail === null) {
      return (
        <>
          <p className="text-xs font-semibold">题录暂时读取不到</p>
          <p className="text-xs leading-relaxed text-muted-foreground">论文可能还在，只是这次没取到题录。</p>
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            {onOpen ? (
              <Button type="button" size="xs" onClick={onOpen}>
                打开详情
              </Button>
            ) : null}
            {onRetry ? (
              <Button type="button" size="xs" variant="outline" onClick={onRetry}>
                重新读取
              </Button>
            ) : null}
          </div>
        </>
      )
    }
    return (
      <>
        <div className="flex items-start gap-2">
          <p className="min-w-0 flex-1 text-xs font-semibold break-words">{detail.title}</p>
          <span className="shrink-0 rounded-full bg-primary/15 px-1.5 py-0.5 text-xs text-primary">在库</span>
        </div>
        {detail.authors !== "" ? <p className="text-xs leading-relaxed text-muted-foreground">{detail.authors}</p> : null}
        {detail.meta !== "" ? <p className="text-xs leading-relaxed text-muted-foreground">{detail.meta}</p> : null}
        {detail.abstract !== "" ? (
          <p className="mt-2 line-clamp-3 border-t border-border pt-2 text-xs leading-relaxed text-foreground">
            {detail.abstract}
          </p>
        ) : null}
        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          {onOpen ? (
            <Button type="button" size="xs" onClick={onOpen}>
              打开详情
            </Button>
          ) : null}
          {citationText !== undefined && citationText !== "" ? (
            <Button type="button" size="xs" variant="outline" disabled={copy === "busy"} onClick={() => { void copyCitation() }}>
              {copyLabel(copy)}
            </Button>
          ) : null}
          {copy === "failed" ? (
            <span className="text-xs text-warning" role="status">
              复制失败
            </span>
          ) : null}
        </div>
      </>
    )
  })()

  return createPortal(
    <div
      ref={cardRef}
      data-slot="paper-hover-card"
      data-placement={placement?.placement ?? "above"}
      data-card-state={cardState}
      role="dialog"
      aria-label="论文卡片"
      aria-hidden={placement === null}
      className={cn(
        "pointer-events-auto z-50 box-border w-full max-w-sm rounded-xl border border-border bg-popover p-3.5 text-popover-foreground shadow-lg",
        className,
      )}
      style={{
        position,
        left: placement?.left ?? 0,
        top: placement?.top ?? 0,
        width: placement?.width ?? Math.min(HOVER_CARD_WIDTH, 352),
        opacity: placement === null ? 0 : 1,
      }}
      onMouseEnter={onPointerEnter}
      onMouseLeave={onPointerLeave}
      onFocus={onPointerEnter}
      onBlur={(event) => {
        const next = event.relatedTarget
        if (next instanceof Node && event.currentTarget.contains(next)) return
        if (next instanceof Node && anchor.element === next) return
        onPointerLeave?.()
      }}
      onKeyDown={(event) => {
        if (event.key !== "Tab" || !event.shiftKey) return
        const first = event.currentTarget.querySelector("button:not([disabled])")
        if (event.target !== first || !(anchor.element instanceof HTMLElement)) return
        event.preventDefault()
        anchor.element.focus()
      }}
    >
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute size-2.5 rotate-45 border border-border bg-popover",
          placement?.placement === "below" ? "-top-1.5 border-r-0 border-b-0" : "-bottom-1.5 border-t-0 border-l-0",
        )}
        style={{ left: placement?.arrowLeft ?? 16 }}
      />
      {body}
    </div>,
    host,
  )
}

export { PaperHoverCard }
