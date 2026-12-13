"use client"

import * as React from "react"
import { ArrowUpRightIcon, QuoteIcon } from "lucide-react"

import { cn } from "@/registry/lib/utils"
import { Badge } from "@/registry/ui/badge"
import { Button } from "@/registry/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/ui/popover"

/** 论文篇目看题录，正文引用看摘录。两张卡共用同一块悬浮面板。 */
export type ReferenceHoverKind = "paper" | "quote"

export interface ReferenceHoverModel {
  kind: ReferenceHoverKind
  title: string
  authors?: string
  year?: string
  venue?: string
  /** 论文篇目用摘要，正文引用用原文摘录。 */
  body?: string
  badge?: string
  location?: string
  /** 题录下面的第二行，例如解析引擎。不和作者挤在同一行里。 */
  note?: string
}

export function ReferenceHoverPanel({
  model,
  onOpen,
  onCopy,
  copied = false,
  openLabel = "打开",
}: {
  model: ReferenceHoverModel
  onOpen?: () => void
  onCopy?: () => void
  copied?: boolean
  openLabel?: string
}) {
  const meta = [model.venue, model.year].filter(Boolean).join(" · ")
  return (
    <div data-slot="reference-hover-card" data-kind={model.kind} className="flex w-80 flex-col">
      <div className="flex flex-col gap-3 p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            {model.badge ? (
              <Badge variant="outline" className="shrink-0">
                {model.badge}
              </Badge>
            ) : null}
            {meta ? <span className="truncate text-xs text-muted-foreground">{meta}</span> : null}
          </div>
          {model.location ? (
            <span className="shrink-0 font-mono text-xs tabular-nums text-muted-foreground">{model.location}</span>
          ) : null}
        </div>
        <p className="line-clamp-2 text-sm font-medium leading-snug text-popover-foreground">{model.title}</p>
        {model.body ? (
          model.kind === "quote" ? (
            <blockquote className="flex gap-2 border-s-2 border-primary/40 ps-3 text-sm text-muted-foreground italic">
              <QuoteIcon aria-hidden className="mt-0.5 size-3.5 shrink-0" />
              <p className="line-clamp-4">{model.body}</p>
            </blockquote>
          ) : (
            <p className="line-clamp-4 text-sm leading-relaxed text-muted-foreground">{model.body}</p>
          )
        ) : null}
      </div>
      <div className="flex items-center justify-between gap-2 border-t bg-muted/50 py-2 pe-2 ps-4">
        <span className="min-w-0">
          {model.authors ? (
            <span className="block truncate text-xs text-muted-foreground">{model.authors}</span>
          ) : null}
          {model.note ? (
            <span className="block truncate text-xs text-muted-foreground">{model.note}</span>
          ) : null}
        </span>
        <div className="flex shrink-0 items-center gap-1">
          {onCopy ? (
            <Button type="button" variant="ghost" size="xs" onClick={onCopy}>
              {copied ? "已复制" : "复制引用"}
            </Button>
          ) : null}
          {onOpen ? (
            <Button type="button" variant="ghost" size="xs" data-slot="citation-open-detail" onClick={onOpen}>
              {openLabel}
              <ArrowUpRightIcon aria-hidden />
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  )
}

export function PaperHoverCard({
  model,
  className,
  children,
  onOpen,
}: {
  model: ReferenceHoverModel
  className?: string
  children?: React.ReactNode
  onOpen?: () => void
}) {
  const [open, setOpen] = React.useState(false)
  const [copied, setCopied] = React.useState(false)
  const paper: ReferenceHoverModel = { ...model, kind: "paper" }
  const citation = [model.authors, model.year, model.title].filter(Boolean).join(". ")
  return (
    <Popover open={open}>
      <PopoverTrigger asChild>
        <button
          type="button"
          data-slot="paper-hover-card"
          onMouseEnter={() => setOpen(true)}
          onMouseLeave={() => setOpen(false)}
          className={cn(
            "max-w-full cursor-pointer truncate text-left text-sm font-medium text-foreground underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring/50",
            className
          )}
        >
          {children ?? model.title}
        </button>
      </PopoverTrigger>
      <PopoverContent
        side="top"
        align="end"
        sideOffset={6}
        collisionPadding={16}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onOpenAutoFocus={(event) => event.preventDefault()}
        className="w-auto overflow-hidden p-0"
      >
        <ReferenceHoverPanel
          model={paper}
          copied={copied}
          openLabel="打开论文"
          onCopy={
            citation === ""
              ? undefined
              : () => {
                  const clipboard = typeof navigator === "undefined" ? undefined : navigator.clipboard
                  if (!clipboard) return
                  void clipboard.writeText(citation).then(() => {
                    setCopied(true)
                    window.setTimeout(() => setCopied(false), 1600)
                  })
                }
          }
          onOpen={onOpen}
        />
      </PopoverContent>
    </Popover>
  )
}
