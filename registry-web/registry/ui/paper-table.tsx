"use client"

import * as React from "react"

import {
  citedByText,
  firstAuthor,
  fullTextHint,
  fullTextWord,
  nextPaperTableSort,
  paperMetaLine,
  sortPaperTable,
  type PaperFullText,
  type PaperTableItem,
  type PaperTableSort,
  type PaperTableSortId,
} from "@/registry/lib/paper-list"
import { cn } from "@/registry/lib/utils"
import { Button } from "@/registry/ui/button"

export type { PaperFullText, PaperTableItem, PaperTableSort, PaperTableSortId }

export interface PaperTableProps {
  items: readonly PaperTableItem[]
  total?: number
  filtered?: boolean
  selectedId?: string | null
  highlight?: string
  fetchingId?: string | null
  onSelect?: (item: PaperTableItem) => void
  onOpenPdf?: (item: PaperTableItem) => void
  onOpenArtifact?: (item: PaperTableItem, kind: "pdf" | "md" | "wiki") => void
  onFetchFullText?: (item: PaperTableItem) => void
  onClearFilters?: () => void
  className?: string
}

const COLUMNS: { id: PaperTableSortId; header: string; className: string; align?: "end" }[] = [
  { id: "title", header: "题名", className: "min-w-0" },
  { id: "creator", header: "第一作者", className: "hidden w-[18%] @md/papers:table-cell" },
  { id: "journal", header: "刊名", className: "hidden w-[22%] @3xl/papers:table-cell" },
  { id: "year", header: "年份", className: "hidden w-16 @3xl/papers:table-cell" },
  { id: "cited", header: "被引", className: "hidden w-16 @4xl/papers:table-cell", align: "end" },
  { id: "fullText", header: "全文", className: "w-[7.5rem]" },
]

function Highlight({ text, query }: { text: string; query: string }) {
  const needle = query.trim()
  if (needle === "") return text
  const lower = text.toLowerCase()
  const target = needle.toLowerCase()
  const nodes: React.ReactNode[] = []
  let cursor = 0
  let at = lower.indexOf(target, cursor)
  let key = 0
  while (at !== -1) {
    if (at > cursor) nodes.push(text.slice(cursor, at))
    const end = at + needle.length
    nodes.push(
      <mark key={key} className="rounded-sm bg-primary/15 text-foreground">
        {text.slice(at, end)}
      </mark>
    )
    key += 1
    cursor = end
    at = lower.indexOf(target, cursor)
  }
  if (cursor < text.length) nodes.push(text.slice(cursor))
  return nodes
}

function toneOf(stage: PaperFullText): "ok" | "missing" | "convert" {
  switch (stage) {
    case "none":
      return "missing"
    case "pdf":
      return "convert"
    case "readable":
    case "md":
    case "wiki":
      return "ok"
    default: {
      const unreachable: never = stage
      return unreachable
    }
  }
}

function FormatMark({
  label,
  state,
  onOpen,
}: {
  label: "PDF" | "MD" | "Wiki"
  state: "on" | "convert"
  onOpen?: (() => void) | undefined
}) {
  const className = cn(
    "inline-flex h-5 min-w-7 items-center justify-center rounded-md px-1 text-xs font-medium",
    state === "convert" ? "bg-warning/15 text-warning" : label === "MD" || label === "Wiki"
      ? "bg-success/15 text-success"
      : "bg-foreground/8 text-muted-foreground",
  )
  if (onOpen === undefined) {
    return <span className={className} data-kind={label.toLowerCase()} data-state={state}>{label}</span>
  }
  return (
    <button
      type="button"
      className={cn(className, "cursor-pointer outline-none hover:bg-foreground/12 focus-visible:ring-2 focus-visible:ring-ring")}
      data-kind={label.toLowerCase()}
      data-state={state}
      title={`打开${label === "Wiki" ? " Wiki 页" : `全文 ${label}`}`}
      onClick={(event) => {
        event.stopPropagation()
        onOpen()
      }}
      onDoubleClick={(event) => event.stopPropagation()}
    >
      {label}
    </button>
  )
}

