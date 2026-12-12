"use client"

import * as React from "react"
import {
  AlertTriangleIcon,
  ArrowUpRightIcon,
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

function CitationBadge({
  citation,
  onOpenDetail,
  disclosure,
  className,
}: CitationBadgeProps) {
  const [open, setOpen] = React.useState(false)
  const meta = STATE_META[citation.state]
  const StatusIcon = meta.Icon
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
      onMouseEnter={disclosure ? undefined : () => setOpen(true)}
      onMouseLeave={disclosure ? undefined : () => setOpen(false)}
      onClick={() => {
        setOpen(false)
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
    <Popover open={open}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>

      <PopoverContent
        side="top"
        align="start"
        sideOffset={6}
        data-slot="citation-popover"
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onOpenAutoFocus={(event) => event.preventDefault()}
        className="pointer-events-auto flex w-80 flex-col gap-2.5 rounded-xl border border-border/80 bg-popover p-3.5 text-popover-foreground shadow-lg"
      >
        <div className="flex items-start justify-between gap-2">
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium",
              meta.statusClass
            )}
          >
            <StatusIcon aria-hidden className="size-3.5 shrink-0" />
            {meta.label}
          </span>
          <span className="font-mono text-xs tabular-nums text-muted-foreground">
            {place}
          </span>
        </div>

        <div className="flex flex-col gap-0.5">
          <p className="line-clamp-2 text-xs font-semibold leading-snug text-popover-foreground">
            {citation.paperTitle}
          </p>
          {citation.authorsYear ? (
            <p className="text-xs text-muted-foreground">{citation.authorsYear}</p>
          ) : null}
        </div>

        {citation.quote ? (
          <blockquote className="flex gap-2 rounded-lg border border-border/60 bg-muted/55 p-2.5 text-xs/relaxed text-foreground">
            <QuoteIcon
              aria-hidden
              className="mt-0.5 size-3.5 shrink-0 text-muted-foreground"
            />
            <p className="line-clamp-4">{citation.quote}</p>
          </blockquote>
        ) : (
          <p className="rounded-lg bg-muted/50 px-2.5 py-2 text-xs text-muted-foreground">
            {citation.state === "abstract_only"
              ? "未获取开放 PDF 全文，当前仅能核对公开摘要，不可作为全文实验细节定论。"
              : "暂无原文片段摘录，请前往右侧详情栏复核。"}
          </p>
        )}

        <div className="flex items-center justify-between gap-2 border-t border-border/60 pt-2">
          <span className="truncate text-xs text-muted-foreground">
            {citation.parseEngine
              ? ENGINE_LABEL[citation.parseEngine]
              : citation.precision === "block"
                ? "块级坐标锚点"
                : citation.precision === "page"
                  ? "页级锚点"
                  : "文本锚点"}
          </span>

          {onOpenDetail ? (
            <button
              type="button"
              data-slot="citation-open-detail"
              onClick={() => {
                setOpen(false)
                onOpenDetail(citation)
              }}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-primary outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring/50"
            >
              <span>对照原文</span>
              <ArrowUpRightIcon aria-hidden className="size-3.5" />
            </button>
          ) : null}
        </div>
      </PopoverContent>
    </Popover>
  )
}

export { CitationBadge }
