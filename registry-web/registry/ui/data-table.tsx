"use client"

import * as React from "react"

import { cn } from "@/registry/lib/utils"
import { Button } from "@/registry/ui/button"
import { Checkbox } from "@/registry/ui/checkbox"
import { Input } from "@/registry/ui/input"

/**
 * 版式对齐参考表 01–16。
 * 头像、徽标和行内操作由列的 cell / rowActions 传入，表本身不写业务文案。
 */
export const dataTableVariants = [
  "plain",
  "bordered",
  "rounded",
  "ruled",
  "borderless",
  "striped",
  "striped-columns",
  "marked",
  "scroll",
  "sticky-header",
  "sticky-column",
  "record",
  "people",
  "paged",
  "selectable",
  "actions",
] as const

export type DataTableVariant = (typeof dataTableVariants)[number]

type Chrome =
  | "plain"
  | "bordered"
  | "rounded"
  | "ruled"
  | "borderless"
  | "striped"
  | "striped-columns"
  | "marked"
  | "scroll"
  | "sticky-header"
  | "sticky-column"
  | "record"
  | "paged"

export interface DataTableColumn<Row> {
  key: string
  header: string
  align?: "left" | "right"
  /** 筛选和排序读这段文字。单元格返回节点时需要带上。 */
  value?: (row: Row) => string | number
  cell: (row: Row) => React.ReactNode
}

export interface DataTableProps<Row extends { id: string }> {
  columns: DataTableColumn<Row>[]
  rows: Row[]
  caption?: string
  className?: string
  variant?: DataTableVariant
  /** 给这一行加主色描边。任何版式都能用。 */
  markedRowId?: string
  /** 默认打开多选。竖表不显示选择列。 */
  selectable?: boolean
  defaultSelected?: readonly string[]
  /** 仅 variant="paged" 时生效。 */
  pageSize?: number
  rowActions?: (row: Row) => React.ReactNode
}

type SortState = { key: string; direction: "asc" | "desc" }
type Stick = "edge" | "after-check"

function readValue<Row>(column: DataTableColumn<Row>, row: Row): string | number {
  if (column.value) return column.value(row)
  const rendered = column.cell(row)
  if (typeof rendered === "string" || typeof rendered === "number") return rendered
  return ""
}

function compareValues(left: string | number, right: string | number): number {
  if (typeof left === "number" && typeof right === "number") return left - right
  return String(left).localeCompare(String(right), "zh")
}

function chromeOf(variant: DataTableVariant): Chrome {
  switch (variant) {
    case "people":
    case "selectable":
    case "actions":
      return "rounded"
    case "plain":
    case "bordered":
    case "rounded":
    case "ruled":
    case "borderless":
    case "striped":
    case "striped-columns":
    case "marked":
    case "scroll":
    case "sticky-header":
    case "sticky-column":
    case "record":
    case "paged":
      return variant
    default: {
      const unreachable: never = variant
      return unreachable
    }
  }
}

function frameClass(chrome: Chrome): string {
  switch (chrome) {
    case "plain":
    case "bordered":
    case "borderless":
      return "overflow-x-auto"
    case "rounded":
    case "ruled":
    case "striped":
    case "striped-columns":
    case "marked":
    case "paged":
    case "record":
      return "overflow-x-auto rounded-md border"
    case "scroll":
    case "sticky-header":
      return "max-h-72 overflow-auto rounded-md border"
    case "sticky-column":
      return "overflow-x-auto rounded-md border"
    default: {
      const unreachable: never = chrome
      return unreachable
    }
  }
}

function tableClass(chrome: Chrome): string {
  switch (chrome) {
    case "bordered":
      return "w-full border-collapse border text-sm"
    case "sticky-header":
      return "w-full border-separate border-spacing-0 text-sm"
    case "sticky-column":
      return "w-full min-w-[48rem] table-fixed border-separate border-spacing-0 text-sm"
    case "plain":
    case "rounded":
    case "ruled":
    case "borderless":
    case "striped":
    case "striped-columns":
    case "marked":
    case "scroll":
    case "record":
    case "paged":
      return "w-full border-collapse text-sm"
    default: {
      const unreachable: never = chrome
      return unreachable
    }
  }
}

