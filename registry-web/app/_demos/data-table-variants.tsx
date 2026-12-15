"use client"

import { ArchiveIcon, PencilIcon, Trash2Icon } from "lucide-react"

import type { ComponentPreviewVariant } from "@/app/_demos/types"
import { Avatar, AvatarFallback } from "@/registry/ui/avatar"
import { Badge } from "@/registry/ui/badge"
import { Button } from "@/registry/ui/button"
import {
  DataTable,
  dataTableVariants,
  type DataTableColumn,
  type DataTableVariant,
} from "@/registry/ui/data-table"

type Plan = "旗舰" | "标准" | "试用"

interface Customer {
  id: string
  name: string
  owner: string
  email: string
  seats: number
  region: string
  plan: Plan
  renewed: string
}

const CUSTOMERS: Customer[] = [
  { id: "n1", name: "北岸实验室", owner: "林夏", email: "linxia@example.com", seats: 38, region: "上海", plan: "旗舰", renewed: "03-12" },
  { id: "n2", name: "南湾制造", owner: "周衡", email: "zhouheng@example.com", seats: 12, region: "深圳", plan: "标准", renewed: "11-02" },
  { id: "n3", name: "海岸零售", owner: "江澄", email: "jiangcheng@example.com", seats: 6, region: "厦门", plan: "试用", renewed: "12-01" },
  { id: "n4", name: "西岭能源", owner: "宋宁", email: "songning@example.com", seats: 24, region: "成都", plan: "旗舰", renewed: "07-19" },
  { id: "n5", name: "东港物流", owner: "何清", email: "heqing@example.com", seats: 17, region: "青岛", plan: "标准", renewed: "04-28" },
  { id: "n6", name: "云栖设计", owner: "许安", email: "xuan@example.com", seats: 9, region: "杭州", plan: "试用", renewed: "09-14" },
  { id: "n7", name: "青田农业", owner: "马岚", email: "malan@example.com", seats: 4, region: "合肥", plan: "标准", renewed: "02-06" },
  { id: "n8", name: "星洲半导体", owner: "陈予", email: "chenyu@example.com", seats: 51, region: "苏州", plan: "旗舰", renewed: "08-30" },
  { id: "n9", name: "北麓矿业", owner: "韩朔", email: "hanshuo@example.com", seats: 15, region: "太原", plan: "标准", renewed: "05-21" },
  { id: "n10", name: "海湾航材", owner: "沈知", email: "shenzhi@example.com", seats: 29, region: "大连", plan: "旗舰", renewed: "10-08" },
]

const VARIANT_LABELS = {
  plain: "01 默认",
  bordered: "02 外框",
  rounded: "03 圆角",
  ruled: "04 竖线",
  borderless: "05 无线",
  striped: "06 隔行",
  "striped-columns": "07 隔列",
  marked: "08 高亮",
  scroll: "09 滚动",
  "sticky-header": "10 表头",
  "sticky-column": "11 首列",
  record: "12 竖表",
  people: "13 头像",
  paged: "14 分页",
  selectable: "15 多选",
  actions: "16 操作",
} satisfies Record<DataTableVariant, string>

const baseColumns: DataTableColumn<Customer>[] = [
  { key: "name", header: "客户", value: (row) => row.name, cell: (row) => row.name },
  { key: "owner", header: "负责人", value: (row) => row.owner, cell: (row) => row.owner },
  {
    key: "seats",
    header: "席位",
    align: "right",
    value: (row) => row.seats,
    cell: (row) => row.seats,
  },
]

const wideColumns: DataTableColumn<Customer>[] = [
  { key: "name", header: "客户", value: (row) => row.name, cell: (row) => row.name },
  { key: "owner", header: "负责人", value: (row) => row.owner, cell: (row) => row.owner },
  { key: "region", header: "地区", value: (row) => row.region, cell: (row) => row.region },
  { key: "plan", header: "方案", value: (row) => row.plan, cell: (row) => row.plan },
  { key: "renewed", header: "续约", value: (row) => row.renewed, cell: (row) => row.renewed },
  {
    key: "seats",
    header: "席位",
    align: "right",
    value: (row) => row.seats,
    cell: (row) => row.seats,
  },
]

