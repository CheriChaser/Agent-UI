"use client"

import { BookOpenIcon, GiftIcon, HeartIcon } from "lucide-react"

import { Badge } from "@/registry/ui/badge"
import { ScrollArea } from "@/registry/ui/scroll-area"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/ui/tabs"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/registry/ui/tooltip"

type TabsVariant =
  | "default"
  | "line"
  | "solid"
  | "soft"
  | "outline"
  | "sharp"
  | "lifted"
  | "rail"
  | "line-hover"
  | "glide"
  | "expand"

type IconLayout = "beside" | "stack" | "only"
type BadgeLayout = "beside" | "stack"

export interface TabsPreviewSpec {
  id: string
  label: string
  variant?: TabsVariant
  orientation?: "horizontal" | "vertical"
  icons?: IconLayout
  badge?: BadgeLayout
  tip?: boolean
  scroll?: boolean
  transition?: boolean
  listClassName?: string
  triggerClassName?: string
}

const CORE = [
  {
    value: "explore",
    label: "探索",
    count: 8,
    icon: BookOpenIcon,
    body: "发现新的想法和还没看过的材料。",
  },
  {
    value: "favorites",
    label: "收藏",
    count: 3,
    icon: HeartIcon,
    body: "收藏过的文章和片段都在这里。",
  },
  {
    value: "surprise",
    label: "惊喜",
    count: 6,
    icon: GiftIcon,
    body: "每天一条没预料到的线索。",
  },
] as const

const EXTRA = [
  {
    value: "recent",
    label: "最近",
    count: 2,
    icon: BookOpenIcon,
    body: "最近打开的材料排在前面。",
  },
  {
    value: "archive",
    label: "归档",
    count: 4,
    icon: HeartIcon,
    body: "归档之后仍可再找回来。",
  },
  {
    value: "draft",
    label: "草稿",
    count: 1,
    icon: GiftIcon,
    body: "还没发出去的草稿留在这里。",
  },
] as const

export const TABS_PREVIEWS = [
  { id: "01", label: "默认" },
  { id: "02", label: "描边", variant: "solid" },
  { id: "03", label: "图标", icons: "beside" },
  { id: "04", label: "角标", badge: "beside" },
  {
    id: "05",
    label: "上图标",
    icons: "stack",
    listClassName: "h-auto",
    triggerClassName: "h-auto flex-col py-1.5",
  },
  {
    id: "06",
    label: "上角标",
    badge: "stack",
    listClassName: "h-auto",
    triggerClassName: "h-auto flex-col py-1.5",
  },
  { id: "07", label: "仅图标", icons: "only", tip: true },
  { id: "08", label: "柔和", variant: "soft" },
  { id: "09", label: "实心", variant: "solid", listClassName: "border-transparent" },
  { id: "10", label: "线框", variant: "outline" },
  { id: "11", label: "下划线", variant: "line" },
  { id: "12", label: "直角", variant: "sharp" },
  { id: "13", label: "抬起", variant: "lifted" },
  { id: "14", label: "滚动", scroll: true, listClassName: "w-max" },
  { id: "15", label: "纵向", orientation: "vertical" },
  {
    id: "16",
    label: "纵线",
    variant: "line",
    orientation: "vertical",
    listClassName: "rounded-none border-r p-0",
  },
  { id: "17", label: "纵柔和", variant: "soft", orientation: "vertical" },
  { id: "18", label: "纵实心", variant: "solid", orientation: "vertical" },
  { id: "19", label: "纵直角", variant: "sharp", orientation: "vertical" },
  { id: "20", label: "导轨", variant: "rail", orientation: "vertical" },
  { id: "21", label: "纵提示", icons: "only", tip: true, orientation: "vertical" },
  { id: "22", label: "纵图标", icons: "beside", orientation: "vertical" },
  { id: "23", label: "纵角标", badge: "beside", orientation: "vertical" },
  { id: "24", label: "纵线框", variant: "outline", orientation: "vertical" },
  { id: "25", label: "悬停", variant: "solid" },
  { id: "26", label: "线悬停", variant: "line-hover" },
  { id: "27", label: "过渡", transition: true },
  { id: "28", label: "展开", variant: "expand", icons: "beside" },
  { id: "29", label: "滑条", variant: "glide" },
] as const satisfies readonly TabsPreviewSpec[]

type TabItem = (typeof CORE)[number] | (typeof EXTRA)[number]

function Count({ value }: { value: number }) {
  return <Badge className="h-5 min-w-5 px-1 tabular-nums">{value}</Badge>
}

function TriggerBody({
  preview,
  item,
}: {
  preview: TabsPreviewSpec
  item: TabItem
}) {
  const Icon = item.icon
  const badge = preview.badge ? <Count value={item.count} /> : null
  return (
    <>
      {preview.badge === "stack" ? badge : null}
      {preview.icons ? <Icon /> : null}
      {preview.icons === "only" ? null : item.label}
      {preview.badge === "beside" ? badge : null}
    </>
  )
}

export function TabsPreviewStage({ preview }: { preview: TabsPreviewSpec }) {
  const items: readonly TabItem[] = preview.scroll ? [...CORE, ...EXTRA] : CORE
  const orientation = preview.orientation ?? "horizontal"
  const triggers = items.map((item) => {
    const trigger = (
      <TabsTrigger
        value={item.value}
        aria-label={preview.icons === "only" ? item.label : undefined}
        className={preview.triggerClassName}
      >
        <TriggerBody preview={preview} item={item} />
      </TabsTrigger>
    )
    if (!preview.tip) {
      return (
        <span key={item.value} className="contents">
          {trigger}
        </span>
      )
    }
    return (
      <Tooltip key={item.value}>
        <TooltipTrigger asChild>{trigger}</TooltipTrigger>
        <TooltipContent side={orientation === "vertical" ? "right" : "top"}>
          {item.label}
        </TooltipContent>
      </Tooltip>
    )
  })

  const tabs = (
    <Tabs
      defaultValue="explore"
      orientation={orientation}
      transition={preview.transition}
      className={
        orientation === "vertical" ? "w-full max-w-[240px]" : "w-full max-w-[220px]"
      }
    >
      {preview.scroll ? (
        <ScrollArea orientation="horizontal" className="w-full">
          <TabsList variant={preview.variant} className={preview.listClassName}>
            {triggers}
          </TabsList>
        </ScrollArea>
      ) : (
        <TabsList variant={preview.variant} className={preview.listClassName}>
          {triggers}
        </TabsList>
      )}
      {items.map((item) => (
        <TabsContent key={item.value} value={item.value}>
          <p className="text-xs text-muted-foreground">{item.body}</p>
        </TabsContent>
      ))}
    </Tabs>
  )

  if (!preview.tip) return tabs
  return <TooltipProvider delayDuration={200}>{tabs}</TooltipProvider>
}
