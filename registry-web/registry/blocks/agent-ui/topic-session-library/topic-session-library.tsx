"use client"

import * as React from "react"
import { Database, FolderOpen, Search, TriangleAlert } from "lucide-react"

import { cn } from "@/registry/lib/utils"
import { Badge } from "@/registry/ui/badge"
import { Button } from "@/registry/ui/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/registry/ui/collapsible"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/registry/ui/empty"
import { Input } from "@/registry/ui/input"
import { Skeleton } from "@/registry/ui/skeleton"
import { Spinner } from "@/registry/ui/spinner"
import { FileTree, FileTreeFile, FileTreeFolder } from "@/registry/ui/file-tree"

import {
  DEFAULT_SELECTED_PARTS,
  DEFAULT_SOURCES,
  reasonLabel,
  type LibrarySession,
  type LibrarySource,
  type SessionPart,
} from "./session-library-data"

const dateFormat = new Intl.DateTimeFormat("zh-CN", {
  month: "2-digit",
  day: "2-digit",
})

function formatUpdated(session: LibrarySession) {
  if (!session.updatedAt) return ""
  const at = new Date(session.updatedAt)
  if (Number.isNaN(at.getTime())) return ""
  const label = dateFormat.format(at)
  return session.updatedApproximate ? `约 ${label}` : label
}

function directoryName(directory: string) {
  const parts = directory.split(/[\\/]+/).filter(Boolean)
  return parts[parts.length - 1] ?? directory
}

function groupByDirectory(sessions: LibrarySession[]) {
  const groups = new Map<string, LibrarySession[]>()
  for (const session of sessions) {
    const key = session.directory || "未标注目录"
    const bucket = groups.get(key)
    if (bucket) bucket.push(session)
    else groups.set(key, [session])
  }
  return [...groups.entries()]
}

function selectionPath(sources: LibrarySource[], sessionId: string | null) {
  if (!sessionId) return []
  for (const source of sources) {
    if (source.status === "unreadable") continue
    const session = source.sessions.find((item) => item.id === sessionId)
    if (!session) continue
    const directory = session.directory || "未标注目录"
    return [`source:${source.id}`, `dir:${source.id}:${directory}`]
  }
  return []
}

function statusBadge(source: LibrarySource) {
  if (source.status === "experimental") {
    return <Badge variant="secondary">实验性解析</Badge>
  }
  if (source.status === "indexing") {
    return (
      <span className="inline-flex items-center gap-1">
        <Spinner className="size-3" />
        <span>索引中{source.scanned ? ` · 已扫描 ${source.scanned}` : ""}</span>
      </span>
    )
  }
  if (source.status === "unreadable") {
    return (
      <Badge variant="destructive">
        暂不可读 · {reasonLabel(source.reason) || "未知原因"}
      </Badge>
    )
  }
  if (source.status === "empty") return <span>无记录</span>
  return null
}

export interface TopicSessionLibraryProps {
  sources?: LibrarySource[]
  loading?: boolean
  /** Session whose turns are shown under the tree. */
  selectedSessionId?: string | null
  /** Turns of the selected session; the block never reads a source itself. */
  parts?: SessionPart[]
  partsLoading?: boolean
  /** True when the selected session has more turns than `parts`. */
  hasMoreParts?: boolean
  onSelectSession?: (sessionId: string) => void
  onLoadMoreParts?: () => void
  /** Sessions not yet loaded, so the button can say how many are left. */
  remaining?: number
  onLoadMore?: () => void
  onRetrySource?: (sourceId: string) => void
  /** Select mode: only shown when the caller wants sessions linked to a topic. */
  onLinkSessions?: () => void
  title?: string
  description?: string
  className?: string
}

/**
 * Imported-agent session library. Three levels — source, working directory, session —
 * because sessions belong to the agent's directory, not to a research topic; linking one
 * to a topic is a separate, explicit action.
 */