function headerRowClass(chrome: Chrome): string {
  switch (chrome) {
    case "borderless":
      return "border-none bg-muted/50"
    case "ruled":
      return "border-b *:border-border [&>:not(:last-child)]:border-r"
    case "sticky-header":
    case "sticky-column":
      return ""
    case "plain":
    case "bordered":
    case "rounded":
    case "striped":
    case "striped-columns":
    case "marked":
    case "scroll":
    case "record":
    case "paged":
      return "border-b bg-muted/40"
    default: {
      const unreachable: never = chrome
      return unreachable
    }
  }
}

function bodyRowClass(chrome: Chrome): string {
  const tone = cn(
    "group transition-colors hover:bg-muted/50",
    "data-[state=selected]:bg-muted/50 data-[state=selected]:hover:bg-muted",
    "data-[marked=true]:bg-primary/10 data-[marked=true]:hover:bg-primary/15",
    "data-[state=selected]:data-[marked=true]:bg-muted/50",
    "odd:data-[state=selected]:bg-muted/50 odd:data-[state=selected]:hover:bg-muted",
    "odd:data-[marked=true]:bg-primary/10 odd:data-[marked=true]:hover:bg-primary/15",
    "odd:data-[state=selected]:data-[marked=true]:bg-muted/50"
  )
  switch (chrome) {
    case "borderless":
      return cn("border-none", tone)
    case "striped":
      return cn("border-b odd:bg-muted/50 odd:hover:bg-muted", tone)
    case "ruled":
      return cn("border-b *:border-border [&>:not(:last-child)]:border-r", tone)
    case "sticky-header":
    case "sticky-column":
      return tone
    case "plain":
    case "bordered":
    case "rounded":
    case "striped-columns":
    case "marked":
    case "scroll":
    case "record":
    case "paged":
      return cn("border-b", tone)
    default: {
      const unreachable: never = chrome
      return unreachable
    }
  }
}

function headCellClass(
  chrome: Chrome,
  options: { align?: "left" | "right"; stripe?: boolean; stick?: Stick } = {}
): string {
  const separate = chrome === "sticky-header" || chrome === "sticky-column"
  return cn(
    "px-2 py-2 text-left align-middle text-xs font-medium whitespace-nowrap text-muted-foreground",
    options.align === "right" && "text-right",
    options.stripe && "bg-muted/50",
    chrome === "sticky-column" && !options.stick && "bg-muted/40",
    separate && "border-b",
    options.stick === "edge" && "sticky left-0 z-10 border-r bg-background",
    options.stick === "after-check" && "sticky left-10 z-10 border-r bg-background",
    chrome === "sticky-header" && "sticky top-0 z-20 bg-background"
  )
}

const stickyVeil =
  "isolate bg-background before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:content-['']"

function stickySurface(selected: boolean, marked: boolean, stripe: boolean): string {
  if (selected) return cn(stickyVeil, "before:bg-muted/50 group-hover:before:bg-muted")
  if (marked) return cn(stickyVeil, "before:bg-primary/10 group-hover:before:bg-primary/15")
  if (stripe) return cn(stickyVeil, "before:bg-muted/50 group-hover:before:bg-muted")
  return cn(stickyVeil, "group-hover:before:bg-muted/50")
}

function columnStripeClass(selected: boolean, marked: boolean): string {
  if (selected) return "bg-muted/50 group-hover:bg-muted"
  if (marked) return "bg-primary/10 group-hover:bg-primary/15"
  return "bg-muted/50 group-hover:bg-muted"
}

function bodyCellClass(
  chrome: Chrome,
  options: {
    align?: "left" | "right"
    stripe?: boolean
    stick?: Stick
    selected?: boolean
    marked?: boolean
    markEdge?: boolean
  } = {}
): string {
  const separate = chrome === "sticky-header" || chrome === "sticky-column"
  const frozen = options.stick !== undefined
  return cn(
    "px-2 py-2 align-middle",
    options.align === "right" && "text-right tabular-nums",
    options.stripe &&
      !frozen &&
      columnStripeClass(options.selected === true, options.marked === true),
    separate && "border-b",
    options.markEdge && "border-l-2 border-l-primary",
    options.stick === "edge" && "sticky left-0 z-10 border-r",
    options.stick === "after-check" && "sticky left-10 z-10 border-r",
    frozen &&
      stickySurface(
        options.selected === true,
        options.marked === true,
        options.stripe === true
      )
  )
}

