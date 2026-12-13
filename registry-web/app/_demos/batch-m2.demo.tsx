"use client"

import * as React from "react"
import { DatabaseIcon } from "lucide-react"

import { Button } from "@/registry/ui/button"
import { DataEmptyState } from "@/registry/ui/data-empty-state"
import { FreshnessLabel } from "@/registry/ui/freshness-label"
import { InlineError } from "@/registry/ui/inline-error"
import { MetricSkeleton } from "@/registry/ui/metric-skeleton"
import { SectionHeading } from "@/registry/ui/section-heading"

import type { SingleComponentItem } from "./types"

/* ============================================================================
 * 确定性 fixtures（不随时间、不随随机数变化）
 * ============================================================================ */

const SAMPLE_ROWS = [
  "09:12 · claude-sonnet-4.6 · 18,420 tok",
  "09:26 · gpt-5.2 · 32,180 tok",
  "09:41 · gemini-3-pro · 12,940 tok",
]

const FAILURE_DETAIL =
  "upstream 429 · provider=anthropic\nrequest_id=req_8f21c4\nretry_after=42s"

const FRESHNESS_NOW = new Date("2026-03-18T10:00:00Z")

const FRESHNESS_CASES = [
  { id: "fresh", label: "刚读取", takenAt: "2026-03-18T09:57:40Z" },
  { id: "stale", label: "滞后", takenAt: "2026-03-18T09:24:00Z" },
  { id: "expired", label: "超期", takenAt: "2026-03-18T06:12:00Z" },
]

/* ============================================================================
 * 微舞台：每张走廊卡片都能直接点
 * ============================================================================ */

function MetricSkeletonStage() {
  const [compact, setCompact] = React.useState(false)

  return (
    <div className="flex w-full max-w-[260px] flex-col gap-2">
      <MetricSkeleton
        count={compact ? 4 : 2}
        columns={2}
        withDelta={!compact}
        withSparkline={!compact}
        label="正在加载用量指标"
      />
      <Button
        size="xs"
        variant="outline"
        onClick={() => setCompact((value) => !value)}
      >
        {compact ? "显示趋势占位" : "切换紧凑占位"}
      </Button>
    </div>
  )
}

function DataEmptyStateStage({
  variant = "dashed",
  size = "sm",
}: {
  variant?: "dashed" | "solid" | "plain"
  size?: "sm" | "md"
}) {
  const [rows, setRows] = React.useState<string[]>([])

  if (rows.length === 0) {
    return (
      <div className="w-full max-w-[260px]">
        <DataEmptyState
          variant={variant}
          size={size}
          icon={<DatabaseIcon />}
          title="还没有用量记录"
          description="接入一个供应商后，这里会显示最近 30 天的账本。"
          hint="只读本机账本，不上传"
          actions={
            <Button size="xs" onClick={() => setRows(SAMPLE_ROWS)}>
              载入示例
            </Button>
          }
        />
      </div>
    )
  }

  return (
    <div className="flex w-full max-w-[260px] flex-col gap-2">
      <ul className="flex flex-col gap-1.5 rounded-xl border bg-card p-3 text-xs text-muted-foreground">
        {rows.map((row) => (
          <li key={row} className="truncate tabular-nums">
            {row}
          </li>
        ))}
      </ul>
      <Button size="xs" variant="ghost" onClick={() => setRows([])}>
        清空数据
      </Button>
    </div>
  )
}

function InlineErrorStage() {
  const [attempts, setAttempts] = React.useState(0)
  const [resolved, setResolved] = React.useState(false)

  if (resolved) {
    return (
      <div className="flex w-full max-w-[260px] flex-col gap-2 rounded-xl border border-success/25 bg-success/10 p-3">
        <p className="text-xs font-semibold text-foreground">配额窗口已恢复</p>
        <p className="text-xs text-muted-foreground">
          5 小时窗口读数已重新同步。
        </p>
        <Button
          size="xs"
          variant="ghost"
          onClick={() => {
            setResolved(false)
            setAttempts(0)
          }}
        >
          重现错误
        </Button>
      </div>
    )
  }

  return (
    <div className="w-full max-w-[260px]">
      <InlineError
        title="配额窗口读取失败"
        message={
          attempts === 0
            ? "5 小时窗口的读数暂时拿不到，其他指标不受影响。"
            : `已重试 ${attempts} 次仍失败，检查代理或稍后再试。`
        }
        details={FAILURE_DETAIL}
        onRetry={() => {
          if (attempts >= 1) {
            setResolved(true)
            return
          }
          setAttempts((value) => value + 1)
        }}
      />
    </div>
  )
}