export function TopicSessionLibrary({
  sources = DEFAULT_SOURCES,
  loading = false,
  selectedSessionId = null,
  parts = DEFAULT_SELECTED_PARTS,
  partsLoading = false,
  hasMoreParts = false,
  onSelectSession,
  onLoadMoreParts,
  remaining = 0,
  onLoadMore,
  onRetrySource,
  onLinkSessions,
  title = "会话库",
  description = "其他 Agent 的历史会话；关联到课题后只做只读引用。",
  className,
}: TopicSessionLibraryProps) {
  const [query, setQuery] = React.useState("")
  const [expanded, setExpanded] = React.useState(() => selectionPath(sources, selectedSessionId))
  const needle = query.trim().toLowerCase()
  const revealed = selectionPath(sources, selectedSessionId).join("\0")

  React.useEffect(() => {
    if (!revealed) return
    const ids = revealed.split("\0")
    setExpanded((current) => {
      const missing = ids.filter((id) => !current.includes(id))
      return missing.length === 0 ? current : [...current, ...missing]
    })
  }, [revealed])

  const matches = React.useCallback(
    (session: LibrarySession) => {
      if (!needle) return true
      return `${session.title}\n${session.directory}`.toLowerCase().includes(needle)
    },
    [needle]
  )

  const readable = sources.filter((source) => source.status !== "unreadable")
  const unavailable = sources.filter((source) => source.status === "unreadable")
  const total = readable.reduce(
    (sum, source) => sum + source.sessions.filter(matches).length,
    0
  )
  const selected = sources
    .flatMap((source) => source.sessions)
    .find((session) => session.id === selectedSessionId)

  return (
    <div
      data-slot="topic-session-library"
      className={cn("flex w-full flex-col gap-4", className)}
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            {title}
          </h1>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
        {onLinkSessions ? (
          <Button onClick={onLinkSessions}>关联已有会话</Button>
        ) : null}
      </header>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-56 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="搜索会话标题或目录"
            aria-label="搜索会话"
            className="pl-9"
          />
        </div>
        <span className="text-xs text-muted-foreground">
          {needle ? `${total} 个匹配会话` : `共 ${total} 个会话`}
        </span>
      </div>

      {loading ? (
        <div className="flex flex-col gap-2" aria-busy="true">
          {[0, 1, 2, 3].map((key) => (
            <Skeleton key={key} className="h-9 w-full rounded-lg" />
          ))}
        </div>
      ) : total === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyTitle>
              {needle ? "没有匹配的会话" : "暂无可读会话"}
            </EmptyTitle>
            <EmptyDescription>
              {needle
                ? "换个关键词，或清除搜索条件。"
                : "本机没有找到可读的 Agent 历史记录。"}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <>
          <FileTree
            aria-label="来源、目录与会话"
            guides
            selected={selectedSessionId}
            expanded={expanded}
            onExpandedChange={setExpanded}
            onSelectedChange={(id) => {
              const session = readable
                .flatMap((source) => source.sessions)
                .find((item) => item.id === id)
              if (!session || !session.readable) return
              onSelectSession?.(session.id)
            }}
            className="max-h-[52vh] overflow-y-auto pe-1 text-xs"
          >
            {readable.map((source) => {
              const groups = groupByDirectory(source.sessions.filter(matches))
              if (groups.length === 0) return null
              return (
                <FileTreeFolder
                  key={source.id}
                  id={`source:${source.id}`}
                  name={source.label}
                  icon={<Database className="size-4 shrink-0 text-muted-foreground" />}
                  suffix={
                    <span className="flex items-center gap-2 text-xs text-muted-foreground">
                      {statusBadge(source)}
                      <span>{groups.reduce((n, [, list]) => n + list.length, 0)} 会话</span>
                    </span>
                  }
                >
                  {groups.map(([directory, sessions]) => (
                    <FileTreeFolder
                      key={`${source.id}:${directory}`}
                      id={`dir:${source.id}:${directory}`}
                      name={directoryName(directory)}
                      icon={<FolderOpen className="size-4 shrink-0 text-muted-foreground" />}
                      suffix={
                        <span className="text-xs text-muted-foreground">{sessions.length} 会话</span>
                      }
                    >
                      {sessions.map((session) => (
                        <FileTreeFile
                          key={session.id}
                          id={session.id}
                          name={session.title || "（未命名会话）"}
                          disabled={!session.readable}
                          suffix={
                            <span className="text-xs text-muted-foreground">
                              {session.readable ? (
                                <>
                                  {session.turnCount != null
                                    ? `${session.turnCount} 回合 · `
                                    : ""}
                                  {formatUpdated(session)}
                                </>
                              ) : (
                                <>无正文 · {reasonLabel(session.reason) || "不可读"}</>
                              )}
                            </span>
                          }
                        />
                      ))}
                    </FileTreeFolder>
                  ))}
                </FileTreeFolder>
              )
            })}
          </FileTree>

          {selected && selected.readable ? (
            <section
              aria-label="会话片段"
              className="flex flex-col gap-2 rounded-lg border bg-card p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="truncate text-sm font-medium text-foreground">
                  {selected.title || "（未命名会话）"}
                </h2>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {selected.turnCount != null ? `${selected.turnCount} 回合` : ""}
                </span>
              </div>
              {partsLoading ? (
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Spinner className="size-3" />
                  正在读取片段…
                </div>
              ) : (
                <div className="flex max-h-64 flex-col gap-3 overflow-y-auto">
                  {parts.map((part, index) => (
                    <div key={index} className="flex flex-col gap-1">
                      <span className="text-xs text-muted-foreground">
                        {part.role === "user" ? "用户" : "助手"}
                      </span>
                      <p className="text-sm whitespace-pre-wrap text-foreground">
                        {part.text}
                      </p>
                    </div>
                  ))}
                </div>
              )}
              {hasMoreParts && onLoadMoreParts ? (
                <Button variant="ghost" size="sm" onClick={onLoadMoreParts}>
                  显示更多片段
                </Button>
              ) : null}
            </section>
          ) : null}

          {onLoadMore ? (
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-muted-foreground">
                已显示 {total} / 共 {total + remaining} 个会话
              </span>
              {remaining > 0 ? (
                <Button variant="outline" size="sm" onClick={onLoadMore}>
                  显示更多（还剩 {remaining} 个会话）
                </Button>
              ) : null}
            </div>
          ) : null}
        </>
      )}

      {unavailable.length > 0 ? (
        <Collapsible defaultOpen={false}>
          <CollapsibleTrigger asChild>
            <Button variant="ghost" size="sm" className="w-fit">
              <TriangleAlert />
              其他来源（{unavailable.length}）
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <div className="flex flex-col gap-2 pt-2">
              {unavailable.map((source) => (
                <div
                  key={source.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-md border px-3 py-2 text-sm"
                >
                  <span className="flex items-center gap-2">
                    <Database className="size-4 text-muted-foreground" />
                    {source.label}
                    {statusBadge(source)}
                  </span>
                  {onRetrySource ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onRetrySource(source.id)}
                    >
                      重试
                    </Button>
                  ) : null}
                </div>
              ))}
            </div>
          </CollapsibleContent>
        </Collapsible>
      ) : null}
    </div>
  )
}
