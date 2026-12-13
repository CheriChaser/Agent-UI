"use client"

import * as React from "react"

import {
  formatReference,
  referenceStatusLabel,
  type CitationDetail,
  type CitationKind,
  type ReferenceState,
} from "@/registry/lib/citation-marks"
import { cn } from "@/registry/lib/utils"
import { Button } from "@/registry/ui/button"

export type ReferenceImportState =
  | { status: "importing" }
  | { status: "imported" }
  | { status: "failed"; error: string }

export interface ReferenceListItem {
  key: string
  index: number
  kind: CitationKind
  value: string
  year?: string
  state: ReferenceState
  detail?: CitationDetail | null
  importState?: ReferenceImportState
}

export interface ReferenceListProps {
  items: readonly ReferenceListItem[]
  onJump?: (key: string) => void
  onOpen?: (item: ReferenceListItem) => void
  onImport?: (item: ReferenceListItem) => void
  className?: string
}

function entryText(item: ReferenceListItem): string {
  if (item.state === "ready") return formatReference(item, item.detail)
  if (item.state === "doi") return `DOI: ${item.value}`
  return item.value
}

function ImportAction({
  item,
  onOpen,
  onImport,
}: {
  item: ReferenceListItem
  onOpen?: (item: ReferenceListItem) => void
  onImport?: (item: ReferenceListItem) => void
}) {
  if (!onImport) return null
  const importing = item.importState
  if (importing?.status === "importing") {
    return (
      <Button type="button" variant="outline" size="xs" disabled>
        导入中…
      </Button>
    )
  }
  if (importing?.status === "imported") {
    if (onOpen) {
      return (
        <Button type="button" variant="link" size="xs" className="h-auto px-0" onClick={() => onOpen(item)}>
          打开
        </Button>
      )
    }
    return <span className="text-xs text-muted-foreground">已导入</span>
  }
  const failed = importing?.status === "failed"
  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="xs"
        data-import-state={importing?.status ?? "idle"}
        className={cn(failed && "border-warning/55 text-warning")}
        title={failed ? importing.error : "导入到文献库"}
        aria-label={failed ? `导入失败：${importing.error}。重试` : `导入 DOI ${item.value} 到文献库`}
        onClick={() => onImport(item)}
      >
        {failed ? "重试" : "导入"}
      </Button>
      {failed ? (
        <span className="text-xs text-warning" role="status" data-import-error="1">
          {importing.error}
        </span>
      ) : null}
    </>
  )
}

function ReferenceList({ items, onJump, onOpen, onImport, className }: ReferenceListProps) {
  if (items.length === 0) return null
  const rows = [...items].sort((a, b) => a.index - b.index)
  return (
    <section data-slot="reference-list" aria-label="参考文献" className={cn("flex flex-col gap-1.5", className)}>
      <h4 className="text-xs font-semibold text-muted-foreground">参考文献</h4>
      <ol className="m-0 flex list-none flex-col gap-1 p-0">
        {rows.map((item) => {
          const label = referenceStatusLabel(item.state)
          return (
            <li
              key={item.key}
              data-slot="reference-list-item"
              data-ref-kind={item.kind}
              data-ref-state={item.state}
              className="flex flex-wrap items-baseline gap-x-1.5 gap-y-1 text-xs leading-relaxed"
            >
              <button
                type="button"
                className="shrink-0 cursor-pointer bg-transparent p-0 text-xs font-medium text-primary tabular-nums underline-offset-2 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                title="回到正文引用"
                aria-label={`回到正文引用 ${item.index}`}
                onClick={() => onJump?.(item.key)}
              >
                [{item.index}]
              </button>
              <span className="min-w-0 break-words">{entryText(item)}</span>
              {label !== "" ? <span className="text-muted-foreground">{label}</span> : null}
              <span className="ms-auto inline-flex flex-wrap items-baseline justify-end gap-1.5">
                {item.kind === "doi" ? (
                  <ImportAction item={item} onOpen={onOpen} onImport={onImport} />
                ) : item.state === "ready" && onOpen ? (
                  <Button type="button" variant="link" size="xs" className="h-auto px-0" onClick={() => onOpen(item)}>
                    打开
                  </Button>
                ) : null}
              </span>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

export { ReferenceList }
