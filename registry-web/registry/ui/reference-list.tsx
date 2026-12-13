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

/** 题录正文和 DOI 分开，避免窄栏把「DOI:」留在上一行行尾。 */
function referenceCopy(item: ReferenceListItem): { body: string; doi: string } {
  if (item.state === "doi") return { body: "", doi: item.value }
  if (item.state !== "ready") return { body: item.value, doi: "" }
  const formatted = formatReference(item, item.detail)
  const marker = ". DOI: "
  const at = formatted.lastIndexOf(marker)
  if (at === -1) return { body: formatted, doi: "" }
  return { body: formatted.slice(0, at + 1), doi: formatted.slice(at + marker.length).trim() }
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
  const importing = item.importState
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
  if (!onImport) return null
  if (importing?.status === "importing") {
    return (
      <Button type="button" variant="outline" size="xs" disabled>
        导入中…
      </Button>
    )
  }
  const failed = importing?.status === "failed"
  return (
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
  )
}

function ReferenceList({ items, onJump, onOpen, onImport, className }: ReferenceListProps) {
  if (items.length === 0) return null
  const rows = [...items].sort((a, b) => a.index - b.index)
  return (
    <section data-slot="reference-list" aria-label="参考文献" className={cn("flex flex-col gap-1.5", className)}>
      <h4 className="text-xs font-semibold text-muted-foreground">参考文献</h4>
      <ol className="m-0 flex list-none flex-col gap-3 p-0">
        {rows.map((item) => {
          const label = referenceStatusLabel(item.state)
          const copy = referenceCopy(item)
          const failed = item.importState?.status === "failed" ? item.importState : null
          const showAction = item.kind === "doi"
            ? item.importState?.status === "imported" || onImport !== undefined
            : item.state === "ready" && onOpen !== undefined
          const action = !showAction ? null : item.kind === "doi" ? (
            <ImportAction item={item} onOpen={onOpen} onImport={onImport} />
          ) : (
            <Button type="button" variant="link" size="xs" className="h-auto px-0" onClick={() => onOpen?.(item)}>
              打开
            </Button>
          )
          return (
            <li
              key={item.key}
              data-slot="reference-list-item"
              data-ref-kind={item.kind}
              data-ref-state={item.state}
              className={cn(
                "grid items-baseline gap-x-2 text-xs leading-relaxed",
                action ? "grid-cols-[auto_minmax(0,1fr)_auto]" : "grid-cols-[auto_minmax(0,1fr)]",
              )}
            >
              <button
                type="button"
                className="shrink-0 cursor-pointer whitespace-nowrap bg-transparent p-0 text-xs leading-relaxed font-medium text-primary tabular-nums underline-offset-2 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                title="回到正文引用"
                aria-label={`回到正文引用 ${item.index}`}
                onClick={() => onJump?.(item.key)}
              >
                [{item.index}]
              </button>
              <div className="min-w-0">
                {copy.body !== "" ? (
                  <p className="text-pretty break-words">
                    {copy.body}
                    {label !== "" ? <span className="text-muted-foreground"> · {label}</span> : null}
                  </p>
                ) : null}
                {copy.doi !== "" ? (
                  <p className="break-words">
                    DOI:&nbsp;
                    <span className="break-all">{copy.doi}</span>
                  </p>
                ) : null}
                {failed ? (
                  <p className="text-warning" role="status" data-import-error="1">
                    {failed.error}
                  </p>
                ) : null}
              </div>
              {action}
            </li>
          )
        })}
      </ol>
    </section>
  )
}

export { ReferenceList }