function FullTextCell({
  item,
  fetching,
  onOpenArtifact,
  onFetchFullText,
}: {
  item: PaperTableItem
  fetching: boolean
  onOpenArtifact?: PaperTableProps["onOpenArtifact"]
  onFetchFullText?: PaperTableProps["onFetchFullText"]
}) {
  const tone = toneOf(item.fullText)
  const canFetch = item.fullText === "none" && onFetchFullText !== undefined
  return (
    <span
      className="relative inline-flex items-center gap-1"
      data-slot="paper-table-fulltext"
      data-stage={item.fullText}
      data-tone={tone}
      title={fullTextHint(item.fullText)}
    >
      <span className="sr-only">{fullTextWord(item.fullText)}。{fullTextHint(item.fullText)}</span>
      <span
        aria-hidden
        className={cn(
          "size-1.5 shrink-0 rounded-full",
          tone === "ok" && "bg-success",
          tone === "convert" && "bg-warning",
          tone === "missing" && "bg-muted-foreground/55",
        )}
      />
      {item.hasPdf ? (
        <FormatMark
          label="PDF"
          state={item.fullText === "pdf" ? "convert" : "on"}
          onOpen={onOpenArtifact === undefined ? undefined : () => onOpenArtifact(item, "pdf")}
        />
      ) : null}
      {item.hasMd ? (
        <FormatMark
          label="MD"
          state="on"
          onOpen={onOpenArtifact === undefined ? undefined : () => onOpenArtifact(item, "md")}
        />
      ) : null}
      {item.hasWiki ? (
        <FormatMark
          label="Wiki"
          state="on"
          onOpen={onOpenArtifact === undefined ? undefined : () => onOpenArtifact(item, "wiki")}
        />
      ) : null}
      {item.fullText === "none" ? (
        <span className="relative inline-flex min-h-6 items-center">
          <span
            className={cn(
              "text-xs text-muted-foreground",
              canFetch &&
                "hidden [@media(hover:hover)_and_(pointer:fine)]:inline [@media(hover:hover)_and_(pointer:fine)]:group-hover/paper:opacity-0 [@media(hover:hover)_and_(pointer:fine)]:group-focus-within/paper:opacity-0",
            )}
          >
            待补
          </span>
          {canFetch ? (
            <span className="inline-flex [@media(hover:hover)_and_(pointer:fine)]:absolute [@media(hover:hover)_and_(pointer:fine)]:top-1/2 [@media(hover:hover)_and_(pointer:fine)]:left-0 [@media(hover:hover)_and_(pointer:fine)]:hidden [@media(hover:hover)_and_(pointer:fine)]:-translate-y-1/2 [@media(hover:hover)_and_(pointer:fine)]:group-hover/paper:inline-flex [@media(hover:hover)_and_(pointer:fine)]:group-focus-within/paper:inline-flex">
              <Button
                type="button"
                variant="outline"
                size="xs"
                disabled={fetching}
                onClick={(event) => {
                  event.stopPropagation()
                  onFetchFullText(item)
                }}
                onDoubleClick={(event) => event.stopPropagation()}
              >
                {fetching ? "获取中…" : "获取全文"}
              </Button>
            </span>
          ) : null}
        </span>
      ) : null}
    </span>
  )
}