const personColumn: DataTableColumn<Customer> = {
  key: "name",
  header: "客户",
  value: (row) => `${row.name} ${row.owner} ${row.email}`,
  cell: (row) => <PersonCell row={row} />,
}

const identityColumns: DataTableColumn<Customer>[] = [
  personColumn,
  { key: "plan", header: "方案", value: (row) => row.plan, cell: (row) => <PlanBadge plan={row.plan} /> },
]

const personColumns: DataTableColumn<Customer>[] = [
  ...identityColumns,
  {
    key: "seats",
    header: "席位",
    align: "right",
    value: (row) => row.seats,
    cell: (row) => row.seats,
  },
]

function columnsFor(variant: DataTableVariant): DataTableColumn<Customer>[] {
  switch (variant) {
    case "sticky-column":
      return wideColumns
    case "people":
      return personColumns
    case "actions":
      return [personColumn]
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
    case "record":
    case "paged":
    case "selectable":
      return baseColumns
    default: {
      const unreachable: never = variant
      return unreachable
    }
  }
}

function rowsFor(variant: DataTableVariant): Customer[] {
  switch (variant) {
    case "record":
      return CUSTOMERS.slice(0, 1)
    case "scroll":
    case "sticky-header":
    case "paged":
      return CUSTOMERS
    case "plain":
    case "bordered":
    case "rounded":
    case "ruled":
    case "borderless":
    case "striped":
    case "striped-columns":
    case "marked":
    case "sticky-column":
    case "people":
    case "selectable":
    case "actions":
      return CUSTOMERS.slice(0, 4)
    default: {
      const unreachable: never = variant
      return unreachable
    }
  }
}

function PlanBadge({ plan }: { plan: Plan }) {
  switch (plan) {
    case "旗舰":
      return <Badge>旗舰</Badge>
    case "标准":
      return <Badge variant="secondary">标准</Badge>
    case "试用":
      return <Badge variant="outline">试用</Badge>
    default: {
      const unreachable: never = plan
      return unreachable
    }
  }
}

function PersonCell({ row }: { row: Customer }) {
  return (
    <span className="flex min-w-0 items-center gap-2">
      <Avatar size="sm">
        <AvatarFallback>{row.owner.slice(0, 1)}</AvatarFallback>
      </Avatar>
      <span className="w-20 min-w-0">
        <span className="block truncate font-medium">{row.name}</span>
        <span className="block truncate text-xs text-muted-foreground">{row.email}</span>
      </span>
    </span>
  )
}

function RowActions({ row }: { row: Customer }) {
  return (
    <span className="flex justify-end gap-0.5">
      <Button type="button" variant="ghost" size="icon-xs" aria-label={`编辑${row.name}`}>
        <PencilIcon />
      </Button>
      <Button type="button" variant="ghost" size="icon-xs" aria-label={`归档${row.name}`}>
        <ArchiveIcon />
      </Button>
      <Button type="button" variant="ghost" size="icon-xs" aria-label={`删除${row.name}`}>
        <Trash2Icon />
      </Button>
    </span>
  )
}

export function DataTablePreview({ variant }: { variant?: DataTableVariant }) {
  if (!variant) {
    return (
      <DataTable
        className="w-full"
        caption="客户"
        rows={CUSTOMERS.slice(0, 4)}
        columns={baseColumns}
      />
    )
  }

  const withSelection = variant === "selectable" || variant === "actions"
  return (
    <DataTable
      className="w-full"
      caption="客户"
      variant={variant}
      rows={rowsFor(variant)}
      columns={columnsFor(variant)}
      selectable={withSelection}
      markedRowId={variant === "marked" ? "n2" : undefined}
      defaultSelected={withSelection ? ["n2"] : undefined}
      pageSize={3}
      rowActions={variant === "actions" ? (row) => <RowActions row={row} /> : undefined}
    />
  )
}

export const dataTablePreviewVariants: readonly ComponentPreviewVariant[] =
  dataTableVariants.map((variant) => ({
    id: variant,
    label: VARIANT_LABELS[variant],
    render: () => <DataTablePreview variant={variant} />,
  }))
