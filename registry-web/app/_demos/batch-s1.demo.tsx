"use client"

import * as React from "react"

import { Button } from "@/registry/ui/button"
import {
  SessionList,
  type SessionListItem,
} from "@/registry/blocks/session/session-list"
import {
  SessionListControls,
  type SessionListFilterValue,
} from "@/registry/blocks/session/session-list-controls"
import {
  SessionRow,
  type SessionRowData,
} from "@/registry/blocks/session/session-row"
import { SessionStatusBadge } from "@/registry/blocks/session/session-status-badge"
import {
  TodaySummaryCard,
  type TodaySummarySession,
} from "@/registry/blocks/session/today-summary-card"

import type { ShowcaseEntry } from "./types"

const DAY_TODAY = { dayKey: "2026-12-11", dayLabel: "今天 · 12 月 11 日" }
const DAY_YESTERDAY = { dayKey: "2026-12-10", dayLabel: "昨天 · 12 月 10 日" }
const DAY_BEFORE = { dayKey: "2026-12-09", dayLabel: "12 月 9 日 · 周二" }

const SESSIONS: SessionListItem[] = [
  {
    ...DAY_TODAY,
    id: "s-4821",
    title: "重构配额窗口聚合逻辑",
    status: "running",
    agent: "claude",
    project: "ShadcnUI / registry",
    model: "claude-sonnet-4.5",
    client: "Claude Code",
    updatedAt: "2 分钟前",
    tokens: 486_200,
    cost: 3.42,
    contextPercent: 78,
  },
  {
    ...DAY_TODAY,
    id: "s-4818",
    title: "排查 CI 缓存命中率下降",
    status: "verifying",
    agent: "codex",
    project: "infra / ci",
    model: "gpt-5.1-codex",
    client: "Codex",
    updatedAt: "18 分钟前",
    tokens: 312_800,
    cost: 2.18,
    contextPercent: 54,
  },
  {
    ...DAY_TODAY,
    id: "s-4809",
    title: "设计令牌暗色对比度复核",
    status: "waiting",
    agent: "claude",
    project: "ShadcnUI / tokens",
    model: "claude-opus-4.1",
    client: "Claude Code",
    updatedAt: "41 分钟前",
    tokens: 208_450,
    cost: 5.76,
    contextPercent: 92,
  },
  {
    ...DAY_TODAY,
    id: "s-4803",
    title: "生成 session 列表的静态注册表",
    status: "idle",
    agent: "antigravity",
    project: "ShadcnUI / registry",
    model: "gemini-3-pro",
    client: "Antigravity",
    updatedAt: "1 小时前",
    tokens: 164_900,
    cost: 0.94,
    contextPercent: 36,
  },
  {
    ...DAY_TODAY,
    id: "s-4798",
    title: "整理本周请求账本并标注重试",
    status: "idle",
    agent: "codex",
    project: "observability / ledger",
    model: "gpt-5.1-codex-mini",
    client: "Codex",
    updatedAt: "3 小时前",
    tokens: 96_300,
    cost: 0.38,
    contextPercent: 22,
  },
  {
    ...DAY_YESTERDAY,
    id: "s-4782",
    title: "迁移 Dashboard 侧栏到容器查询",
    status: "idle",
    agent: "claude",
    project: "ShadcnUI / gallery",
    model: "claude-sonnet-4.5",
    client: "Claude Code",
    updatedAt: "昨天 21:40",
    tokens: 742_100,
    cost: 6.84,
    contextPercent: 61,
  },
  {
    ...DAY_YESTERDAY,
    id: "s-4761",
    title: "论文图注抽取回归与失误样本归类",
    status: "idle",
    agent: "antigravity",
    project: "research / figure-ocr",
    model: "gemini-3-flash",
    client: "Antigravity",
    updatedAt: "昨天 16:05",
    tokens: 268_400,
    cost: 1.92,
    contextPercent: 44,
  },
  {
    ...DAY_BEFORE,
    id: "s-4730",
    title: "编写 60 件统计组件批量规范",
    status: "idle",
    agent: "claude",
    project: "ShadcnUI / docs",
    model: "claude-opus-4.1",
    client: "Claude Code",
    updatedAt: "12 月 9 日 22:13",
    tokens: 358_900,
    cost: 2.66,
    contextPercent: 58,
  },
  {
    ...DAY_BEFORE,
    id: "s-4712",
    title: "校准趋势折线采样与缺测断点",
    status: "idle",
    agent: "antigravity",
    project: "ShadcnUI / motion",
    model: "gemini-3-pro",
    client: "Antigravity",
    updatedAt: "12 月 9 日 15:27",
    tokens: 121_700,
    cost: 0.82,
    contextPercent: null,
  },
]