function footerCellClass(chrome: Chrome): string {
  return cn(
    "px-2 py-2 text-xs text-muted-foreground tabular-nums",
    chrome === "borderless" ? "border-none" : "border-t bg-muted/50"
  )
}

function isStripedColumn(chrome: Chrome, visualIndex: number): boolean {
  return chrome === "striped-columns" && visualIndex % 2 === 1
}

function dataStick(chrome: Chrome, dataIndex: number, showSelect: boolean): Stick | undefined {
  if (chrome !== "sticky-column" || dataIndex !== 0) return undefined
  return showSelect ? "after-check" : "edge"
}

export function DataTable<Row extends { id: string }>({
  columns,
  rows,
  caption,
  className,
  variant = "rounded",
  markedRowId,
  selectable = true,
  defaultSelected,
  pageSize = 5,
  rowActions,
}: DataTableProps<Row>) {
  const chrome = chromeOf(variant)
  const showSelect = selectable && variant !== "record"
  const showActions = rowActions !== undefined && variant !== "record"
  const [selected, setSelected] = React.useState<string[]>(() => [...(defaultSelected ?? [])])
  const [sort, setSort] = React.useState<SortState | null>(null)
  const [query, setQuery] = React.useState("")
  const [page, setPage] = React.useState(1)

  const needle = query.trim().toLowerCase()
  const filtered = needle
    ? rows.filter((row) =>
        columns.some((column) =>
          String(readValue(column, row)).toLowerCase().includes(needle)
        )
      )
    : rows
  const sorted = !sort
    ? filtered
    : [...filtered].sort((left, right) => {
        const column = columns.find((item) => item.key === sort.key)
        if (!column) return 0
        const result = compareValues(readValue(column, left), readValue(column, right))
        if (result === 0) return left.id.localeCompare(right.id, "zh")
        return sort.direction === "desc" ? -result : result
      })

  const size = variant === "paged" ? Math.max(1, pageSize) : Math.max(sorted.length, 1)
  const pageCount = Math.max(1, Math.ceil(sorted.length / size))
  const safePage = Math.min(page, pageCount)
  const visible =
    variant === "record" ? sorted : sorted.slice((safePage - 1) * size, safePage * size)
  const rangeStart = sorted.length === 0 ? 0 : (safePage - 1) * size + 1
  const rangeEnd = Math.min(safePage * size, sorted.length)
  const visibleIds = sorted.map((row) => row.id)
  const allChecked = visibleIds.length > 0 && visibleIds.every((id) => selected.includes(id))
  const selectedCount = selected.filter((id) => visibleIds.includes(id)).length
  const columnCount = columns.length + (showSelect ? 1 : 0) + (showActions ? 1 : 0)
  const label = caption ?? "记录"

  function toggleSort(key: string) {
    setSort((current) => {
      if (current?.key !== key) return { key, direction: "asc" }
      if (current.direction === "asc") return { key, direction: "desc" }
      return null
    })
    setPage(1)
  }

  function toggleRow(id: string) {
    setSelected((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    )
  }

  function toggleAll() {
    setSelected((current) => {
      if (allChecked) return current.filter((id) => !visibleIds.includes(id))
      const next = new Set(current)
      for (const id of visibleIds) next.add(id)
      return [...next]
    })
  }

  function rowName(row: Row): string {
    const first = columns[0]
    if (!first) return row.id
    const value = readValue(first, row)
    return String(value || row.id)
  }

  return (
    <div
      data-slot="data-table"
      data-variant={variant}
      className={cn("@container/table flex w-full min-w-0 flex-col gap-2", className)}
    >
      <div className="flex flex-col gap-2 @min-[280px]/table:flex-row @min-[280px]/table:items-center @min-[280px]/table:justify-between">
        <p className="text-xs text-muted-foreground tabular-nums">
          {label} {sorted.length}
          {variant === "paged" && sorted.length > 0
            ? ` · 第 ${rangeStart} 至 ${rangeEnd} 行`
            : ""}
          {selectedCount > 0 ? ` · 已选 ${selectedCount}` : ""}
        </p>
        <Input
          type="search"
          value={query}
          placeholder="筛选"
          aria-label="筛选"
          autoComplete="off"
          onChange={(event) => {
            setQuery(event.target.value)
            setPage(1)
          }}
          className="h-8 w-full text-sm @min-[280px]/table:w-36"
        />
      </div>

      {columns.length === 0 ? (
        <p className="px-3 py-6 text-center text-xs text-muted-foreground">还没有列</p>
      ) : (
        <div data-slot="data-table-frame" className={frameClass(chrome)}>
          {variant === "record" ? (
            <RecordSheet
              columns={columns}
              rows={visible}
              label={label}
              markedRowId={markedRowId}
            />
          ) : (
            <table aria-label={label} className={tableClass(chrome)}>
              {chrome === "sticky-column" ? (
                <colgroup>
                  {showSelect ? <col className="w-10" /> : null}
                  {columns.map((column) => (
                    <col key={column.key} />
                  ))}
                  {showActions ? <col /> : null}
                </colgroup>
              ) : null}
              <thead>
                <tr className={headerRowClass(chrome)}>
                  {showSelect ? (
                    <th
                      className={cn(
                        headCellClass(chrome, {
                          stick: chrome === "sticky-column" ? "edge" : undefined,
                        }),
                        "w-10 min-w-10 max-w-10"
                      )}
                    >
                      <Checkbox
                        checked={allChecked}
                        disabled={sorted.length === 0}
                        onCheckedChange={toggleAll}
                        aria-label="全选"
                      />
                    </th>
                  ) : null}
                  {columns.map((column, index) => {
                    const active = sort?.key === column.key
                    const stripe = isStripedColumn(chrome, (showSelect ? 1 : 0) + index)
                    return (
                      <th
                        key={column.key}
                        scope="col"
                        aria-sort={
                          active ? (sort.direction === "asc" ? "ascending" : "descending") : "none"
                        }
                        className={headCellClass(chrome, {
                          align: column.align,
                          stripe,
                          stick: dataStick(chrome, index, showSelect),
                        })}
                      >
                        <div className={cn("flex", column.align === "right" && "justify-end")}>
                          <Button
                            type="button"
                            variant="ghost"
                            size="xs"
                            aria-label={
                              !active
                                ? `按${column.header}升序`
                                : sort.direction === "asc"
                                  ? `按${column.header}降序`
                                  : `取消${column.header}排序`
                            }
                            onClick={() => toggleSort(column.key)}
                          >
                            {column.header}
                            {active ? (sort.direction === "asc" ? " ↑" : " ↓") : ""}
                          </Button>
                        </div>
                      </th>
                    )
                  })}
                  {showActions ? (
                    <th className={headCellClass(chrome, { align: "right" })}>操作</th>
                  ) : null}
                </tr>
              </thead>
              <tbody>
                {visible.length === 0 ? (
                  <tr>
                    <td
                      colSpan={columnCount}
                      className="px-3 py-6 text-center text-xs text-muted-foreground"
                    >
                      没有匹配的记录
                    </td>
                  </tr>
                ) : (
                  visible.map((row) => {
                    const isSelected = selected.includes(row.id)
                    const isMarked = markedRowId === row.id
                    return (
                      <tr
                        key={row.id}
                        data-state={isSelected ? "selected" : undefined}
                        data-marked={isMarked ? "true" : undefined}
                        className={bodyRowClass(chrome)}
                      >
                        {showSelect ? (
                          <td
                            className={cn(
                              bodyCellClass(chrome, {
                                stick: chrome === "sticky-column" ? "edge" : undefined,
                                selected: isSelected,
                                marked: isMarked,
                                markEdge: isMarked,
                              }),
                              chrome === "sticky-column" && "w-10 min-w-10 max-w-10"
                            )}
                          >
                            <Checkbox
                              checked={isSelected}
                              onCheckedChange={() => toggleRow(row.id)}
                              aria-label={`选择${rowName(row)}`}
                            />
                          </td>
                        ) : null}
                        {columns.map((column, index) => (
                          <td
                            key={column.key}
                            className={bodyCellClass(chrome, {
                              align: column.align,
                              stripe: isStripedColumn(chrome, (showSelect ? 1 : 0) + index),
                              stick: dataStick(chrome, index, showSelect),
                              selected: isSelected,
                              marked: isMarked,
                              markEdge: isMarked && !showSelect && index === 0,
                            })}
                          >
                            {column.cell(row)}
                          </td>
                        ))}
                        {showActions && rowActions ? (
                          <td className={bodyCellClass(chrome, { align: "right" })}>
                            {rowActions(row)}
                          </td>
                        ) : null}
                      </tr>
                    )
                  })
                )}
              </tbody>
              {variant !== "paged" ? (
                <tfoot>
                  <tr>
                    <td colSpan={columnCount} className={footerCellClass(chrome)}>
                      合计 {sorted.length} 行
                    </td>
                  </tr>
                </tfoot>
              ) : null}
            </table>
          )}
        </div>
      )}

      {variant === "paged" && columns.length > 0 ? (
        <TablePager page={safePage} pageCount={pageCount} onPage={setPage} />
      ) : null}
    </div>
  )
}

function RecordSheet<Row extends { id: string }>({
  columns,
  rows,
  label,
  markedRowId,
}: {
  columns: DataTableColumn<Row>[]
  rows: Row[]
  label: string
  markedRowId?: string
}) {
  const lead = columns[0]
  if (rows.length === 0 || !lead) {
    return (
      <p className="px-3 py-6 text-center text-xs text-muted-foreground">没有匹配的记录</p>
    )
  }

  return (
    <table aria-label={label} className="w-full border-collapse text-sm">
      <tbody>
        {rows.map((row) => {
          const marked = markedRowId === row.id
          return (
            <React.Fragment key={row.id}>
              {rows.length > 1 ? (
                <tr
                  data-marked={marked ? "true" : undefined}
                  className={cn("border-b", marked ? "bg-primary/10" : "bg-muted/30")}
                >
                  <td
                    colSpan={2}
                    className={cn(
                      "px-3 py-1.5 text-xs font-medium",
                      marked && "border-l-2 border-l-primary"
                    )}
                  >
                    {String(readValue(lead, row) || row.id)}
                  </td>
                </tr>
              ) : null}
              {columns.map((column) => (
                <tr
                  key={`${row.id}-${column.key}`}
                  data-marked={marked ? "true" : undefined}
                  className={cn("border-b last:border-b-0", marked && "bg-primary/10")}
                >
                  <th
                    scope="row"
                    className={cn(
                      "w-28 border-r px-3 py-2 text-left align-middle text-xs font-medium text-muted-foreground",
                      marked ? "border-l-2 border-l-primary bg-primary/10" : "bg-muted/50"
                    )}
                  >
                    {column.header}
                  </th>
                  <td
                    className={cn(
                      "px-3 py-2 align-middle",
                      column.align === "right" && "text-right tabular-nums"
                    )}
                  >
                    {column.cell(row)}
                  </td>
                </tr>
              ))}
            </React.Fragment>
          )
        })}
      </tbody>
    </table>
  )
}

function TablePager({
  page,
  pageCount,
  onPage,
}: {
  page: number
  pageCount: number
  onPage: (page: number) => void
}) {
  const numbers =
    pageCount <= 7 ? Array.from({ length: pageCount }, (_, index) => index + 1) : []

  return (
    <nav
      aria-label="分页"
      data-slot="data-table-pager"
      className="flex flex-wrap items-center justify-between gap-2"
    >
      <p className="text-xs text-muted-foreground tabular-nums">
        第 {page} / {pageCount} 页
      </p>
      <div className="flex flex-wrap items-center gap-1">
        <Button
          type="button"
          variant="outline"
          size="xs"
          disabled={page <= 1}
          onClick={() => onPage(page - 1)}
        >
          上一页
        </Button>
        {numbers.map((number) => (
          <Button
            key={number}
            type="button"
            size="icon-xs"
            variant={number === page ? "outline" : "ghost"}
            aria-current={number === page ? "page" : undefined}
            onClick={() => onPage(number)}
          >
            {number}
          </Button>
        ))}
        <Button
          type="button"
          variant="outline"
          size="xs"
          disabled={page >= pageCount}
          onClick={() => onPage(page + 1)}
        >
          下一页
        </Button>
      </div>
    </nav>
  )
}
