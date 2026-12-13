"use client"

import * as React from "react"
import { DownloadIcon, HistoryIcon } from "lucide-react"

import { cn } from "@/registry/lib/utils"
import { Button } from "@/registry/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/ui/popover"

export interface DocumentVersion {
  id: string
  label: string
  note: string
  author?: string
  time?: string
}

export interface DocumentHoverCardProps {
  title: string
  pages?: string
  size?: string
  modified?: string
  versions?: readonly DocumentVersion[]
  onDownload?: () => void
  children: React.ReactNode
}

const PREVIEW_LINES = ["w-full", "w-3/4", "w-5/6", "w-1/2"] as const
const PREVIEW_BARS = ["h-3", "h-5", "h-4", "h-7", "h-6"] as const

/** 附件芯片悬停后展开的文稿预览：页脊、题录和版本。 */
export function DocumentHoverCard({
  title,
  pages,
  size,
  modified,
  versions = [],
  onDownload,
  children,
}: DocumentHoverCardProps) {
  const [open, setOpen] = React.useState(false)
  const meta = [
    pages ? { label: "页数", value: pages } : null,
    size ? { label: "大小", value: size } : null,
    modified ? { label: "修改", value: modified } : null,
  ].filter((item): item is { label: string; value: string } => item !== null)

  return (
    <Popover open={open}>
      <PopoverTrigger asChild>
        <span
          data-slot="document-hover-card"
          className="inline-flex max-w-full"
          onMouseEnter={() => setOpen(true)}
          onMouseLeave={() => setOpen(false)}
        >
          {children}
        </span>
      </PopoverTrigger>
      <PopoverContent
        side="bottom"
        align="end"
        sideOffset={6}
        collisionPadding={{ top: 112, right: 16, bottom: 16, left: 16 }}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onOpenAutoFocus={(event) => event.preventDefault()}
        className="flex max-h-(--radix-popover-content-available-height) w-80 flex-col overflow-hidden p-0"
      >
        <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="flex justify-center bg-muted pt-3" aria-hidden>
          <div className="w-32 space-y-1.5 rounded-t-md bg-background p-2.5 shadow-sm">
            <div className="h-1.5 w-2/3 rounded-full bg-foreground/80" />
            {PREVIEW_LINES.map((width) => (
              <div key={width} className={cn("h-1 rounded-full bg-muted-foreground/20", width)} />
            ))}
            <div className="flex h-5 items-end gap-1 pt-1">
              {PREVIEW_BARS.map((height, index) => (
                <div key={index} className={cn("flex-1 rounded-xs bg-primary/60", height)} />
              ))}
            </div>
          </div>
        </div>
        <p className="truncate px-4 pt-3 text-sm font-medium">{title}</p>
        {meta.length > 0 ? (
          <dl className={cn("mt-3 grid divide-x border-y", meta.length === 3 ? "grid-cols-3" : "grid-cols-2")}>
            {meta.map((item) => (
              <div key={item.label} className="px-3 py-2.5">
                <dt className="text-xs text-muted-foreground">{item.label}</dt>
                <dd className="text-sm font-medium tabular-nums">{item.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
        {versions.length > 0 ? (
          <div className="space-y-2 p-3">
            <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <HistoryIcon aria-hidden className="size-3.5" />
              版本
            </span>
            <ol>
              {versions.map((item, index) => (
                <li key={item.id} className="flex gap-3">
                  <div className="flex flex-col items-center pt-1.5">
                    <span
                      className={cn("size-2 rounded-full", index === 0 ? "bg-primary" : "bg-muted-foreground/40")}
                    />
                    {index < versions.length - 1 ? <span className="w-px flex-1 bg-border" /> : null}
                  </div>
                  <div className="flex flex-1 items-baseline justify-between gap-2 pb-2">
                    <p className="min-w-0 truncate text-sm font-medium">
                      {item.label} <span className="font-normal text-muted-foreground">· {item.note}</span>
                      {item.author ? (
                        <span className="font-normal text-xs text-muted-foreground"> · {item.author}</span>
                      ) : null}
                    </p>
                    {item.time ? (
                      <span className="shrink-0 text-xs text-muted-foreground">{item.time}</span>
                    ) : null}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        ) : null}
        </div>
        {onDownload ? (
          <div className="border-t bg-popover p-3">
            <Button type="button" size="sm" className="w-full" onClick={onDownload}>
              <DownloadIcon />
              下载
            </Button>
          </div>
        ) : null}
      </PopoverContent>
    </Popover>
  )
}