const TODAY_SESSIONS: TodaySummarySession[] = [
  { id: "s-4821", title: "重构配额窗口聚合逻辑", tokens: 486_200, cost: 3.42 },
  { id: "s-4818", title: "排查 CI 缓存命中率下降", tokens: 312_800, cost: 2.18 },
  { id: "s-4809", title: "设计令牌暗色对比度复核", tokens: 208_450, cost: 5.76 },
  { id: "s-4803", title: "生成 session 列表的静态注册表", tokens: 164_900, cost: 0.94 },
  { id: "s-4798", title: "整理本周请求账本并标注重试", tokens: 96_300, cost: 0.38 },
  { id: "s-4771", title: "收敛 Badge 变体命名", tokens: 41_200, cost: 0.21 },
  { id: "s-4755", title: "补写空态与骨架截图", tokens: 18_800, cost: 0.09 },
]

const ROW_ITEMS: SessionRowData[] = [
  {
    id: "s-4821",
    title: "重构配额窗口聚合逻辑",
    status: "running",
    project: "ShadcnUI / registry",
    model: "claude-sonnet-4.5",
    client: "Claude Code",
    updatedAt: "2 分钟前",
    tokens: 486_200,
    cost: 3.42,
    contextPercent: 78,
  },
  {
    id: "s-4809",
    title: "设计令牌暗色对比度复核",
    status: "waiting",
    project: "ShadcnUI / tokens",
    model: "claude-opus-4.1",
    client: "Claude Code",
    updatedAt: "41 分钟前",
    tokens: 208_450,
    cost: 5.76,
    contextPercent: 92,
  },
  {
    id: "s-4712",
    title: "校准趋势折线采样与缺测断点",
    status: "idle",
    project: "ShadcnUI / motion",
    model: "gemini-3-pro",
    client: "Antigravity",
    updatedAt: "12 月 9 日 15:27",
    tokens: 121_700,
    cost: 0.82,
    contextPercent: null,
  },
]

const PROJECT_OPTIONS = Array.from(
  new Set(
    SESSIONS.map((session) => session.project).filter(
      (project): project is string => Boolean(project)
    )
  )
).map((project) => ({ value: project, label: project }))

const INITIAL_FILTER: SessionListFilterValue = {
  query: "",
  source: "all",
  range: "all",
  project: "all",
}

function SessionListDemo() {
  const [groupBy, setGroupBy] = React.useState<"day" | "project">("day")
  const [selectedId, setSelectedId] = React.useState<string | undefined>("s-4821")

  return (
    <div className="flex w-full max-w-3xl flex-col gap-2">
      <SessionList
        items={SESSIONS}
        groupBy={groupBy}
        selectedId={selectedId}
        onSelect={setSelectedId}
        label="最近会话"
        description="按天分组，粘性组头显示组内合计"
        actions={
          <div className="flex items-center gap-1">
            <Button
              size="xs"
              variant={groupBy === "day" ? "secondary" : "ghost"}
              onClick={() => setGroupBy("day")}
            >
              按天
            </Button>
            <Button
              size="xs"
              variant={groupBy === "project" ? "secondary" : "ghost"}
              onClick={() => setGroupBy("project")}
            >
              按项目
            </Button>
          </div>
        }
      />
      <p className="text-xs text-muted-foreground">
        点任意一行切换选中态；分组标题在滚动时吸顶。数据为 fixtures。
      </p>
    </div>
  )
}

function SessionRowDemo() {
  const [selectedId, setSelectedId] = React.useState<string>("s-4821")

  return (
    <div className="w-full max-w-2xl overflow-hidden rounded-xl border bg-card">
      {ROW_ITEMS.map((item) => (
        <SessionRow
          key={item.id}
          session={item}
          active={selectedId === item.id}
          onSelect={setSelectedId}
        />
      ))}
    </div>
  )
}

function ControlsDemo() {
  const [value, setValue] = React.useState<SessionListFilterValue>(INITIAL_FILTER)

  return (
    <div className="flex w-full max-w-2xl flex-col gap-2">
      <SessionListControls
        value={value}
        onChange={setValue}
        projects={PROJECT_OPTIONS}
        onReset={() => setValue(INITIAL_FILTER)}
        resultLabel={`命中 9 个会话 · 当前范围 ${value.range}`}
      />
      <pre className="overflow-x-auto rounded-md border bg-muted/40 p-2 text-xs text-muted-foreground">
        {JSON.stringify(value, null, 2)}
      </pre>
    </div>
  )
}

function StatusBadgeDemo() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <SessionStatusBadge status="running" />
      <SessionStatusBadge status="waiting" />
      <SessionStatusBadge status="verifying" />
      <SessionStatusBadge status="idle" />
      <SessionStatusBadge status="running" pulse={false} size="sm" label="运行（静默）" />
    </div>
  )
}

