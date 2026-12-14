"use client"

import * as React from "react"
import {
  AlertTriangleIcon,
  BookOpenCheckIcon,
  CheckCircle2Icon,
  HistoryIcon,
  QuoteIcon,
} from "lucide-react"

import { cn } from "@/registry/lib/utils"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/registry/ui/popover"
import {
  ReferenceHoverPanel,
  type ReferenceHoverModel,
} from "@/registry/ui/reference-hover-card"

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
  /** 四态核验状态 */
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

const STATE_META: Record<
  CitationVerificationState,
  {
    label: string
    pillClass: string
    statusClass: string
    Icon: typeof CheckCircle2Icon
  }
> = {
  located: {
    label: "原文已定位",
    pillClass: "border-info/35 bg-info/10 text-foreground hover:bg-info/18",
    statusClass: "bg-info/15 text-info",
    Icon: QuoteIcon,
  },
  verified: {
    label: "结论已核实",
    pillClass:
      "border-success/35 bg-success/10 text-foreground hover:bg-success/18",
    statusClass: "bg-success/15 text-success",
    Icon: CheckCircle2Icon,
  },
  stale: {
    label: "解析版次已更新",
    pillClass: "border-info/35 bg-info/10 text-foreground hover:bg-info/18",
    statusClass: "bg-info/15 text-info",
    Icon: HistoryIcon,
  },
  abstract_only: {
    label: "仅题录摘要",
    pillClass:
      "border-warning/40 bg-warning/12 text-foreground hover:bg-warning/20",
    statusClass: "bg-warning/15 text-warning",
    Icon: BookOpenCheckIcon,
  },
  unverified: {
    label: "待核实原文",
    pillClass:
      "border-destructive/40 bg-destructive/12 text-destructive hover:bg-destructive/20",
    statusClass: "bg-destructive/15 text-destructive",
    Icon: AlertTriangleIcon,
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

function quoteModel(
  citation: CitationAnchorItem,
  badge: string,
  location: string
): ReferenceHoverModel {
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

function CitationBadge({
  citation,
  onOpenDetail,
  disclosure,
  className,
}: CitationBadgeProps) {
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
  const meta = STATE_META[citation.state]
  const lineLabel =
    citation.line !== undefined
      ? citation.lineEnd !== undefined && citation.lineEnd !== citation.line
        ? `L${citation.line}–L${citation.lineEnd}`
        : `L${citation.line}`
      : undefined
  const located =
    citation.shortName !== undefined && lineLabel !== undefined
      ? `${citation.shortName} · ${lineLabel}`
      : undefined
  const badgeText =
    located ??
    (citation.page !== undefined
      ? `${citation.index} · P.${citation.page}`
      : String(citation.index))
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
        className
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

export { CitationBadge }