function FreshnessStage() {
  return (
    <div className="flex w-full max-w-[260px] flex-col gap-2">
      {FRESHNESS_CASES.map((item) => (
        <div
          key={item.id}
          className="flex items-center justify-between gap-2 rounded-lg border bg-card px-2.5 py-1.5"
        >
          <span className="truncate text-xs text-foreground">
            {item.label}
          </span>
          <FreshnessLabel takenAt={item.takenAt} now={FRESHNESS_NOW} />
        </div>
      ))}
    </div>
  )
}

function SectionHeadingStage() {
  const [count, setCount] = React.useState(1284)

  return (
    <div className="flex w-full max-w-[260px] flex-col gap-3">
      <SectionHeading
        title="今日请求"
        description="按请求账本去重统计"
        count={count}
        actions={
          <Button
            size="xs"
            variant="outline"
            onClick={() => setCount((value) => value + 128)}
          >
            刷新
          </Button>
        }
        divider
      />
      <SectionHeading
        level={4}
        title="按模型"
        count={null}
        description="暂无分模型明细"
      />
    </div>
  )
}

/* ============================================================================
 * 走廊条目
 * ============================================================================ */

export const BATCH_M2_ITEMS: SingleComponentItem[] = [
  {
    id: "single-metric-skeleton",
    title: "指标骨架",
    registryName: "metric-skeleton",
    category: "feedback-display",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/ui/metric-skeleton.tsx",
    description:
      "统计首屏的占位骨架，卡片结构与真实指标一致，数据到达时页面不跳动。",
    keywords: "skeleton loading metric placeholder 骨架 加载 指标 占位",
    usageSnippet: `import { MetricSkeleton } from "@/components/ui/metric-skeleton"

<MetricSkeleton count={4} columns={4} withSparkline />`,
    render: () => <MetricSkeletonStage />,
  },
  {
    id: "single-data-empty-state",
    title: "数据空态",
    registryName: "data-empty-state",
    category: "feedback-display",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/ui/data-empty-state.tsx",
    description:
      "查询成功但没有结果时的统一说辞：原因、下一步、一个可直接点的动作。",
    keywords: "empty state no data placeholder 空态 无数据 占位 引导",
    usageSnippet: `import { DatabaseIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { DataEmptyState } from "@/components/ui/data-empty-state"

<DataEmptyState
  icon={<DatabaseIcon />}
  title="还没有用量记录"
  description="接入供应商后显示最近 30 天账本。"
  actions={<Button size="xs">接入</Button>}
/>`,
    render: () => <DataEmptyStateStage />,
    variants: [
      { id: "dashed", label: "dashed", render: () => <DataEmptyStateStage /> },
      {
        id: "solid",
        label: "solid",
        render: () => <DataEmptyStateStage variant="solid" />,
      },
      {
        id: "plain",
        label: "plain",
        render: () => <DataEmptyStateStage variant="plain" />,
      },
      {
        id: "md",
        label: "md",
        render: () => <DataEmptyStateStage size="md" />,
      },
    ],
  },
  {
    id: "single-inline-error",
    title: "行内错误",
    registryName: "inline-error",
    category: "feedback-display",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/ui/inline-error.tsx",
    description:
      "只影响一块数据的失败提示，带重试与可折叠的原始详情，不打断整页。",
    keywords: "error inline retry details 错误 行内 重试 详情 失败",
    usageSnippet: `import { InlineError } from "@/components/ui/inline-error"

<InlineError
  title="配额窗口读取失败"
  message="其他指标不受影响。"
  details={errorText}
  onRetry={refetch}
  retrying={isFetching}
/>`,
    render: () => <InlineErrorStage />,
  },
  {
    id: "single-freshness-label",
    title: "数据新鲜度",
    registryName: "freshness-label",
    category: "feedback-display",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/ui/freshness-label.tsx",
    description:
      "相对时间加状态点，一眼看出这份统计是刚读到还是已经超期。",
    keywords: "freshness relative time stale 新鲜度 更新时间 超期 滞后",
    usageSnippet: `import { FreshnessLabel } from "@/components/ui/freshness-label"

<FreshnessLabel
  takenAt={snapshot.at}
  staleAfterMinutes={15}
  expiredAfterMinutes={60}
/>`,
    render: () => <FreshnessStage />,
  },
  {
    id: "single-section-heading",
    title: "区块标题",
    registryName: "section-heading",
    category: "feedback-display",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/ui/section-heading.tsx",
    description:
      "统计页每块数据的小标题：说明、计数徽标和右侧操作槽一处对齐。",
    keywords: "section heading title count actions 标题 区块 计数 操作",
    usageSnippet: `import { Button } from "@/components/ui/button"
import { SectionHeading } from "@/components/ui/section-heading"

<SectionHeading
  title="今日请求"
  description="按请求账本去重统计"
  count={1284}
  actions={<Button size="xs">导出</Button>}
/>`,
    render: () => <SectionHeadingStage />,
  },
]
