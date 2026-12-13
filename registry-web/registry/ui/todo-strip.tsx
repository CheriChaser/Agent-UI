"use client"

import * as React from "react"
import { CheckIcon, ChevronDownIcon } from "lucide-react"

import { cn } from "@/registry/lib/utils"

export type TodoStripStatus = "pending" | "active" | "done"

export interface TodoStripItem {
  id: string
  label: string
  status: TodoStripStatus
}

export interface TodoStripProps {
  items: readonly TodoStripItem[]
  className?: string
}

export function TodoStrip({ items, className }: TodoStripProps) {
  const [expanded, setExpanded] = React.useState(false)
  const listId = React.useId()
  if (!items.length) return null

  return (
    <div data-slot="todo-strip" className={cn("w-full min-w-0 rounded-xl border bg-card/95 p-2 text-card-foreground shadow-sm backdrop-blur-sm", className)}>
      <ul id={listId} className={cn("grid min-w-0 gap-1", expanded && "max-h-48 overflow-y-auto")}>
      {(expanded ? items : items.slice(0, 2)).map((item) => (
        <li key={item.id} className="flex min-w-0 items-center gap-1.5 text-xs">
          <span
            aria-hidden
            className={cn(
              "flex size-3.5 shrink-0 items-center justify-center rounded-full border",
              item.status === "done" && "border-success/40 bg-success/15 text-success",
              item.status === "active" && "border-info/40 bg-info/15",
              item.status === "pending" && "border-border bg-background"
            )}
          >
            {item.status === "done" ? <CheckIcon className="size-2.5" /> : null}
            {item.status === "active" ? (
              <span className="size-1.5 rounded-full bg-info" />
            ) : null}
          </span>
          <span
            className={cn(
              "min-w-0",
              expanded ? "wrap-break-word" : "truncate",
              item.status === "done"
                ? "text-muted-foreground line-through"
                : "text-foreground"
            )}
          >
            {item.label}
          </span>
        </li>
      ))}
      </ul>
      {items.length > 2 ? (
        <button type="button" aria-controls={listId} aria-expanded={expanded}
          className="mt-1 inline-flex items-center gap-1 rounded-sm px-1 text-xs text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          onClick={() => setExpanded(value => !value)}>
          <ChevronDownIcon aria-hidden className={cn("size-3", expanded && "rotate-180")} />
          {expanded ? "收起待办" : `展开其余 ${items.length - 2} 项待办`}
        </button>
      ) : null}
    </div>
  )
}