function PaperTable({
  items,
  total,
  filtered = false,
  selectedId = null,
  highlight = "",
  fetchingId = null,
  onSelect,
  onOpenPdf,
  onOpenArtifact,
  onFetchFullText,
  onClearFilters,
  className,
}: PaperTableProps) {
  const [sort, setSort] = React.useState<PaperTableSort | null>(null)
  const selectTimer = React.useRef<number | null>(null)
  React.useEffect(() => () => {
    if (selectTimer.current !== null) window.clearTimeout(selectTimer.current)
  }, [])
  const rows = React.useMemo(() => sortPaperTable(items, sort), [items, sort])
  const shownTotal = total ?? items.length
  const showCited = items.some((item) => item.citedBy !== undefined)
  const queueSelect = (item: PaperTableItem) => {
    if (onSelect === undefined) return
    if (onOpenPdf === undefined) {
      onSelect(item)
      return
    }
    if (selectTimer.current !== null) window.clearTimeout(selectTimer.current)
    selectTimer.current = window.setTimeout(() => {
      selectTimer.current = null
      onSelect(item)
    }, 500)
  }
  const openPdfNow = (item: PaperTableItem) => {
    if (selectTimer.current !== null) {
      window.clearTimeout(selectTimer.current)
      selectTimer.current = null
    }
    onOpenPdf?.(item)
  }
  const footer = (
    <div className="flex items-center gap-2 px-1 pt-2 text-xs text-muted-foreground">
      <span className="tabular-nums">
        {filtered ? `显示 ${rows.length} / ${shownTotal} 篇` : `共 ${shownTotal} 篇`}
      </span>
      {filtered && onClearFilters ? (
        <Button type="button" variant="link" size="xs" className="h-auto px-0" onClick={onClearFilters}>
          清除筛选
        </Button>
      ) : null}
    </div>
  )
  if (items.length === 0) {
    if (!filtered || onClearFilters === undefined) return null
    return (
      <div data-slot="paper-table" className={cn("@container/papers flex min-w-0 flex-col", className)}>
        {footer}
      </div>
    )
  }

  return (
    <div data-slot="paper-table" className={cn("@container/papers flex min-w-0 flex-col", className)}>
      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full table-fixed border-collapse text-left text-sm">
          <caption className="sr-only">论文列表</caption>
          <thead className="bg-muted/50 text-xs text-muted-foreground">
            <tr>
              <th scope="col" className="w-11 px-1 py-2 text-center font-medium whitespace-nowrap">序号</th>
              {COLUMNS.map((column) => {
                if (column.id === "cited" && !showCited) return null
                const active = sort?.id === column.id
                return (
                  <th
                    key={column.id}
                    scope="col"
                    aria-sort={active ? (sort.dir === "asc" ? "ascending" : "descending") : "none"}
                    className={cn("px-2 py-2 font-medium", column.align === "end" && "text-right", column.className)}
                  >
                    <button
                      type="button"
                      className={cn(
                        "inline-flex cursor-pointer items-center gap-1 bg-transparent p-0 text-xs font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
                        column.align === "end" && "ml-auto",
                      )}
                      onClick={() => setSort((current) => nextPaperTableSort(current, column.id))}
                    >
                      {column.header}
                      {active ? <span aria-hidden>{sort.dir === "asc" ? "↑" : "↓"}</span> : null}
                    </button>
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {rows.map((item, index) => {
              const meta = paperMetaLine(item)
              return (
                <tr
                  key={item.id}
                  data-slot="paper-table-row"
                  data-state={selectedId === item.id ? "selected" : "idle"}
                  aria-selected={selectedId === item.id}
                  className={cn(
                    "group/paper border-t align-top outline-none focus-visible:bg-accent/40",
                    selectedId === item.id ? "bg-accent/50" : "hover:bg-muted/40",
                    onSelect !== undefined && "cursor-pointer",
                  )}
                  tabIndex={onSelect === undefined ? undefined : 0}
                  onClick={() => queueSelect(item)}
                  onDoubleClick={() => openPdfNow(item)}
                  onKeyDown={(event) => {
                    if (onSelect === undefined) return
                    if (event.key !== "Enter" && event.key !== " ") return
                    event.preventDefault()
                    onSelect(item)
                  }}
                >
                  <td className="w-11 px-1 py-2 text-center text-xs text-muted-foreground tabular-nums">
                    {String(index + 1).padStart(2, "0")}
                  </td>
                  <td className="min-w-0 px-2 py-2">
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <span className="line-clamp-2 font-medium break-words">
                        <Highlight text={item.title || "（无题名）"} query={highlight} />
                      </span>
                      {meta !== "" ? (
                        <span className="flex min-w-0 items-center gap-1">
                          <span className="min-w-0 truncate text-xs text-muted-foreground">{meta}</span>
                          {item.jcr ? (
                            <span className="shrink-0 rounded-full border px-1.5 text-xs text-muted-foreground @3xl/papers:hidden">
                              JCR {item.jcr}
                            </span>
                          ) : null}
                        </span>
                      ) : null}
                      {item.summary ? (
                        <span className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">{item.summary}</span>
                      ) : null}
                    </div>
                  </td>
                  <td className={cn("px-2 py-2 text-muted-foreground", COLUMNS[1]?.className)}>
                    <span className="truncate" title={item.authors}>{firstAuthor(item.authors)}</span>
                  </td>
                  <td className={cn("px-2 py-2", COLUMNS[2]?.className)}>
                    <span className="flex min-w-0 items-center gap-1">
                      <span className="min-w-0 truncate text-muted-foreground" title={item.journal}>{item.journal}</span>
                      {item.jcr ? <span className="shrink-0 rounded-full border px-1.5 text-xs text-muted-foreground">JCR {item.jcr}</span> : null}
                      {item.cas ? <span className="shrink-0 rounded-full border px-1.5 text-xs text-muted-foreground">CAS {item.cas}</span> : null}
                    </span>
                  </td>
                  <td className={cn("px-2 py-2 text-muted-foreground tabular-nums", COLUMNS[3]?.className)}>
                    {item.year}
                  </td>
                  {showCited ? (
                    <td
                      className={cn("px-2 py-2 text-right text-muted-foreground tabular-nums", COLUMNS[4]?.className)}
                      title={item.citedBy == null ? "库里还没有被引次数" : `被引 ${item.citedBy} 次`}
                    >
                      {citedByText(item.citedBy)}
                    </td>
                  ) : null}
                  <td className="w-[7.5rem] px-2 py-2">
                    <FullTextCell
                      item={item}
                      fetching={fetchingId === item.id}
                      onOpenArtifact={onOpenArtifact}
                      onFetchFullText={onFetchFullText}
                    />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {footer}
    </div>
  )
}

export { PaperTable }