function TodaySummaryDemo() {
  const [selected, setSelected] = React.useState<string | null>(null)

  return (
    <div className="flex w-full max-w-xl flex-col gap-2">
      <TodaySummaryCard
        dateLabel="12 月 11 日 · 周四"
        tokens={1_268_650}
        cost={12.68}
        sessionCount={5}
        sessions={TODAY_SESSIONS}
        onSelectSession={setSelected}
      />
      <p className="text-xs text-muted-foreground">
        {selected ? `已选会话：${selected}` : "点击排行中的会话可回传 id。"}
      </p>
    </div>
  )
}

export const BATCH_S1_ENTRIES: ShowcaseEntry[] = [
  {
    id: "block-session-list",
    group: "L2 · 批量统计组件",
    navTitle: "会话列表",
    title: "会话列表 (Session List)",
    sourceOrigin: "custom-block",
    registryName: "block-session-list",
    sourcePath: "registry-web/registry/blocks/session/session-list.tsx",
    description:
      "按天或项目分组的会话清单，粘性组头带组内合计；行内联渲染保证不与 block-session-row 互相依赖，含骨架与空态。",
    keywords: "session list group sticky day project 会话列表 分组 粘性 骨架 空态",
    usageSnippet: `import { SessionList } from "@/components/blocks/session/session-list"

<SessionList
  items={sessions}
  groupBy="day"
  selectedId={activeId}
  onSelect={setActiveId}
  label="最近会话"
/>`,
    render: () => <SessionListDemo />,
  },
  {
    id: "block-session-row",
    group: "L2 · 批量统计组件",
    navTitle: "会话行",
    title: "会话行 (Session Row)",
    sourceOrigin: "custom-block",
    registryName: "block-session-row",
    sourcePath: "registry-web/registry/blocks/session/session-row.tsx",
    description:
      "单条会话完整信息：状态点、标题、项目/模型/客户端、tokens、成本与上下文占用条；窄容器数字换行，宽容器同排对齐。",
    keywords: "session row status tokens cost context 会话 行 上下文 成本",
    usageSnippet: `import { SessionRow } from "@/components/blocks/session/session-row"

<SessionRow session={session} active={selected===session.id} onSelect={setSelected} />`,
    render: () => <SessionRowDemo />,
  },
  {
    id: "block-session-list-controls",
    group: "L2 · 批量统计组件",
    navTitle: "会话筛选栏",
    title: "会话筛选栏 (Session List Controls)",
    sourceOrigin: "custom-block",
    registryName: "block-session-list-controls",
    sourcePath: "registry-web/registry/blocks/session/session-list-controls.tsx",
    description:
      "搜索、来源、时间范围与项目四个完全受控筛选项，窄容器自动折行，可显示命中数量与一键重置。",
    keywords: "session filter controls search range source project 筛选 受控 搜索",
    usageSnippet: `import { SessionListControls, type SessionListFilterValue } from "@/components/blocks/session/session-list-controls"

const [filter, setFilter] = React.useState<SessionListFilterValue>({
  query: "", source: "all", range: "all", project: "all",
})

<SessionListControls value={filter} onChange={setFilter} projects={projects} onReset={reset} />`,
    render: () => <ControlsDemo />,
  },
  {
    id: "block-session-status-badge",
    group: "L2 · 批量统计组件",
    navTitle: "会话状态徽标",
    title: "会话状态徽标 (Session Status Badge)",
    sourceOrigin: "custom-block",
    registryName: "block-session-status-badge",
    sourcePath: "registry-web/registry/blocks/session/session-status-badge.tsx",
    description:
      "running / waiting / idle / verifying 四态徽标，运行中可带脉冲点，颜色全部走语义令牌，减少动效时自动降级为静态点。",
    keywords: "session status badge running waiting idle verifying 状态 徽标 脉冲",
    usageSnippet: `import { SessionStatusBadge } from "@/components/blocks/session/session-status-badge"

<SessionStatusBadge status="running" />
<SessionStatusBadge status="waiting" label="等待你确认" />`,
    render: () => <StatusBadgeDemo />,
  },
  {
    id: "block-today-summary-card",
    group: "L2 · 批量统计组件",
    navTitle: "今日汇总卡",
    title: "今日汇总卡 (Today Summary Card)",
    sourceOrigin: "custom-block",
    registryName: "block-today-summary-card",
    sourcePath: "registry-web/registry/blocks/session/today-summary-card.tsx",
    description:
      "当日 tokens 与成本总量、Top 5 会话排行与占比条，其余会话合并成一行合计，窄栏也能一屏读完。",
    keywords: "today summary card top sessions rank tokens 今日 汇总 排行 占比",
    usageSnippet: `import { TodaySummaryCard } from "@/components/blocks/session/today-summary-card"

<TodaySummaryCard
  dateLabel="12 月 11 日 · 周四"
  tokens={1268650}
  cost={12.68}
  sessionCount={5}
  sessions={todaySessions}
/>`,
    render: () => <TodaySummaryDemo />,
  },
]
