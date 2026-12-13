"use client"

import * as React from "react"
import { InboxIcon } from "lucide-react"

import { formatKpiValue } from "@/registry/lib/kpi-format"
import { cn } from "@/registry/lib/utils"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/registry/ui/empty"
import { Skeleton } from "@/registry/ui/skeleton"

/** 未知运行状态和只读历史都不是「空闲」。 */
export type SessionListState = "running" | "waiting" | "idle" | "verifying" | "unknown" | "archive"

export interface SessionListItem {
  id: string
  title: string
  status: SessionListState
  project?: string
  model?: string
  client?: string
  /** 已格式化的相对时间，组件不自行计算，保证 SSR 与客户端一致 */
  updatedAt?: string
  /** 分组主键（如 2026-12-11）与分组标题（如「今天 · 12 月 11 日」） */
  dayKey: string
  dayLabel: string
  tokens?: number | null
  cost?: number | null
  currency?: string
  contextPercent?: number | null
}

export type SessionGroupBy = "day" | "project"

/** onSelect 与 section 原生事件同名但语义不同，这里显式排除原生签名 */
export interface SessionListProps extends Omit<React.ComponentProps<"section">, "children" | "onSelect"> {
  items: SessionListItem[]
  /** 按天（默认，顺应「最近」心智）还是按项目分组 */
  groupBy?: SessionGroupBy
  loading?: boolean
  label?: string
  description?: string
  actions?: React.ReactNode
  selectedId?: string
  onSelect?: (id: string) => void
  emptyTitle?: string
  emptyDescription?: string
}

interface SessionGroup {
  key: string
  label: string
  items: SessionListItem[]
  tokens: number
  cost: number
  /** 组内是否真的有读数：全为 null 时组头要显示 —，而不是 0 */
  hasTokens: boolean
  hasCost: boolean
  /** 组内币种；混币种时不强行相加成一个大数字 */
  currency: string | null
  currencyMixed: boolean
}

const STATE: Record<SessionListState, { dot: string; text: string }> = {
  running: { dot: "bg-success", text: "运行中" },
  waiting: { dot: "bg-warning", text: "等待输入" },
  idle: { dot: "bg-muted-foreground/60", text: "空闲" },
  verifying: { dot: "bg-primary", text: "校验中" },
  unknown: { dot: "border border-muted-foreground", text: "未知" },
  archive: { dot: "bg-info", text: "只读" },
}

const compact = (value: number) => formatKpiValue({ value, format: "compact", decimals: 1 })
const money = (value: number, currency: string) =>
  formatKpiValue({ value, format: "currency", currency })

/** 单次遍历完成分组与合计，省掉先 group 再 reduce 的第二趟扫描 */
function groupItems(items: SessionListItem[], groupBy: SessionGroupBy): SessionGroup[] {
  const map = new Map<string, SessionGroup>()
  for (const item of items) {
    const key = groupBy === "day" ? item.dayKey : (item.project ?? "未归属项目")
    const group = map.get(key) ?? {
      key,
      label: groupBy === "day" ? item.dayLabel : key,
      items: [],
      tokens: 0,
      cost: 0,
      hasTokens: false,
      hasCost: false,
      currency: null as string | null,
      currencyMixed: false,
    }
    group.items.push(item)
    if (typeof item.tokens === "number" && Number.isFinite(item.tokens)) {
      group.tokens += item.tokens
      group.hasTokens = true
    }
    if (typeof item.cost === "number" && Number.isFinite(item.cost)) {
      group.cost += item.cost
      group.hasCost = true
      const currency = item.currency ?? "USD"
      if (group.currency === null) group.currency = currency
      else if (group.currency !== currency) group.currencyMixed = true
    }
    map.set(key, group)
  }
  return Array.from(map.values())
}

