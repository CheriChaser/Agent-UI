"use client"

import * as React from "react"
import { ArrowRight, ArrowUpDown, Clock, FolderOpen, Search } from "lucide-react"

import { cn } from "@/registry/lib/utils"
import { Badge } from "@/registry/ui/badge"
import { Button } from "@/registry/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/registry/ui/empty"
import { Input } from "@/registry/ui/input"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemFooter,
  ItemTitle,
} from "@/registry/ui/item"
import { Skeleton } from "@/registry/ui/skeleton"

import { DEFAULT_TOPICS, type TopicSummary } from "./topic-list-data"

type SortId = "recent" | "name"

const SORT_LABEL: Record<SortId, string> = {
  recent: "最近打开",
  name: "名称顺序",
}

const dateFormat = new Intl.DateTimeFormat("zh-CN", {
  month: "2-digit",
  day: "2-digit",
})

function formatOpenedAt(value: string | null | undefined) {
  if (!value) return "从未打开"
  const at = new Date(value)
  if (Number.isNaN(at.getTime())) return "从未打开"
  return `上次打开 ${dateFormat.format(at)}`
}

function matches(topic: TopicSummary, query: string) {
  if (!query) return true
  const haystack = `${topic.title}\n${topic.question ?? ""}`.toLowerCase()
  return haystack.includes(query)
}

function sortTopics(topics: TopicSummary[], sort: SortId) {
  return [...topics].sort((a, b) => {
    if (sort === "name") return a.title.localeCompare(b.title, "zh")
    const left = a.lastOpenedAt ? Date.parse(a.lastOpenedAt) : 0
    const right = b.lastOpenedAt ? Date.parse(b.lastOpenedAt) : 0
    return right - left
  })
}

export interface TopicListProps {
  topics?: TopicSummary[]
  /** Shows placeholder rows instead of the list. */
  loading?: boolean
  /** Copy overrides, so a product can localise the page without forking it. */
  title?: string
  description?: string
  onCreate?: () => void
  onOpen?: (topicId: string) => void
  /** Opens the cross-topic library of imported agent sessions. */
  onOpenSessionLibrary?: () => void
  className?: string
}

/**
 * Entry screen: every topic is a scope with its own sessions, objects and canvas,
 * so the list is the first thing a researcher sees rather than a preselected one.
 */
export function TopicList({
  topics = DEFAULT_TOPICS,
  loading = false,
  title = "课题",
  description = "每个课题都有自己的会话、对象和画布。",
  onCreate,
  onOpen,
  onOpenSessionLibrary,
  className,
}: TopicListProps) {
  const [query, setQuery] = React.useState("")
  const [sort, setSort] = React.useState<SortId>("recent")

  const needle = query.trim().toLowerCase()
  const visible = React.useMemo(
    () => sortTopics(topics.filter((topic) => matches(topic, needle)), sort),
    [topics, needle, sort]
  )

  return (
    <div
      data-slot="topic-list"
      className={cn("flex w-full flex-col gap-6", className)}
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            {title}
          </h1>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
        <div className="flex items-center gap-2">
          {onOpenSessionLibrary ? (
            <Button variant="ghost" onClick={onOpenSessionLibrary}>
              <FolderOpen />
              全局会话库
            </Button>
          ) : null}
          {onCreate ? (
            <Button onClick={onCreate}>新建课题</Button>
          ) : null}
        </div>
      </header>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-56 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="搜索课题名称或核心问题"
            aria-label="搜索课题"
            className="pl-9"
          />
        </div>
        <Button
          variant="outline"
          size="sm"
          aria-label={`课题排序：${SORT_LABEL[sort]}`}
          onClick={() => setSort(sort === "recent" ? "name" : "recent")}
        >
          <ArrowUpDown className="size-3.5" aria-hidden="true" />
          {SORT_LABEL[sort]}
        </Button>
      </div>

      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium text-muted-foreground">
          {needle ? `${visible.length} 个匹配课题` : `我的课题 · ${topics.length}`}
        </h2>
        {query ? (
          <Button variant="ghost" size="sm" onClick={() => setQuery("")}>
            清除搜索
          </Button>
        ) : null}
      </div>

      {loading ? (
        <div className="flex flex-col gap-2" aria-busy="true">
          {[0, 1, 2].map((key) => (
            <Skeleton key={key} className="h-24 w-full rounded-lg" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyTitle>{needle ? "没有匹配的课题" : "还没有课题"}</EmptyTitle>
            <EmptyDescription>
              {needle
                ? "换个关键词，或清除搜索条件。"
                : "先给要研究的问题起个名字，课题会把会话与产物归在一起。"}
            </EmptyDescription>
          </EmptyHeader>
          {!needle && onCreate ? (
            <EmptyContent>
              <Button onClick={onCreate}>新建课题</Button>
            </EmptyContent>
          ) : null}
        </Empty>
      ) : (
        <div className="flex flex-col gap-2">
          {visible.map((topic) => (
            <Item
              key={topic.id}
              asChild
              variant="outline"
              size="sm"
              className="w-full cursor-pointer text-left hover:bg-accent/50"
            >
              <button type="button" onClick={() => onOpen?.(topic.id)}>
                <ItemContent>
                  <ItemTitle className="gap-2 text-base">
                    <span className="truncate">{topic.title}</span>
                    {topic.questionConfirmed === false ? (
                      <Badge variant="secondary">待确认问题卡</Badge>
                    ) : null}
                  </ItemTitle>
                  <ItemDescription>
                    {topic.question?.trim() ? (
                      topic.question
                    ) : (
                      <span className="text-muted-foreground">
                        尚未填写核心问题
                      </span>
                    )}
                  </ItemDescription>
                  <ItemFooter className="mt-1">
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <FolderOpen className="size-3.5" aria-hidden="true" />
                        {topic.sessionCount} 会话
                      </span>
                      <span className="inline-flex items-center gap-1">
                        {topic.objectCount} 对象
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="size-3.5" aria-hidden="true" />
                        {formatOpenedAt(topic.lastOpenedAt)}
                      </span>
                    </div>
                  </ItemFooter>
                </ItemContent>
                <ItemActions>
                  <ArrowRight
                    className="size-4 text-muted-foreground"
                    aria-hidden="true"
                  />
                </ItemActions>
              </button>
            </Item>
          ))}
        </div>
      )}
    </div>
  )
}