function SessionListRow({ item, selected, onSelect }: { item: SessionListItem; selected: boolean; onSelect?: ((id: string) => void) | undefined }) {
  const interactive = typeof onSelect === "function"
  const state = STATE[item.status]
  const context =
    typeof item.contextPercent === "number" && Number.isFinite(item.contextPercent)
      ? Math.min(100, Math.max(0, item.contextPercent))
      : null

  return (
    <div
      data-slot="block-session-list-row"
      data-state={item.status}
      data-selected={selected || undefined}
      role={interactive ? "button" : undefined}
      tabIndex={interactive ? 0 : undefined}
      aria-current={selected ? "true" : undefined}
      onClick={interactive ? () => onSelect?.(item.id) : undefined}
      onKeyDown={
        interactive
          ? (event) => {
              if (event.key !== "Enter" && event.key !== " ") return
              event.preventDefault()
              onSelect?.(item.id)
            }
          : undefined
      }
      className={cn(
        "flex w-full min-w-0 flex-col gap-1.5 border-b border-border/60 px-3 py-2.5 transition-colors last:border-b-0",
        interactive && "cursor-pointer hover:bg-accent/40 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none",
        selected && "bg-accent/50"
      )}
    >
      <div className="flex min-w-0 items-center gap-2">
        <span
          aria-hidden="true"
          className={cn("size-1.5 shrink-0 rounded-full", state.dot, item.status === "running" && "motion-safe:animate-pulse")}
        />
        <p className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">{item.title}</p>
        <span className="shrink-0 text-xs text-muted-foreground">{state.text}</span>
        <span className="shrink-0 text-xs font-medium text-foreground tabular-nums">
          {typeof item.tokens === "number" ? compact(item.tokens) : "—"}
        </span>
      </div>
      <div className="flex min-w-0 items-center gap-1.5 pl-3.5 text-xs text-muted-foreground">
        {item.project ? <span className="max-w-[10rem] truncate">{item.project}</span> : null}
        {item.model ? <span className="max-w-[10rem] truncate">· {item.model}</span> : null}
        {item.client ? <span className="truncate">· {item.client}</span> : null}
        {item.updatedAt ? <span className="shrink-0 tabular-nums">· {item.updatedAt}</span> : null}
        <span className="ml-auto shrink-0 tabular-nums">
          {typeof item.cost === "number" ? money(item.cost, item.currency ?? "USD") : "—"}
        </span>
        {context !== null ? <span className="shrink-0 tabular-nums">上下文 {context}%</span> : null}
      </div>
    </div>
  )
}

/**
 * 会话列表：按天（或项目）分组 + 粘性组头。
 * 行渲染内联在文件里而不复用 block-session-row —— block 之间禁止相互依赖。
 */
export function SessionList({
  items,
  groupBy = "day",
  loading = false,
  label,
  description,
  actions,
  selectedId,
  onSelect,
  emptyTitle = "没有符合条件的会话",
  emptyDescription = "换个时间范围或清空搜索词再试。",
  className,
  ...props
}: SessionListProps) {
  const groups = React.useMemo(() => groupItems(items, groupBy), [items, groupBy])

  return (
    <section
      {...props}
      data-slot="block-session-list"
      data-group-by={groupBy}
      aria-label={label ?? "会话列表"}
      aria-busy={loading || undefined}
      className={cn("@container/list flex w-full min-w-0 flex-col gap-3", className)}
    >
      {label || description || actions ? (
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div className="flex min-w-0 flex-col gap-0.5">
            {label ? <h3 className="truncate text-sm font-semibold text-foreground">{label}</h3> : null}
            {description ? <p className="truncate text-xs text-muted-foreground">{description}</p> : null}
          </div>
          {actions ? <div className="shrink-0">{actions}</div> : null}
        </div>
      ) : null}

      <div className="min-w-0 overflow-clip rounded-xl border border-border bg-card">
        {loading ? (
          <div role="status" aria-live="polite" className="flex flex-col">
            <span className="sr-only">正在加载会话</span>
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="flex items-center gap-2 border-b border-border/60 px-3 py-3 last:border-b-0">
                <Skeleton className="size-1.5" />
                <Skeleton className="h-3.5 w-1/2" />
                <Skeleton className="ml-auto h-3 w-12" />
              </div>
            ))}
          </div>
        ) : groups.length === 0 ? (
          <Empty className="border-0 py-8">
            <EmptyHeader>
              <EmptyMedia variant="icon"><InboxIcon aria-hidden="true" /></EmptyMedia>
              <EmptyTitle>{emptyTitle}</EmptyTitle>
              <EmptyDescription>{emptyDescription}</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          groups.map((group, groupIndex) => (
            <div key={group.key} data-slot="block-session-list-group">
              <div
                className={cn("sticky top-0 z-10 flex min-w-0 items-center justify-between gap-2 border-b border-border bg-card/95 px-3 py-1.5 backdrop-blur", groupIndex > 0 && "border-t")}
              >
                <p className="min-w-0 truncate text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  {group.label}
                  <span className="ml-1.5 font-normal normal-case tabular-nums">{group.items.length} 个会话</span>
                </p>
                <p className="shrink-0 text-xs text-muted-foreground tabular-nums">
                  {group.hasTokens ? compact(group.tokens) : "—"}
                  {" · "}
                  {!group.hasCost
                    ? "—"
                    : group.currencyMixed
                      ? "多币种"
                      : money(group.cost, group.currency ?? "USD")}
                </p>
              </div>
              {group.items.map((item) => (
                <SessionListRow key={item.id} item={item} selected={selectedId === item.id} onSelect={onSelect} />
              ))}
            </div>
          ))
        )}
      </div>
    </section>
  )
}
