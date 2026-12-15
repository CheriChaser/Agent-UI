"use client"

import * as React from "react"
import {
  AlertTriangleIcon,
  BotIcon,
  CheckCircle2Icon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CopyIcon,
  FileCode2Icon,
  FileSpreadsheetIcon,
  FolderGit2Icon,
  InboxIcon,
  InfoIcon,
  PencilIcon,
  KeyRoundIcon,
  MinusIcon,
  MoreHorizontalIcon,
  PanelLeftIcon,
  PlayIcon,
  PlusIcon,
  SearchIcon,
  Settings2Icon,
  SparklesIcon,
  TerminalIcon,
  Trash2Icon,
  TrendingUpIcon,
  XIcon,
  ZapIcon,
} from "lucide-react"

import { Chip } from "@/registry/ui/chip"
import { ComboBox, ComboBoxItem } from "@/registry/ui/combobox"
import {
  CommandPalette,
  CommandPaletteItem,
  CommandPaletteSection,
} from "@/registry/ui/command-palette"
import {
  ContextMenu,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuSubmenu,
  ContextMenuTrigger,
} from "@/registry/ui/context-menu"
import { InputOtp } from "@/registry/ui/input-otp"
import { AccountSwitcher } from "@/registry/ui/account-switcher"
import { Masonry } from "@/registry/ui/masonry"
import { Step, Stepper } from "@/registry/ui/stepper"
import { StageStepper } from "@/registry/ui/stage-stepper"
import { Steps, type StepItem } from "@/registry/ui/steps"
import { TokenInput, type TokenInputValue } from "@/registry/ui/token-input"
import { ConnectAppDialog } from "@/registry/ui/connect-app-dialog"
import { DataTable } from "@/registry/ui/data-table"
import { MemoryIndex } from "@/registry/ui/memory-index"
import { ThemePanel } from "@/registry/ui/theme-panel"
import { UserMenu } from "@/registry/ui/user-menu"
import { Dither } from "@/registry/motion/backgrounds/dither"
import { AsciiCloudSea } from "@/registry/motion/backgrounds/ascii-cloud-sea"
import { SideRays } from "@/registry/motion/backgrounds/side-rays"
import { SpotlightCard } from "@/registry/motion/surfaces/spotlight-card"
import { StarBorder } from "@/registry/motion/surfaces/star-border"
import { AgentTaskList } from "@/registry/motion/text/agent-task-list"
import {
  AgentThinking,
  type AgentThinkingVariant,
} from "@/registry/motion/text/agent-thinking"
import { CountUp } from "@/registry/motion/text/count-up"
import { TrendSparkline } from "@/registry/motion/surfaces/trend-sparkline"
import { ApprovalPanel } from "@/registry/ui/approval-panel"
import { QuestionPanel } from "@/registry/ui/question-panel"
import { QueueDock } from "@/registry/ui/queue-dock"
import { ThreadNotice } from "@/registry/ui/thread-notice"
import { TurnTrigger } from "@/registry/ui/turn-trigger"
import { TodoStrip } from "@/registry/ui/todo-strip"
import { TurnRail } from "@/registry/ui/turn-rail"
import {
  ToolCallCard,
  type ToolCallStatus,
} from "@/registry/ui/tool-call-card"
import {
  AttachmentPreviewFrame,
  CarouselFrame,
  FileTreeFrame,
  ScrollFrame,
} from "@/app/_demos/studio-ports.demo"
import { TurnDeliverableCard } from "@/registry/ui/deliverable-card"
import { Alert, AlertDescription, AlertTitle } from "@/registry/ui/alert"
import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from "@/registry/ui/attachment"
import { Avatar, AvatarFallback } from "@/registry/ui/avatar"
import { AnchorBadge } from "@/registry/ui/anchor-badge"
import { Badge } from "@/registry/ui/badge"
import { Bubble, BubbleContent } from "@/registry/ui/bubble"
import { BranchedMenu, DEFAULT_ITEMS } from "@/registry/ui/branched-menu"
import { FileUpload } from "@/registry/ui/file-upload"
import { SocialButton } from "@/registry/ui/social-button"
import { Button } from "@/registry/ui/button"
import {
  ButtonGroup,
  ButtonGroupSeparator,
} from "@/registry/ui/button-group"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/registry/ui/card"
import { Checkbox } from "@/registry/ui/checkbox"
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "@/registry/ui/code-block"
import { MarkdownView } from "@/registry/ui/markdown-view"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/registry/ui/collapsible"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/registry/ui/dropdown-menu"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/registry/ui/empty"
import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@/registry/ui/field"
import { Input } from "@/registry/ui/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/registry/ui/input-group"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/registry/ui/item"
import { Kbd, KbdGroup } from "@/registry/ui/kbd"
import { Label } from "@/registry/ui/label"
import { Marker, MarkerContent, MarkerIcon } from "@/registry/ui/marker"
import {
  Message,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  MessageHeader,
} from "@/registry/ui/message"
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerViewport,
} from "@/registry/ui/message-scroller"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
} from "@/registry/ui/pagination"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/registry/ui/popover"
import { Progress } from "@/registry/ui/progress"
import { RadioGroup, RadioGroupItem } from "@/registry/ui/radio-group"
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/registry/ui/resizable"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/registry/ui/select"
import { Separator } from "@/registry/ui/separator"
import { Breadcrumb, BreadcrumbItem } from "@/registry/ui/breadcrumb"
import { PillTab, PillTabList } from "@/registry/ui/pill-tab"
import {
  UnderlineMenu,
  UnderlineMenuBar,
  UnderlineMenuContent,
  UnderlineMenuItem,
  UnderlineMenuSeparator,
  UnderlineMenuTrigger,
  UnderlineTab,
  UnderlineTabList,
  UnderlineTabPanel,
  UnderlineTabs,
} from "@/registry/ui/underline-tabs"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/registry/ui/sheet"
import { Skeleton } from "@/registry/ui/skeleton"
import { Slider } from "@/registry/ui/slider"
import { Spinner } from "@/registry/ui/spinner"
import { Switch } from "@/registry/ui/switch"
import { TabsPreviewStage, TABS_PREVIEWS } from "@/app/_demos/tabs-variants"
import { Textarea } from "@/registry/ui/textarea"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/registry/ui/tooltip"
import { LITERATURE_CITATION_ITEMS } from "./literature-citation-stages"
import { RESEARCH_CANVAS_SINGLE_ITEMS } from "./research-canvas-singles"
import type { SingleComponentItem } from "./types"

/* ============================================================================
 * 内部有状态微舞台组件（让一行 4 列的每张小卡片都可直接点击交互！）
 * ============================================================================ */

function AttachmentFrame({
  state = "done",
  size = "default",
  orientation = "horizontal",
}: {
  state?: "idle" | "uploading" | "processing" | "error" | "done"
  size?: "default" | "sm" | "xs"
  orientation?: "horizontal" | "vertical"
}) {
  return (
    <Attachment state={state} size={size} orientation={orientation}>
      <AttachmentMedia>
        <FileSpreadsheetIcon />
      </AttachmentMedia>
      <AttachmentContent>
        <AttachmentTitle>retention-q4.csv</AttachmentTitle>
        <AttachmentDescription>128 KB · 数据表</AttachmentDescription>
      </AttachmentContent>
    </Attachment>
  )
}

function CodeBlockFrame({
  tone = "default",
  size = "default",
}: {
  tone?: "default" | "destructive"
  size?: "default" | "sm"
}) {
  return (
    <CodeBlock
      variant={tone}
      size={size}
      className="w-full max-w-[265px] text-[11px]"
    >
      <CodeBlockHeader className="px-2.5 py-1.5">
        <CodeBlockTitle className="text-[11px]">
          <FileCode2Icon className="size-3.5" />
          tokens.css
        </CodeBlockTitle>
        <CodeBlockActions>
          <CodeBlockCopyButton value="--glow: oklch(0.585 0.233 277);" />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent lineNumbers startLine={8}>
        <CodeBlockLine variant="removed">- color: #7c3aed;</CodeBlockLine>
        <CodeBlockLine variant="added">+ color: var(--glow);</CodeBlockLine>
      </CodeBlockContent>
    </CodeBlock>
  )
}

function AlertToastMicro({
  tone = "default",
}: {
  tone?: "default" | "destructive"
}) {
  const [dismissed, setDismissed] = React.useState(false)
  if (dismissed) {
    return (
      <Button
        variant="outline"
        size="xs"
        onClick={() => setDismissed(false)}
      >
        重新触发状态通知
      </Button>
    )
  }
  return (
    <Alert
      variant={tone}
      className="relative flex w-full max-w-[270px] items-start gap-3 rounded-2xl px-4 py-3 shadow-xs"
    >
      <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-success/15 text-success">
        <CheckCircle2Icon className="size-4" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex items-center gap-1.5">
          <AlertTitle className="text-xs font-semibold">部署完成</AlertTitle>
          <span className="text-[11px] text-muted-foreground">2m ago</span>
        </div>
        <AlertDescription className="text-xs">
          agent-hub.dev 已上线。
        </AlertDescription>
      </div>
      <Button
        variant="ghost"
        size="icon-xs"
        aria-label="关闭通知"
        className="-mt-0.5 -mr-1 text-muted-foreground"
        onClick={() => setDismissed(true)}
      >
        <XIcon className="size-3.5" />
      </Button>
    </Alert>
  )
}

function StepperInputGroupMicro() {
  const [seats, setSeats] = React.useState(5)
  const [discount, setDiscount] = React.useState(10)

  return (
    <div className="flex w-full max-w-[250px] flex-col gap-2.5">
      <div className="flex flex-col gap-1">
        <span className="text-xs font-medium text-foreground">Seats</span>
        <InputGroup className="h-9 rounded-xl bg-muted/45">
          <InputGroupInput
            readOnly
            value={String(seats)}
            aria-label="席位数"
            className="text-xs font-medium tabular-nums"
          />
          <InputGroupAddon align="inline-end" className="gap-1">
            <InputGroupButton
              size="icon-xs"
              aria-label="减少席位"
              onClick={() => setSeats((v) => Math.max(1, v - 1))}
            >
              <MinusIcon className="size-3.5" />
            </InputGroupButton>
            <InputGroupButton
              size="icon-xs"
              variant="secondary"
              aria-label="增加席位"
              onClick={() => setSeats((v) => Math.min(99, v + 1))}
            >
              <PlusIcon className="size-3.5" />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </div>

      <div className="flex flex-col gap-1">
        <span className="text-xs font-medium text-foreground">Discount</span>
        <InputGroup className="h-9 rounded-xl bg-muted/45">
          <InputGroupInput
            readOnly
            value={`${discount}%`}
            aria-label="折扣比例"
            className="text-xs font-medium tabular-nums"
          />
          <InputGroupAddon align="inline-end" className="gap-1">
            <InputGroupButton
              size="icon-xs"
              aria-label="降低折扣"
              onClick={() => setDiscount((v) => Math.max(0, v - 5))}
            >
              <MinusIcon className="size-3.5" />
            </InputGroupButton>
            <InputGroupButton
              size="icon-xs"
              aria-label="提高折扣"
              onClick={() => setDiscount((v) => Math.min(50, v + 5))}
            >
              <PlusIcon className="size-3.5" />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </div>
    </div>
  )
}

function PaginationMicro() {
  const [page, setPage] = React.useState(3)
  return (
    <Pagination>
      <PaginationContent className="gap-0.5">
        <PaginationItem>
          <PaginationLink
            href="#prev"
            size="xs"
            className="gap-1 px-2 text-xs"
            onClick={(e) => {
              e.preventDefault()
              setPage((p) => Math.max(1, p - 1))
            }}
          >
            <ChevronLeftIcon className="size-3.5" />
            <span>上一步</span>
          </PaginationLink>
        </PaginationItem>
        {[1, 2, 3, 4].map((n) => (
          <PaginationItem key={n}>
            <PaginationLink
              href={`#p-${n}`}
              size="icon-xs"
              isActive={page === n}
              className="font-mono text-xs tabular-nums"
              onClick={(e) => {
                e.preventDefault()
                setPage(n)
              }}
            >
              {n}
            </PaginationLink>
          </PaginationItem>
        ))}
        <PaginationItem>
          <PaginationLink
            href="#next"
            size="xs"
            className="gap-1 px-2 text-xs"
            onClick={(e) => {
              e.preventDefault()
              setPage((p) => Math.min(4, p + 1))
            }}
          >
            <span>下一步</span>
            <ChevronRightIcon className="size-3.5" />
          </PaginationLink>
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}

function PopoverMicro() {
  return (
    <div className="flex w-full max-w-[260px] flex-col items-center gap-2.5">
      <div className="relative w-full rounded-2xl border bg-popover p-3.5 text-popover-foreground shadow-xs">
        <div className="text-xs font-semibold">上下文缓存命中率</div>
        <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
          过去 12 小时多轮对话复用 System Prompt 前缀节省的推理开销占比。
        </p>
      </div>
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" size="xs" className="rounded-lg shadow-2xs">
            <InfoIcon className="size-3.5" />
            <span>Details</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-64 text-xs">
          <PopoverHeader>
            <PopoverTitle>实时缓存详情</PopoverTitle>
            <PopoverDescription>
              当前命中率 <strong className="text-foreground tabular-nums">94.2%</strong>，单轮延迟降低 280ms。
            </PopoverDescription>
          </PopoverHeader>
        </PopoverContent>
      </Popover>
    </div>
  )
}

function ProgressMicro() {
  const [val, setVal] = React.useState(64)
  return (
    <div
      onClick={() => setVal((v) => (v >= 92 ? 36 : v + 28))}
      title="点击切换进度数值"
      className="flex w-full max-w-[250px] cursor-pointer flex-col gap-3"
    >
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-foreground">Uploading</span>
          <span className="font-mono text-muted-foreground tabular-nums">
            {val}%
          </span>
        </div>
        <Progress value={val} />
      </div>
      <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <div className="h-full w-1/3 rounded-full bg-glow" />
      </div>
      <div className="flex items-center gap-3 pt-0.5 text-primary">
        <Spinner className="size-4 text-muted-foreground" />
        <Spinner className="size-4 text-primary" />
        <Spinner className="size-4 text-glow" />
      </div>
    </div>
  )
}

function RadioGroupMicro() {
  const [cycle, setCycle] = React.useState("weekly")
  return (
    <RadioGroup
      value={cycle}
      onValueChange={setCycle}
      className="gap-2.5"
    >
      {[
        { val: "weekly", label: "每周巡检" },
        { val: "monthly", label: "每月归档" },
        { val: "yearly", label: "每年审计" },
      ].map((opt) => (
        <div key={opt.val} className="flex items-center gap-2.5">
          <RadioGroupItem value={opt.val} id={`rg-${opt.val}`} />
          <Label htmlFor={`rg-${opt.val}`} className="cursor-pointer text-xs">
            {opt.label}
          </Label>
        </div>
      ))}
    </RadioGroup>
  )
}

function AgentThinkingMicro() {
  const variants: AgentThinkingVariant[] = ["wave", "spin", "stars", "infinity"]
  const [idx, setIdx] = React.useState(0)
  const current = variants[idx]

  return (
    <div className="flex w-full max-w-[260px] flex-col items-center gap-3">
      <div className="flex w-full items-center justify-center rounded-2xl border bg-background px-3.5 py-3 shadow-2xs">
        <AgentThinking
          key={current}
          variant={current}
          tone="accent"
          label="正在规划子任务图"
        />
      </div>
      <div className="flex items-center gap-1">
        {variants.map((v, i) => (
          <Button
            key={v}
            variant={idx === i ? "secondary" : "ghost"}
            size="xs"
            className="h-6 px-2 font-mono text-[11px]"
            onClick={() => setIdx(i)}
          >
            {v}
          </Button>
        ))}
      </div>
    </div>
  )
}

function CountUpMicro() {
  const [flip, setFlip] = React.useState(false)
  return (
    <div className="flex flex-col items-center gap-2.5">
      <div className="flex items-baseline gap-1.5 text-3xl font-semibold tracking-tight text-foreground">
        <CountUp
          key={String(flip)}
          value={flip ? 99.4 : 96.8}
          decimals={1}
          suffix="%"
        />
      </div>
      <Button
        variant="outline"
        size="xs"
        onClick={() => setFlip((f) => !f)}
      >
        <PlayIcon className="size-3" />
        <span>重播滚动</span>
      </Button>
    </div>
  )
}

function TrendSparklineMicro() {
  const [rising, setRising] = React.useState(true)
  const values = rising
    ? [18, 24, 21, 30, 27, 36, 33, 42, 39, 48, 44, 53]
    : [53, 46, 49, 41, 44, 36, 39, 31, 34, 26, 29, 22]

  return (
    <div className="flex w-full max-w-[240px] flex-col gap-2">
      <div className="rounded-xl border bg-background p-3">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-xs text-muted-foreground">近 14 天 Token</span>
          <span className="text-sm font-semibold text-foreground tabular-nums">
            {rising ? "1.28M" : "0.96M"}
          </span>
        </div>
        <TrendSparkline
          values={values}
          height={36}
          className="mt-2"
          label="近 14 天 Token 趋势"
        />
      </div>
      <Button
        variant="outline"
        size="xs"
        onClick={() => setRising((value) => !value)}
      >
        切换走势
      </Button>
    </div>
  )
}

function SwitchMicro() {
  const [s1, setS1] = React.useState(true)
  const [s2, setS2] = React.useState(false)
  return (
    <div className="flex w-full max-w-[240px] flex-col gap-3 rounded-2xl border bg-background p-3.5">
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor="sw-web" className="cursor-pointer text-xs">
          联网实时检索
        </Label>
        <Switch id="sw-web" checked={s1} onCheckedChange={setS1} />
      </div>
      <Separator />
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor="sw-safe" className="cursor-pointer text-xs text-muted-foreground">
          高危命令自动放行
        </Label>
        <Switch id="sw-safe" size="sm" checked={s2} onCheckedChange={setS2} />
      </div>
    </div>
  )
}

function SliderMicro() {
  const [temp, setTemp] = React.useState([0.7])
  return (
    <div className="flex w-full max-w-[240px] flex-col gap-3 rounded-2xl border bg-background p-4">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium">Temperature</span>
        <span className="font-mono text-muted-foreground tabular-nums">
          {temp[0].toFixed(2)}
        </span>
      </div>
      <Slider
        value={temp}
        onValueChange={setTemp}
        min={0}
        max={1}
        step={0.05}
      />
    </div>
  )
}

function CheckboxMicro() {
  const [c1, setC1] = React.useState(true)
  const [c2, setC2] = React.useState(true)
  const [c3, setC3] = React.useState(false)
  return (
    <div className="flex flex-col gap-2.5">
      <label className="flex cursor-pointer items-center gap-2.5 text-xs">
        <Checkbox checked={c1} onCheckedChange={(v) => setC1(!!v)} />
        <span>读取工作区代码文件</span>
      </label>
      <label className="flex cursor-pointer items-center gap-2.5 text-xs">
        <Checkbox checked={c2} onCheckedChange={(v) => setC2(!!v)} />
        <span>运行只读类型检查</span>
      </label>
      <label className="flex cursor-pointer items-center gap-2.5 text-xs text-muted-foreground">
        <Checkbox checked={c3} onCheckedChange={(v) => setC3(!!v)} />
        <span>允许写入生产数据库</span>
      </label>
    </div>
  )
}

function BreadcrumbMicro() {
  const [page, setPage] = React.useState("会话设置")
  const crumbs = [
    { label: "工作区", icon: FolderGit2Icon, inert: true },
    { label: "智能体" },
    { label: "会话设置" },
  ] as const
  return (
    <Breadcrumb className="max-w-[240px]">
      {crumbs.map((crumb) => (
        <BreadcrumbItem
          key={crumb.label}
          icon={"icon" in crumb ? crumb.icon : undefined}
          current={crumb.label === page}
          onClick={"inert" in crumb ? undefined : () => setPage(crumb.label)}
        >
          {crumb.label}
        </BreadcrumbItem>
      ))}
    </Breadcrumb>
  )
}

function PillTabMicro() {
  const [panel, setPanel] = React.useState("changes")
  const [scope, setScope] = React.useState("all")
  return (
    <div className="flex w-full max-w-[240px] flex-col items-start gap-3">
      <PillTabList aria-label="面板">
        <PillTab
          variant="blue"
          icon={FileCode2Icon}
          isSelected={panel === "changes"}
          onSelect={() => setPanel("changes")}
        >
          变更
        </PillTab>
        <PillTab
          variant="blue"
          icon={TerminalIcon}
          isSelected={panel === "browser"}
          onSelect={() => setPanel("browser")}
        >
          浏览器
        </PillTab>
      </PillTabList>
      <PillTabList aria-label="范围">
        <PillTab variant="gray" isSelected={scope === "all"} onSelect={() => setScope("all")}>
          全部
        </PillTab>
        <PillTab variant="gray" isSelected={scope === "mine"} onSelect={() => setScope("mine")}>
          我的
        </PillTab>
        <PillTab variant="gray" isSelected={scope === "shared"} onSelect={() => setScope("shared")}>
          共享
        </PillTab>
      </PillTabList>
    </div>
  )
}

function UnderlineTabsMicro() {
  return (
    <UnderlineTabs className="w-full max-w-[240px]">
      <UnderlineTabList aria-label="面板">
        <UnderlineTab id="changes" count={12}>
          变更
        </UnderlineTab>
        <UnderlineTab id="logs" count={3}>
          终端
        </UnderlineTab>
        <UnderlineTab id="meta">耗时</UnderlineTab>
      </UnderlineTabList>
      <UnderlineTabPanel id="changes" className="text-xs text-muted-foreground">
        12 个文件通过审计
      </UnderlineTabPanel>
      <UnderlineTabPanel id="logs" className="text-xs text-muted-foreground">
        终端空闲
      </UnderlineTabPanel>
      <UnderlineTabPanel id="meta" className="text-xs tabular-nums">
        首字延迟 290ms
      </UnderlineTabPanel>
    </UnderlineTabs>
  )
}

function UnderlineMenuMicro() {
  const [notice, setNotice] = React.useState("点开一条菜单")
  return (
    <div className="flex w-full max-w-[280px] flex-col gap-3">
      <UnderlineMenuBar aria-label="笔记菜单">
        <UnderlineMenu>
          <UnderlineMenuTrigger>笔记</UnderlineMenuTrigger>
          <UnderlineMenuContent>
            <UnderlineMenuItem shortcut="⌘N" onSelect={() => setNotice("已新建笔记")}>
              新建笔记
            </UnderlineMenuItem>
            <UnderlineMenuItem shortcut="⌘O" onSelect={() => setNotice("已打开笔记")}>
              打开笔记
            </UnderlineMenuItem>
            <UnderlineMenuItem disabled>最近笔记</UnderlineMenuItem>
            <UnderlineMenuSeparator />
            <UnderlineMenuItem shortcut="⌘S" onSelect={() => setNotice("已保存")}>
              保存
            </UnderlineMenuItem>
            <UnderlineMenuItem shortcut="⌘E" onSelect={() => setNotice("已导出")}>
              导出
            </UnderlineMenuItem>
          </UnderlineMenuContent>
        </UnderlineMenu>
        <UnderlineMenu>
          <UnderlineMenuTrigger>编辑</UnderlineMenuTrigger>
          <UnderlineMenuContent>
            <UnderlineMenuItem shortcut="⌘Z" onSelect={() => setNotice("已撤销")}>
              撤销
            </UnderlineMenuItem>
            <UnderlineMenuItem shortcut="⇧⌘Z" onSelect={() => setNotice("已重做")}>
              重做
            </UnderlineMenuItem>
            <UnderlineMenuSeparator />
            <UnderlineMenuItem onSelect={() => setNotice("已剪切")}>剪切</UnderlineMenuItem>
            <UnderlineMenuItem onSelect={() => setNotice("已复制")}>复制</UnderlineMenuItem>
            <UnderlineMenuItem onSelect={() => setNotice("已粘贴")}>粘贴</UnderlineMenuItem>
            <UnderlineMenuSeparator />
            <UnderlineMenuItem onSelect={() => setNotice("查找")}>查找</UnderlineMenuItem>
          </UnderlineMenuContent>
        </UnderlineMenu>
        <UnderlineMenu>
          <UnderlineMenuTrigger>查看</UnderlineMenuTrigger>
          <UnderlineMenuContent>
            <UnderlineMenuItem onSelect={() => setNotice("已放大")}>放大</UnderlineMenuItem>
            <UnderlineMenuItem onSelect={() => setNotice("已缩小")}>缩小</UnderlineMenuItem>
            <UnderlineMenuSeparator />
            <UnderlineMenuItem onSelect={() => setNotice("已进入全屏")}>全屏</UnderlineMenuItem>
          </UnderlineMenuContent>
        </UnderlineMenu>
      </UnderlineMenuBar>
      <p className="text-xs text-muted-foreground">{notice}</p>
    </div>
  )
}

function CollapsibleMicro() {
  const [open, setOpen] = React.useState(true)
  return (
    <Collapsible
      open={open}
      onOpenChange={setOpen}
      className="w-full max-w-[250px] rounded-2xl border bg-background p-3"
    >
      <CollapsibleTrigger asChild>
        <button
          type="button"
          className="flex w-full items-center justify-between text-xs font-medium"
        >
          <span>已挂载 2 个工具参数</span>
          <ChevronDownIcon
            className={`size-3.5 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`}
          />
        </button>
      </CollapsibleTrigger>
      <CollapsibleContent className="mt-2 flex flex-col gap-1 border-t pt-2 font-mono text-[11px] text-muted-foreground">
        <div>timeoutMs: 15000</div>
        <div>sandbox: &quot;read-only&quot;</div>
      </CollapsibleContent>
    </Collapsible>
  )
}

function AgentTaskListMicro() {
  const [replayKey, setReplayKey] = React.useState(0)
  return (
    <div className="flex w-full max-w-[265px] flex-col gap-2">
      <div className="rounded-2xl border bg-background p-3 shadow-2xs">
        <AgentTaskList
          key={replayKey}
          stepInterval={620}
          workingLabel={false}
          revealed={3}
          run={false}
          tasks={[
            {
              title: "思考、读取文件",
              steps: [
                { label: "先确认连接池没有获取超时" },
                { label: "读取 src/lib/session.ts", chips: [{ label: "session.ts" }] },
              ],
            },
          ]}
        />
      </div>
      <div className="flex justify-end">
        <Button
          variant="ghost"
          size="xs"
          className="h-6 px-2 text-xs text-muted-foreground"
          onClick={() => setReplayKey((k) => k + 1)}
        >
          <PlayIcon className="size-3" />
          <span>重播生长动效</span>
        </Button>
      </div>
    </div>
  )
}

function ToolCallCardMicro() {
  const [status, setStatus] =
    React.useState<ToolCallStatus>("approval-requested")
  return (
    <div className="w-full max-w-[270px]">
      <ToolCallCard
        toolName="bash"
        status={status}
        command="pnpm test auth/session"
        terminalOutput={status === "completed" ? "✓ 6 passed (640ms)" : undefined}
        exitCode={status === "completed" ? 0 : undefined}
        onDecision={(d) => setStatus(d === "deny" ? "denied" : "completed")}
      />
    </div>
  )
}

function MessageScrollerMicro() {
  return (
    <MessageScroller className="h-36 w-full max-w-[250px] rounded-2xl border bg-background">
      <MessageScrollerViewport className="p-3">
        <MessageScrollerContent className="gap-2 text-xs">
          {[
            "1. 已读取 AGENTS.md 规范",
            "2. 已扫描 40 个官方原语",
            "3. 已校验 OKLCH 纯色对比度",
            "4. 已通过 CLI 零 Error 门禁",
            "5. 最新产物已就绪（试着上滚）",
          ].map((line) => (
            <MessageScrollerItem
              key={line}
              className="rounded-lg bg-muted/60 px-2.5 py-1.5"
            >
              {line}
            </MessageScrollerItem>
          ))}
        </MessageScrollerContent>
      </MessageScrollerViewport>
      <MessageScrollerButton />
    </MessageScroller>
  )
}

/* ============================================================================
 * 单一组件走廊总表（43 项全量覆盖：3 项 fx-* 动效原语 + 40 项官方 v4 UI 原语）
 * ============================================================================ */
const TABLE_ROWS = [
  { id: "n1", name: "北岸实验室", owner: "Mina", seats: "38" },
  { id: "n2", name: "南湾制造", owner: "Owen", seats: "12" },
  { id: "n3", name: "海岸零售", owner: "Quinn", seats: "6" },
]

const MARKDOWN_SAMPLE = `前缘半径从 0.5 mm 增到 2.0 mm，驻点热流下降 ==41%==。

# 阅读笔记

> 旧的尖前缘结论在激波脱体之后不再引用。

- ~~0.5 mm 尖前缘~~ 改为 <u>2.0 mm</u>，注记 <small>仅对应该工况</small>

密度满足 $E=mc^2$。单独成段的积分：

$$
\\int_0^1 x^2\\,dx = \\frac{1}{3}
$$

| 格式 | 误差 |
| --- | --- |
| 基线 | 0.12 |
| 紧致 [[paper:shear-2024|2024]] | 0.04 |

- 已核对引用
- [ ] 待补实验

代码里的美元符号保持原文。

\`\`\`
print("$$")
\`\`\`
`

function MarkdownViewMicro({
  mode = "preview",
  dropCap = false,
}: {
  mode?: "preview" | "visual" | "source"
  dropCap?: boolean
}) {
  const [source, setSource] = React.useState(MARKDOWN_SAMPLE)
  return (
    <div className="max-h-80 w-full overflow-auto">
      <MarkdownView source={source} onChange={setSource} mode={mode} dropCap={dropCap} />
    </div>
  )
}

const PEOPLE = [
  { id: "lin", name: "林夏", role: "设计" },
  { id: "zhao", name: "赵衡", role: "工程" },
  { id: "chen", name: "陈予", role: "研究" },
  { id: "wu", name: "吴澄", role: "产品" },
]

function ChipMicro() {
  return (
    <div className="flex max-w-[240px] flex-wrap justify-center gap-1.5">
      <Chip color="lime">在线</Chip>
      <Chip color="rose">失败</Chip>
      <Chip color="yellow">排队</Chip>
      <Chip color="cyan" variant="subtle">
        +12.4%
      </Chip>
      <Chip color="blue" variant="caption">
        研究
      </Chip>
      <Chip color="soft" variant="caption">
        只读
      </Chip>
    </div>
  )
}

function CommandPaletteMicro() {
  const [open, setOpen] = React.useState(false)
  const [last, setLast] = React.useState("按 ⌘K 或点击打开")

  return (
    <div className="flex w-full max-w-[240px] flex-col items-center gap-2">
      <Button size="sm" onClick={() => setOpen(true)}>
        <SearchIcon />
        命令面板
      </Button>
      <p className="text-center text-xs text-muted-foreground">{last}</p>
      <CommandPalette
        isOpen={open}
        onOpenChange={setOpen}
        onAction={(key) => setLast(`已执行 ${String(key)}`)}
      >
        <CommandPaletteSection title="导航">
          <CommandPaletteItem id="tokens" icon={SparklesIcon} shortcut="⌘T">
            设计令牌
          </CommandPaletteItem>
          <CommandPaletteItem id="gallery" icon={PanelLeftIcon}>
            组件走廊
          </CommandPaletteItem>
        </CommandPaletteSection>
        <CommandPaletteSection title="操作">
          <CommandPaletteItem id="audit" icon={Settings2Icon} description="门禁">
            运行规范扫描
          </CommandPaletteItem>
          <CommandPaletteItem id="clear" icon={Trash2Icon}>
            清空会话
          </CommandPaletteItem>
        </CommandPaletteSection>
      </CommandPalette>
    </div>
  )
}

function ContextMenuMicro() {
  const [action, setAction] = React.useState("右键或长按文件")

  return (
    <ContextMenuTrigger>
      {({ isOpen }) => (
        <>
          <div
            className={`flex w-full max-w-[220px] flex-col gap-1 rounded-xl border bg-card p-3 text-start ${isOpen ? "ring-2 ring-ring" : ""}`}
          >
            <span className="truncate text-sm font-medium">方案草案.md</span>
            <span className="text-xs text-muted-foreground">{action}</span>
          </div>
          <ContextMenu aria-label="文件操作" onAction={(key) => setAction(`已选择 ${String(key)}`)}>
            <ContextMenuItem id="open" icon={FileCode2Icon}>
              打开
            </ContextMenuItem>
            <ContextMenuItem id="rename" icon={PencilIcon} shortcut="⌘R">
              重命名
            </ContextMenuItem>
            <ContextMenuSubmenu label="移动到" icon={FolderGit2Icon}>
              <ContextMenuItem id="move-inbox">收件箱</ContextMenuItem>
              <ContextMenuItem id="move-archive">归档</ContextMenuItem>
            </ContextMenuSubmenu>
            <ContextMenuSeparator />
            <ContextMenuItem id="delete" icon={Trash2Icon} variant="danger">
              删除
            </ContextMenuItem>
          </ContextMenu>
        </>
      )}
    </ContextMenuTrigger>
  )
}

function ComboboxMicro() {
  return (
    <div className="w-full max-w-[240px]">
      <ComboBox
        aria-label="协作者"
        label="协作者"
        placeholder="搜索成员"
        selectionMode="multiple"
        defaultValue={["lin", "chen"]}
        defaultItems={PEOPLE}
        tagColor="cyan"
      >
        {(person) => (
          <ComboBoxItem id={person.id} textValue={person.name}>
            <span className="truncate">{person.name}</span>
            <span className="text-xs text-muted-foreground">{person.role}</span>
          </ComboBoxItem>
        )}
      </ComboBox>
    </div>
  )
}

function InputOtpMicro() {
  const [value, setValue] = React.useState("")
  const done = value.length === 6
  return (
    <div className="flex w-full max-w-[260px] flex-col gap-2">
      <InputOtp
        value={value}
        onChange={setValue}
        length={6}
        groupEvery={3}
        aria-label="登录验证码"
      />
      <p className="text-xs text-muted-foreground">
        {done ? "验证码已填满，可直接提交" : "支持粘贴与短信自动填充"}
      </p>
    </div>
  )
}

const MASONRY_IMAGES = [
  "https://images.unsplash.com/photo-1510001618818-4b4e3d86bf0f",
  "https://images.unsplash.com/photo-1507513319174-e556268bb244",
  "https://images.unsplash.com/photo-1474181487882-5abf3f0ba6c2",
  "https://images.unsplash.com/photo-1492778297155-7be4c83960c7",
  "https://images.unsplash.com/photo-1508062878650-88b52897f298",
  "https://images.unsplash.com/photo-1506158278516-d720e72406fc",
  "https://images.unsplash.com/photo-1552203274-e3c7bd771d26",
  "https://images.unsplash.com/photo-1528163186890-de9b86b54b51",
]

const STEP_ITEMS: StepItem[] = [
  { title: "已完成", content: "这里是说明。" },
  { title: "进行中", content: "这里是说明。" },
  { title: "等待", content: "这里是说明。" },
]

function StepsFrame({
  variant = "filled",
  type = "default",
  orientation = "horizontal",
}: {
  variant?: "filled" | "outlined"
  type?: "default" | "dot"
  orientation?: "horizontal" | "vertical"
}) {
  return (
    <div className="w-full max-w-[260px]">
      <Steps
        type={type}
        variant={variant}
        orientation={orientation}
        current={1}
        items={STEP_ITEMS}
      />
    </div>
  )
}

function StepperStage() {
  return (
    <Stepper
      backButtonText="上一张"
      nextButtonText="下一张"
      completeButtonText="完成"
      completedContent={<p className="text-sm">步骤走完了。</p>}
    >
      <Step title="调研类型">
        <p className="text-sm text-muted-foreground">类型卡放在这一步。</p>
      </Step>
      <Step title="研究问题">
        <p className="text-sm text-muted-foreground">问题卡放在这一步。</p>
      </Step>
      <Step title="种子论文">
        <p className="text-sm text-muted-foreground">论文卡放在这一步。</p>
      </Step>
      <Step title="复核">
        <p className="text-sm text-muted-foreground">复核卡放在这一步。</p>
      </Step>
    </Stepper>
  )
}

function TokenInputMicro() {
  const [value, setValue] = React.useState<TokenInputValue>([
    { type: "person", value: "lin", label: "林夏" },
    " 看一下",
  ])
  return (
    <div className="w-full max-w-[260px] rounded-xl border bg-background px-3 py-2">
      <TokenInput
        aria-label="消息"
        placeholder="输入 @ 加人，/ 用命令"
        value={value}
        onValueChange={setValue}
        triggers={[
          {
            char: "@",
            type: "person",
            title: "人员",
            items: [
              { id: "lin", label: "林夏", description: "研究" },
              { id: "zhou", label: "周衡", description: "工程" },
            ],
          },
          {
            char: "/",
            type: "command",
            title: "命令",
            boundary: "start",
            tone: "accent",
            items: [
              { id: "summarize", label: "总结", description: "收成一段" },
              { id: "cite", label: "引用", description: "附上出处" },
            ],
          },
        ]}
      />
    </div>
  )
}

function DitherFrame({
  mode,
  effect,
}: {
  mode: "bayer" | "bayer4" | "bayer2" | "halftone" | "lines" | "crosshatch" | "noise" | "none"
  effect: "erase" | "reveal" | "ripple"
}) {
  return (
    <div className="h-40 w-full overflow-hidden rounded-xl">
      <Dither
        waveToken="--glow"
        backgroundToken="--muted"
        ditherMode={mode}
        colorNum={4}
        pixelSize={2}
        waveSpeed={0.05}
        waveFrequency={3}
        waveAmplitude={0.3}
        mouseEffect={effect}
        mouseRadius={0.3}
      />
    </div>
  )
}

function StarBorderFrame({
  hover = "lap",
  direction = "clockwise",
}: {
  hover?: "lap" | "brighten" | "reveal" | "none"
  direction?: "clockwise" | "counterclockwise"
}) {
  return (
    <StarBorder
      hover={hover}
      direction={direction}
      thickness={1.5}
      glow={0.8}
      className="rounded-xl bg-card px-4 py-2 text-sm"
    >
      星光沿边框巡航
    </StarBorder>
  )
}

export const SINGLE_COMPONENT_ITEMS: SingleComponentItem[] = [
  ...LITERATURE_CITATION_ITEMS,
  ...RESEARCH_CANVAS_SINGLE_ITEMS,
  {
    id: "single-deliverable-card",
    title: "回合末尾交付物卡",
    registryName: "deliverable-card",
    category: "agent",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/ui/deliverable-card.tsx",
    description: "回合末尾的文件芯片。悬停展开文稿预览、页数和版本，点击或「打开」进入详情。",
    keywords: "deliverable artifact card hover preview survey paper 交付物 产物 综述 预览",
    usageSnippet: `import { TurnDeliverableCard } from "@/components/ui/deliverable-card"

<TurnDeliverableCard item={deliverable} onOpen={openDetail} />`,
    render: () => <DeliverableCardFrame />,
  },
  {
    id: "single-token-input",
    title: "Token Input",
    registryName: "token-input",
    category: "form-glue",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/ui/token-input.tsx",
    description: "正文里插入人和命令。输入 @ 或 / 会打开建议，退格整段删掉。",
    keywords: "token input mention command chip 标记 提及 命令",
    usageSnippet: `import { TokenInput } from "@/components/ui/token-input"

<TokenInput
  aria-label="消息"
  placeholder="输入 @ 加人，/ 用命令"
  triggers={triggers}
/>`,
    render: () => <TokenInputMicro />,
  },
  {
    id: "single-steps",
    title: "步骤条",
    registryName: "steps",
    category: "form-glue",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/ui/steps.tsx",
    description: "圆点连成一条。右上角按钮在实心、描边、圆点和竖排之间切换。",
    keywords: "steps dot outlined antd 步骤 圆点",
    usageSnippet: `import { Steps } from "@/components/ui/steps"

<Steps
  type="dot"
  variant="outlined"
  current={1}
  items={[
    { title: "已完成", content: "这里是说明。" },
    { title: "进行中", content: "这里是说明。" },
    { title: "等待", content: "这里是说明。" },
  ]}
/>`,
    render: () => <StepsFrame />,
    variants: [
      { id: "filled", label: "filled", render: () => <StepsFrame /> },
      {
        id: "outlined",
        label: "outlined",
        render: () => <StepsFrame variant="outlined" />,
      },
      {
        id: "dot",
        label: "dot",
        render: () => <StepsFrame type="dot" />,
      },
      {
        id: "vertical",
        label: "vertical",
        render: () => <StepsFrame orientation="vertical" />,
      },
    ],
  },
  {
    id: "single-stepper",
    title: "分步外壳",
    registryName: "stepper",
    category: "form-glue",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/ui/stepper.tsx",
    description: "新建向导的外壳。头顶是描边圆点步骤，下面是当前这一步的卡片。",
    keywords: "stepper wizard steps 步骤 向导",
    usageSnippet: `import { Step, Stepper } from "@/components/ui/stepper"

<Stepper backButtonText="上一张" nextButtonText="下一张">
  <Step title="调研类型">{typeCard}</Step>
  <Step title="研究问题">{questionCard}</Step>
</Stepper>`,
    render: () => <StepperStage />,
  },
  {
    id: "single-stage-stepper",
    title: "圆角方标步骤条",
    registryName: "stage-stepper",
    category: "form-glue",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/ui/stage-stepper.tsx",
    description: "圆角数字方标配水平连线与当前步双环描边（stepper-11 风格），用于四阶段引导顶栏。",
    keywords: "stage-stepper stepper-11 progress stages 阶段 步骤条 向导",
    usageSnippet: `import { StageStepper } from "@/components/ui/stage-stepper"

<StageStepper
  activeIndex={1}
  completedIndices={new Set([0])}
  steps={[
    { id: "showcase", title: "认识工作台" },
    { id: "setup", title: "账号与环境" },
    { id: "profile", title: "研究者画像" },
    { id: "topic", title: "新建课题" },
  ]}
/>`,
    render: () => (
      <div className="w-full px-1 py-4">
        <StageStepper
          activeIndex={1}
          completedIndices={new Set([0])}
          steps={[
            { id: "showcase", title: "认识工作台" },
            { id: "setup", title: "账号与环境" },
            { id: "profile", title: "研究者画像" },
            { id: "topic", title: "新建课题" },
          ]}
        />
      </div>
    ),
  },
  {
    id: "single-masonry",
    title: "图片瀑布流",
    registryName: "masonry",
    category: "feedback-display",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/ui/masonry.tsx",
    description: "不等高的图片按列铺开。列数和间距可以随容器变窄自动减少。",
    keywords: "masonry waterfall images antd 瀑布流 图片",
    usageSnippet: `import { Masonry } from "@/components/ui/masonry"

<Masonry
  columns={4}
  gutter={16}
  items={images.map((src, index) => ({ key: index, data: src }))}
  itemRender={({ data }) => <img src={data} alt="" className="block w-full" />}
/>`,
    render: () => (
      <Masonry
        columns={{ xs: 2, sm: 3, md: 4 }}
        gutter={8}
        items={MASONRY_IMAGES.map((src, index) => ({ key: index, data: src }))}
        itemRender={({ data }) => (
          <img src={`${data}?w=480&auto=format`} alt="" className="block w-full" />
        )}
      />
    ),
  },
  {
    id: "single-chip",
    title: "状态标签",
    registryName: "chip",
    category: "feedback-display",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/ui/chip.tsx",
    description: "成功、警告、危险与信息四态标签，字号与圆角跟随密度和皮肤。",
    keywords: "chip badge status tag 标签 状态 徽标",
    usageSnippet: `import { Chip } from "@/components/ui/chip"

<Chip color="lime">在线</Chip>
<Chip color="rose" variant="subtle">失败</Chip>`,
    render: () => <ChipMicro />,
  },
  {
    id: "single-command-palette",
    title: "命令面板",
    registryName: "command-palette",
    category: "nav-overlay",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/ui/command-palette.tsx",
    description: "⌘K 唤起可搜索命令，高亮在行间滑动，回车执行后关闭。",
    keywords: "command palette kbd search 命令面板 搜索 快捷键",
    usageSnippet: `import { CommandPalette, CommandPaletteItem, CommandPaletteSection } from "@/components/ui/command-palette"

<CommandPalette isOpen={open} onOpenChange={setOpen} onAction={run}>
  <CommandPaletteSection title="导航">
    <CommandPaletteItem id="tokens">设计令牌</CommandPaletteItem>
  </CommandPaletteSection>
</CommandPalette>`,
    render: () => <CommandPaletteMicro />,
  },
  {
    id: "single-context-menu",
    title: "右键菜单",
    registryName: "context-menu",
    category: "nav-overlay",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/ui/context-menu.tsx",
    description: "右键、长按或 Shift+F10 打开，含子菜单、快捷键与危险操作。",
    keywords: "context menu right click submenu 右键 菜单 长按",
    usageSnippet: `import { ContextMenu, ContextMenuItem, ContextMenuTrigger } from "@/components/ui/context-menu"

<ContextMenuTrigger>
  <FileCard />
  <ContextMenu aria-label="文件操作" onAction={run}>
    <ContextMenuItem id="rename">重命名</ContextMenuItem>
  </ContextMenu>
</ContextMenuTrigger>`,
    render: () => <ContextMenuMicro />,
  },
  {
    id: "single-combobox",
    title: "可搜索多选框",
    registryName: "combobox",
    category: "form-glue",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/ui/combobox.tsx",
    description: "输入即过滤，多选结果收成可删除标签，退格删掉最后一枚。",
    keywords: "combobox multi select tag filter 组合框 多选 搜索 标签",
    usageSnippet: `import { ComboBox, ComboBoxItem } from "@/components/ui/combobox"

<ComboBox label="协作者" selectionMode="multiple" defaultItems={people}>
  {(person) => <ComboBoxItem id={person.id} textValue={person.name}>{person.name}</ComboBoxItem>}
</ComboBox>`,
    render: () => <ComboboxMicro />,
  },
  {
    id: "single-input-otp",
    title: "验证码输入",
    registryName: "input-otp",
    category: "form-glue",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/ui/input-otp.tsx",
    description: "一组数字格共用一个值，支持退格、方向键、粘贴和短信自动填充。",
    keywords: "otp input code one-time 验证码 一次性 数字",
    usageSnippet: `import { InputOtp } from "@/components/ui/input-otp"

<InputOtp length={6} groupEvery={3} onComplete={verify} />`,
    render: () => <InputOtpMicro />,
  },
  {
    id: "single-file-tree",
    title: "文件树",
    registryName: "file-tree",
    category: "nav-overlay",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/ui/file-tree.tsx",
    description: "改动可以暂存，用量按体积排列，吸顶目录可以右键，导引线标出层级。",
    keywords: "file tree git changes sticky usage guides context 文件树 暂存 用量 吸顶 导引 右键",
    usageSnippet: `import { FileTree, FileTreeFolder, FileTreeFile } from "@/components/ui/file-tree"

<FileTree stickyFolders guides aria-label="工作区">
  <FileTreeFolder id="notes" name="notes">
    <FileTreeFile id="outline" name="outline.md" />
  </FileTreeFolder>
</FileTree>`,
    render: () => <FileTreeFrame mode="sticky" />,
    variants: [
      { id: "changes", label: "改动", render: () => <FileTreeFrame mode="changes" /> },
      { id: "usage", label: "用量", render: () => <FileTreeFrame mode="usage" /> },
      { id: "sticky", label: "吸顶", render: () => <FileTreeFrame mode="sticky" /> },
      { id: "guides", label: "导引", render: () => <FileTreeFrame mode="guides" /> },
    ],
  },
  {
    id: "single-markdown-view",
    title: "Markdown 渲染",
    registryName: "markdown-view",
    category: "agent",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/ui/markdown-view.tsx",
    description: "预览带首字下沉、高亮和引用。右上角按钮换到可视化或源码。",
    keywords: "markdown katex gfm math citation visual editor 公式 渲染 可视化 源码",
    usageSnippet: `import { MarkdownView } from "@/components/ui/markdown-view"

<MarkdownView source={markdown} onChange={setMarkdown} sourceToggle />`,
    render: () => <MarkdownViewMicro />,
    variants: [
      { id: "preview", label: "preview", render: () => <MarkdownViewMicro dropCap /> },
      {
        id: "visual",
        label: "visual",
        render: () => <MarkdownViewMicro mode="visual" />,
      },
      {
        id: "source",
        label: "source",
        render: () => <MarkdownViewMicro mode="source" />,
      },
    ],
  },
  {
    id: "single-theme-panel",
    title: "深色与主题",
    registryName: "theme-panel",
    category: "nav-overlay",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/ui/theme-panel.tsx",
    description: "升级工作台里的主题弹层：浅色深色、三套皮肤和密度，立刻作用到走廊。",
    keywords: "theme dark mode density skin 主题 深色 密度",
    usageSnippet: `import { ThemePanel } from "@/components/ui/theme-panel"

<ThemePanel />`,
    render: () => <ThemePanel />,
  },
  {
    id: "single-user-menu",
    title: "用户菜单",
    registryName: "user-menu",
    category: "nav-overlay",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/ui/user-menu.tsx",
    description: "替换侧栏底部的名字按钮：状态、资料、通知，以及浅色深色切换。",
    keywords: "user menu status dark mode 用户 菜单",
    usageSnippet: `import { UserMenu } from "@/components/ui/user-menu"

<UserMenu name="Mina Chen" />`,
    render: () => <UserMenu />,
  },
  {
    id: "single-account-switcher",
    title: "切换账号",
    registryName: "account-switcher",
    category: "nav-overlay",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/ui/account-switcher.tsx",
    description: "在工作区和邮箱之间切换，也可以加一个新账号。",
    keywords: "account switcher workspace 账号 切换",
    usageSnippet: `import { AccountSwitcher } from "@/components/ui/account-switcher"

<AccountSwitcher />`,
    render: () => <AccountSwitcher />,
  },
  {
    id: "single-connect-app-dialog",
    title: "连接应用",
    registryName: "connect-app-dialog",
    category: "nav-overlay",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/ui/connect-app-dialog.tsx",
    description: "三步对话框：登录账号、勾选权限、选择哪些智能体可以使用。",
    keywords: "connect app dialog permission 连接 应用 权限",
    usageSnippet: `import { ConnectAppDialog } from "@/components/ui/connect-app-dialog"

<ConnectAppDialog appName="Ledger" />`,
    render: () => <ConnectAppDialog />,
    variants: [
      { id: "default", label: "default", render: () => <ConnectAppDialog /> },
      {
        id: "embedded",
        label: "embedded",
        render: () => <ConnectAppDialog variant="embedded" />,
      },
    ],
  },
  {
    id: "single-memory-index",
    title: "记忆索引",
    registryName: "memory-index",
    category: "agent",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/ui/memory-index.tsx",
    description: "替换工作台里的笔记列表：按智能体筛选、搜索，并打开一条历史对话。",
    keywords: "memory index threads agents 记忆 对话 索引",
    usageSnippet: `import { MemoryIndex } from "@/components/ui/memory-index"

<MemoryIndex />`,
    render: () => <MemoryIndex />,
  },
  {
    id: "single-data-table",
    title: "数据表",
    registryName: "data-table",
    category: "feedback-display",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/ui/data-table.tsx",
    description: "一张通用表：筛选、排序、多选和合计。客户、合同、工单都用它，不再各做一张。",
    keywords: "data table sort select filter 表格 筛选 排序",
    usageSnippet: `import { DataTable } from "@/components/ui/data-table"

<DataTable
  rows={rows}
  columns={[{ key: "name", header: "客户", cell: (row) => row.name }]}
/>`,
    render: () => (
      <DataTable
        caption="客户"
        rows={TABLE_ROWS}
        columns={[
          { key: "name", header: "客户", cell: (row) => row.name },
          { key: "owner", header: "负责人", cell: (row) => row.owner },
          { key: "seats", header: "席位", align: "right", cell: (row) => row.seats },
        ]}
      />
    ),
  },
  /* --------------------------------------------------------------------------
   * A00. 本轮新增与移植件（对话流任务树、多态 Tool-Call 卡片、BoardUI / React Bits）
   * -------------------------------------------------------------------------- */
  {
    id: "single-fx-agent-task-list",
    title: "流式弧形任务树",
    registryName: "fx-agent-task-list",
    category: "motion",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/motion/text/agent-task-list.tsx",
    description: "过程组的弧形树：组头是类别名，枝上是思考和工具摘要。网页搜索结果不要挂在这棵树上。",
    keywords: "task-list agent-log tree stream sources 任务树 流式 日志 溯源 动效",
    usageSnippet: `import { AgentTaskList } from "@/components/motion/text/agent-task-list"

<AgentTaskList
  revealed={3}
  run={false}
  workingLabel={false}
  tasks={[{ title: "思考、读取文件", steps: [{ label: "先确认连接池没有获取超时" }] }]}
/>`,
    render: () => <AgentTaskListMicro />,
  },
  {
    id: "single-tool-call-card",
    title: "多态工具调用卡",
    registryName: "tool-call-card",
    category: "agent",
    sourceOrigin: "official-v4",
    sourcePath: "registry-web/registry/ui/tool-call-card.tsx",
    description: "24px 工具行。读取、搜索、命令、编辑、网页、文献和后台任务各有展开。嵌套由 tool-call-tree 承担，不另做一套卡片。",
    keywords: "tool-call diff terminal approval mcp 工具调用 审批 终端 差异",
    usageSnippet: `import { ToolCallCard } from "@/components/ui/tool-call-card"

<ToolCallCard
  toolName="bash"
  status="completed"
  command="pnpm test"
  terminalOutput="8 passed"
/>`,
    render: () => <ToolCallCardMicro />,
  },
  {
    id: "single-turn-rail",
    title: "回合轨",
    registryName: "turn-rail",
    category: "agent",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/ui/turn-rail.tsx",
    description: "按用户消息列出回合刻度，点选后由宿主滚动到对应消息。",
    keywords: "turn rail navigator 回合 导航",
    usageSnippet: `import { TurnRail } from "@/components/ui/turn-rail"

<TurnRail items={[{ id: "u1", label: "排查连接池" }]} activeId="u1" onSelect={scrollTo} />`,
    render: () => (
      <TurnRail
        className="h-28 w-7"
        items={[
          { id: "u1", label: "排查连接池挂起", excerpt: "当前池没有获取超时。" },
          { id: "u2", label: "确认超时阈值", excerpt: "3 秒后快速失败。" },
        ]}
        activeId="u2"
      />
    ),
  },
  {
    id: "single-turn-trigger",
    title: "回合触发卡",
    registryName: "turn-trigger",
    category: "agent",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/ui/turn-trigger.tsx",
    description: "后台或别的智能体叫醒这一轮时的通栏卡。收起只有标题和时间，展开先说明是它触发了回复，再给出通知正文。",
    keywords: "turn trigger subagent settled wake notice 子智能体 通知 唤醒 后台",
    usageSnippet: `import { TurnTrigger } from "@/components/ui/turn-trigger"

<TurnTrigger kind="subagent-settled" stopReason="completed" time="11:33" content={notice} />`,
    render: () => (
      <div className="flex w-full max-w-[360px] flex-col gap-3">
        <TurnTrigger
          kind="subagent-settled"
          stopReason="completed"
          time="11:33"
          content={"已记录但未删条的质量提示。\n\n- 5 条条件片段尚未逐字核对。"}
        />
        <TurnTrigger
          kind="subagent-settled"
          stopReason="completed"
          time="11:33"
          defaultOpen
          content={"已记录但未删条的质量提示（不作临床结论）\n\n- 适用条件照录未核验：5 条条件片段未在该组条件引文中逐字出现。\n- README.md 写明了 schema、读取约定与构建命令。"}
        />
      </div>
    ),
  },
  {
    id: "single-thread-notice",
    title: "对话状态行",
    registryName: "thread-notice",
    category: "feedback-display",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/ui/thread-notice.tsx",
    description: "继承历史、压缩、重试、配额、停止和输出上限的单行提示。",
    keywords: "notice compaction quota retry 状态 配额 压缩",
    usageSnippet: `import { ThreadNotice } from "@/components/ui/thread-notice"

<ThreadNotice kind="quota" title="额度已用尽" summary="本轮已停止，请稍后再试。" />`,
    render: () => (
      <div className="flex w-full max-w-full flex-col gap-2">
        <ThreadNotice kind="inherited" title="上方为继承历史" summary="这条会话从分支复制而来。" />
        <ThreadNotice kind="quota" title="额度已用尽" summary="本轮已停止，请稍后再试。" />
      </div>
    ),
  },
  {
    id: "single-queue-dock",
    title: "排队坞",
    registryName: "queue-dock",
    category: "agent",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/ui/queue-dock.tsx",
    description: "输入舱上方的排队消息，发送中禁用编辑、移除和插话。",
    keywords: "queue dock steer 排队 插话",
    usageSnippet: `import { QueueDock } from "@/components/ui/queue-dock"

<QueueDock items={[{ id: "q1", text: "稍后补充说明", status: "queued" }]} onSteer={steer} />`,
    render: () => (
      <QueueDock
        className="w-full max-w-full"
        items={[
          { id: "q1", text: "稍后补一份超时降级说明", status: "queued" },
          { id: "q2", text: "正在发送的补充", status: "sending" },
        ]}
      />
    ),
  },
  {
    id: "single-todo-strip",
    title: "待办条",
    registryName: "todo-strip",
    category: "agent",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/ui/todo-strip.tsx",
    description: "贴在输入舱上方的静态待办，完成项使用删除线。",
    keywords: "todo strip plan 待办",
    usageSnippet: `import { TodoStrip } from "@/components/ui/todo-strip"

<TodoStrip items={[{ id: "t1", label: "补超时", status: "active" }]} />`,
    render: () => (
      <TodoStrip
        className="w-full max-w-full"
        items={[
          { id: "t1", label: "收紧空闲连接回收", status: "done" },
          { id: "t2", label: "补上获取超时", status: "active" },
          { id: "t3", label: "补监控告警", status: "pending" },
        ]}
      />
    ),
  },
  {
    id: "single-approval-panel",
    title: "批准接管",
    registryName: "approval-panel",
    category: "agent",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/ui/approval-panel.tsx",
    description: "盖住输入舱的批准卡：警告条、标题、说明、等宽命令，决策右对齐。",
    keywords: "approval takeover 批准 接管",
    usageSnippet: `import { ApprovalPanel } from "@/components/ui/approval-panel"

<ApprovalPanel title="运行测试" summary="将写入本地缓存" onDecision={decide} />`,
    render: () => (
      <ApprovalPanel
        className="w-full max-w-full"
        title="执行鉴权连接池回归测试"
        summary="将在本地运行 pnpm test，可能写入测试缓存。"
      />
    ),
  },
  {
    id: "single-question-panel",
    title: "提问接管",
    registryName: "question-panel",
    category: "agent",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/ui/question-panel.tsx",
    description: "盖住输入舱的提问卡：一次一题，序号选项、自定义回答、页码和跳过。",
    keywords: "question panel ask 提问 确认",
    usageSnippet: `import { QuestionPanel } from "@/components/ui/question-panel"

<QuestionPanel questions={[{ id: "q", prompt: "超时？", options: [{ id: "3s", label: "3 秒" }] }]} onSubmit={save} />`,
    render: () => (
      <QuestionPanel
        className="w-full max-w-full"
        questions={[
          {
            id: "timeout",
            prompt: "获取连接超时设为多少？",
            allowCustom: true,
            options: [
              { id: "1s", label: "1 秒" },
              { id: "3s", label: "3 秒" },
            ],
          },
        ]}
      />
    ),
  },
  {
    id: "single-branched-menu",
    title: "分支树形菜单",
    registryName: "branched-menu",
    category: "nav-overlay",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/ui/branched-menu.tsx",
    description: "从主干生长出支线的折叠菜单，SVG 路径绘制动画与 active 轨道标记。",
    keywords: "branched menu tree nav accordion 分支 树形 导航 折叠",
    usageSnippet: `import { BranchedMenu, DEFAULT_ITEMS } from "@/components/ui/branched-menu"

<BranchedMenu items={DEFAULT_ITEMS} defaultOpen={0} onSelect={(value) => goto(value)} />`,
    render: () => <BranchedMenu items={DEFAULT_ITEMS} defaultOpen={0} />,
  },
  {
    id: "single-file-upload",
    title: "文件拖放上传",
    registryName: "file-upload",
    category: "form-glue",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/ui/file-upload.tsx",
    description: "拖放即上传，内含格式/大小校验、进度与成功态、键盘可达。",
    keywords: "file upload dropzone drag drop 上传 拖放 文件 进度",
    usageSnippet: `import { FileUpload } from "@/components/ui/file-upload"

<FileUpload allowedExtensions={["png", "jpg"]} maxBytes={5 * 1024 * 1024} />`,
    render: () => <FileUpload className="w-full max-w-[320px]" />,
  },
  /* --------------------------------------------------------------------------
   * A0. BoardUI 移植件（外部生态收编，已过四维准入改造）
   * -------------------------------------------------------------------------- */
  {
    id: "single-social-button",
    title: "第三方登录按钮",
    registryName: "social-button",
    category: "form-glue",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/ui/social-button.tsx",
    description: "24 个品牌 OAuth 登录按钮，品牌色、Logo 与无障碍名称同源。",
    keywords: "social oauth login provider brand 登录 第三方 品牌",
    usageSnippet: `import { SocialButton } from "@/components/ui/social-button"

<SocialButton brand="google" fullWidth />
<SocialButton brand="github" appearance="white" fullWidth href="/auth/github" />
<SocialButton brand="apple" fullWidth />`,
    render: () => (
      <div className="flex w-full max-w-[280px] flex-col gap-2">
        <SocialButton brand="google" size="small" fullWidth />
        <SocialButton brand="github" size="small" appearance="white" fullWidth />
        <SocialButton brand="apple" size="small" fullWidth />
      </div>
    ),
  },
  {
    id: "single-carousel",
    title: "原生滚动快照轮播",
    registryName: "carousel",
    category: "feedback-display",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/ui/carousel.tsx",
    description: "右上角按钮在多图、竖排、露边、缩略图、图注、进度和缩放之间切换。",
    keywords: "carousel slider scroll snap gallery 轮播 画廊",
    usageSnippet: `import { Carousel, CarouselItem } from "@/components/ui/carousel"

<Carousel aria-label="项目图集">
  <CarouselItem>卡片一</CarouselItem>
  <CarouselItem>卡片二</CarouselItem>
</Carousel>`,
    render: () => <CarouselFrame mode="multi" />,
    variants: [
      { id: "multi", label: "多图", render: () => <CarouselFrame mode="multi" /> },
      { id: "vertical", label: "竖排", render: () => <CarouselFrame mode="vertical" /> },
      { id: "peek", label: "露边", render: () => <CarouselFrame mode="peek" /> },
      { id: "thumbs", label: "缩略图", render: () => <CarouselFrame mode="thumbs" /> },
      { id: "caption", label: "图注", render: () => <CarouselFrame mode="caption" /> },
      { id: "progress", label: "进度", render: () => <CarouselFrame mode="progress" /> },
      { id: "scale", label: "缩放", render: () => <CarouselFrame mode="scale" /> },
    ],
  },
  /* --------------------------------------------------------------------------
   * A. 智能体与动效核心（排在最前，一眼看见智能体特色原语与参考图高频组件）
   * -------------------------------------------------------------------------- */
  {
    id: "single-fx-agent-thinking",
    title: "思考态指示器",
    registryName: "fx-agent-thinking",
    category: "motion",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/motion/text/agent-thinking.tsx",
    description: "四种零依赖点阵/星轨微动效、流光提示词与等宽秒表。",
    keywords: "agent thinking loading wave spin stars infinity 思考 加载 秒表 动效",
    usageSnippet: `import { AgentThinking } from "@/components/motion/text/agent-thinking"

<AgentThinking variant="wave" tone="accent" label="正在规划子任务图" />`,
    render: () => <AgentThinkingMicro />,
  },
  {
    id: "single-alert",
    title: "通知",
    registryName: "alert",
    category: "feedback-display",
    sourceOrigin: "official-v4",
    sourcePath: "registry-web/registry/ui/alert.tsx",
    description: "包含状态图标、时间戳与关闭操作的内联通知卡片。",
    keywords: "alert notification toast status 通知 告警 部署 状态",
    usageSnippet: `import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert"

<Alert>
  <CheckCircle2Icon className="text-success" />
  <AlertTitle>部署完成</AlertTitle>
  <AlertDescription>服务已上线。</AlertDescription>
</Alert>`,
    render: () => <AlertToastMicro />,
    variants: [
      { id: "default", label: "default", render: () => <AlertToastMicro /> },
      {
        id: "destructive",
        label: "destructive",
        render: () => <AlertToastMicro tone="destructive" />,
      },
    ],
  },
  {
    id: "single-input-group",
    title: "数字与组合输入框",
    registryName: "input-group",
    category: "form-glue",
    sourceOrigin: "official-v4",
    sourcePath: "registry-web/registry/ui/input-group.tsx",
    description: "带步进按钮、单位前后缀或底部工具栏的复合输入容器。",
    keywords: "input-group number stepper addon prefix suffix 数字输入框 步进 组合输入",
    usageSnippet: `import { InputGroup, InputGroupInput, InputGroupAddon, InputGroupButton } from "@/components/ui/input-group"

<InputGroup>
  <InputGroupInput value="5" />
  <InputGroupAddon align="inline-end">
    <InputGroupButton size="icon-xs">-</InputGroupButton>
    <InputGroupButton size="icon-xs">+</InputGroupButton>
  </InputGroupAddon>
</InputGroup>`,
    render: () => <StepperInputGroupMicro />,
  },
  {
    id: "single-pagination",
    title: "分页",
    registryName: "pagination",
    category: "nav-overlay",
    sourceOrigin: "official-v4",
    sourcePath: "registry-web/registry/ui/pagination.tsx",
    description: "支持上下翻页与长列表省略的页码导航条。",
    keywords: "pagination page next prev 分页 页码 导航",
    usageSnippet: `import { Pagination, PaginationContent, PaginationItem, PaginationLink } from "@/components/ui/pagination"

<Pagination>
  <PaginationContent>
    <PaginationItem><PaginationLink isActive>1</PaginationLink></PaginationItem>
  </PaginationContent>
</Pagination>`,
    render: () => <PaginationMicro />,
  },
  {
    id: "single-popover",
    title: "弹出框",
    registryName: "popover",
    category: "nav-overlay",
    sourceOrigin: "official-v4",
    sourcePath: "registry-web/registry/ui/popover.tsx",
    description: "锚定在触发器上的丰富说明或轻量参数配置浮层。",
    keywords: "popover floating details tooltip 弹出框 浮层 详情",
    usageSnippet: `import { Popover, PopoverTrigger, PopoverContent, PopoverHeader, PopoverTitle } from "@/components/ui/popover"

<Popover>
  <PopoverTrigger asChild><Button variant="outline">Details</Button></PopoverTrigger>
  <PopoverContent><PopoverTitle>指标解释</PopoverTitle></PopoverContent>
</Popover>`,
    render: () => <PopoverMicro />,
  },
  {
    id: "single-progress",
    title: "进度",
    registryName: "progress",
    category: "feedback-display",
    sourceOrigin: "official-v4",
    sourcePath: "registry-web/registry/ui/progress.tsx",
    description: "水平与纵向多档进度条（含 progress-12 的 Default / Medium / Large / XL 与自上而下填充）。",
    keywords: "progress bar vertical uploading percent 进度 进度条 纵向 上传",
    usageSnippet: `import { Progress } from "@/components/ui/progress"

<Progress orientation="vertical" fillDirection="top-to-bottom" size="large" value={64} />`,
    render: () => <ProgressMicro />,
    variants: [
      { id: "horizontal", label: "水平 · 默认", render: () => <ProgressMicro /> },
      {
        id: "vertical",
        label: "纵向 · progress-12",
        render: () => (
          <div className="flex h-36 w-full items-end justify-around gap-3 py-1">
            {(
              [
                { size: "default", value: 80, label: "Default" },
                { size: "medium", value: 70, label: "Medium" },
                { size: "large", value: 50, label: "Large" },
                { size: "xl", value: 30, label: "XL" },
              ] as const
            ).map((col) => (
              <div key={col.size} className="flex h-full flex-col items-center gap-1.5">
                <span className="font-mono text-xs tabular-nums text-foreground">{col.value}%</span>
                <div className="min-h-0 flex-1 py-0.5">
                  <Progress
                    orientation="vertical"
                    fillDirection="top-to-bottom"
                    size={col.size}
                    value={col.value}
                  />
                </div>
                <span className="text-xs text-muted-foreground">{col.label}</span>
              </div>
            ))}
          </div>
        ),
      },
    ],
  },
  {
    id: "single-radio-group",
    title: "单选框",
    registryName: "radio-group",
    category: "form-glue",
    sourceOrigin: "official-v4",
    sourcePath: "registry-web/registry/ui/radio-group.tsx",
    description: "高对比选中圆点、键盘方向键导航与互斥选项组。",
    keywords: "radio-group radio option 单选框 选项 互斥",
    usageSnippet: `import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

<RadioGroup defaultValue="weekly">
  <RadioGroupItem value="weekly" id="r1" />
</RadioGroup>`,
    render: () => <RadioGroupMicro />,
  },

  /* --------------------------------------------------------------------------
   * B. 智能体专属对话与代码原语 + L1-B 动效原语
   * -------------------------------------------------------------------------- */
  {
    id: "single-message",
    title: "对话消息行",
    registryName: "message",
    category: "agent",
    sourceOrigin: "official-v4",
    sourcePath: "registry-web/registry/ui/message.tsx",
    description: "支持用户/AI 左右双向对齐、头像、角色头与耗时脚注。",
    keywords: "message chat user assistant avatar 对话 消息 聊天",
    usageSnippet: `import { Message, MessageAvatar, MessageContent, MessageHeader } from "@/components/ui/message"`,
    render: () => (
      <div className="w-full max-w-[260px]">
        <Message align="start">
          <MessageAvatar>
            <Avatar className="size-7">
              <AvatarFallback className="bg-primary text-[11px] text-primary-foreground">
                <BotIcon className="size-3.5" />
              </AvatarFallback>
            </Avatar>
          </MessageAvatar>
          <MessageContent>
            <MessageHeader className="text-[11px]">架构助手</MessageHeader>
            <Bubble variant="muted">
              <BubbleContent className="px-3 py-2 text-xs">
                已完成 3 套主题色阶对齐。
              </BubbleContent>
            </Bubble>
            <MessageFooter className="text-[11px] tabular-nums">
              耗时 0.9s · 420 Tokens
            </MessageFooter>
          </MessageContent>
        </Message>
      </div>
    ),
  },
  {
    id: "single-bubble",
    title: "对话气泡",
    registryName: "bubble",
    category: "agent",
    sourceOrigin: "official-v4",
    sourcePath: "registry-web/registry/ui/bubble.tsx",
    description: "内置主色、次色、柔和灰、描边与告警等语义消息气泡。",
    keywords: "bubble chat variant 对话气泡 消息框",
    usageSnippet: `import { Bubble, BubbleContent } from "@/components/ui/bubble"

<Bubble variant="default"><BubbleContent>你好！</BubbleContent></Bubble>`,
    render: () => (
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {(["default", "secondary", "muted", "outline", "destructive"] as const).map(
          (v) => (
            <Bubble key={v} variant={v}>
              <BubbleContent className="px-2.5 py-1 text-xs">{v}</BubbleContent>
            </Bubble>
          )
        )}
      </div>
    ),
  },
  {
    id: "single-code-block",
    title: "代码块与行级 Diff",
    registryName: "code-block",
    category: "agent",
    sourceOrigin: "official-v4",
    sourcePath: "registry-web/registry/ui/code-block.tsx",
    description: "原生支持行号计数、一键复制及新增/删除行差异高亮。",
    keywords: "code-block diff copy syntax 代码块 差异 终端",
    usageSnippet: `import { CodeBlock, CodeBlockHeader, CodeBlockTitle, CodeBlockContent, CodeBlockLine } from "@/components/ui/code-block"`,
    render: () => <CodeBlockFrame />,
    variants: [
      { id: "default", label: "default", render: () => <CodeBlockFrame /> },
      {
        id: "destructive",
        label: "destructive",
        render: () => <CodeBlockFrame tone="destructive" />,
      },
      { id: "sm", label: "sm", render: () => <CodeBlockFrame size="sm" /> },
    ],
  },
  {
    id: "single-attachment",
    title: "多模态文件附件",
    registryName: "attachment",
    category: "agent",
    sourceOrigin: "official-v4",
    sourcePath: "registry-web/registry/ui/attachment.tsx",
    description: "附件芯片的状态和尺寸。预览变体悬停后展开页脊、题录和版本。",
    keywords: "attachment file upload chip 附件 文件 多模态",
    usageSnippet: `import { Attachment, AttachmentMedia, AttachmentContent, AttachmentTitle } from "@/components/ui/attachment"`,
    render: () => <AttachmentFrame />,
    variants: [
      { id: "done", label: "done", render: () => <AttachmentFrame /> },
      {
        id: "uploading",
        label: "uploading",
        render: () => <AttachmentFrame state="uploading" />,
      },
      {
        id: "error",
        label: "error",
        render: () => <AttachmentFrame state="error" />,
      },
      {
        id: "vertical",
        label: "vertical",
        render: () => <AttachmentFrame orientation="vertical" />,
      },
      { id: "xs", label: "xs", render: () => <AttachmentFrame size="xs" /> },
      { id: "preview", label: "预览", render: () => <AttachmentPreviewFrame /> },
    ],
  },
  {
    id: "single-marker",
    title: "时间线分割标",
    registryName: "marker",
    category: "agent",
    sourceOrigin: "official-v4",
    sourcePath: "registry-web/registry/ui/marker.tsx",
    description: "在长会话流中标记上下文挂载点、日期切换或记忆压缩事件。",
    keywords: "marker timeline divider chat 时间线 分割 上下文",
    usageSnippet: `import { Marker, MarkerIcon, MarkerContent } from "@/components/ui/marker"`,
    render: () => (
      <div className="flex w-full max-w-[260px] flex-col gap-3">
        <Marker variant="separator">
          <MarkerIcon>
            <SparklesIcon />
          </MarkerIcon>
          <MarkerContent>已自动压缩前序 20 轮上下文</MarkerContent>
        </Marker>
      </div>
    ),
  },
  {
    id: "single-message-scroller",
    title: "吸底消息滚动器",
    registryName: "message-scroller",
    category: "agent",
    sourceOrigin: "official-v4",
    sourcePath: "registry-web/registry/ui/message-scroller.tsx",
    description: "流式输出自动吸底，上翻阅读历史时浮现一键回底悬浮钮。",
    keywords: "message-scroller stick-to-bottom scroll 消息滚动 吸底",
    usageSnippet: `import { MessageScroller, MessageScrollerViewport, MessageScrollerContent, MessageScrollerButton } from "@/components/ui/message-scroller"`,
    render: () => <MessageScrollerMicro />,
  },
  {
    id: "single-fx-dither",
    title: "抖动波纹",
    registryName: "fx-dither",
    category: "motion",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/motion/backgrounds/dither.tsx",
    description: "用主题色铺一层抖动波纹。右上角按钮换网点和指针效果，移入会擦开。",
    keywords: "dither wave webgl glow 抖动 波纹 背景",
    usageSnippet: `import { Dither } from "@/components/motion/backgrounds/dither"

<Dither waveToken="--glow" backgroundToken="--muted" mouseRadius={0.3} />`,
    render: () => <DitherFrame mode="bayer" effect="erase" />,
    variants: [
      ...(["bayer", "bayer4", "bayer2", "halftone", "lines", "crosshatch", "noise", "none"] as const).map(
        (mode) => ({
          id: mode,
          label: mode === "bayer" ? "bayer · 默认" : mode,
          render: () => <DitherFrame mode={mode} effect="erase" />,
        })
      ),
      {
        id: "reveal",
        label: "reveal",
        render: () => <DitherFrame mode="bayer" effect="reveal" />,
      },
      {
        id: "ripple",
        label: "ripple",
        render: () => <DitherFrame mode="bayer" effect="ripple" />,
      },
    ],
  },
  {
    id: "single-fx-ascii-cloud-sea",
    title: "ASCII 日落云海",
    registryName: "fx-ascii-cloud-sea",
    category: "motion",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/motion/backgrounds/ascii-cloud-sea.tsx",
    description: "固定暗色黄昏日落 ASCII 云海画布（单主题），纯 OKLCH 色阶，减弱动效时渲染静态帧。",
    keywords: "ascii cloud sea sunset canvas motion background 云海 字符 背景",
    usageSnippet: `import { AsciiCloudSea } from "@/components/motion/backgrounds/ascii-cloud-sea"

<div className="relative h-64 overflow-hidden rounded-xl">
  <AsciiCloudSea />
</div>`,
    render: () => (
      <div className="relative h-40 w-full overflow-hidden rounded-lg border">
        <AsciiCloudSea />
      </div>
    ),
  },
  {
    id: "single-fx-side-rays",
    title: "侧射体积光束",
    registryName: "fx-side-rays",
    category: "motion",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/motion/backgrounds/side-rays.tsx",
    description: "WebGL2 侧向丁达尔光束背景，源自 React Bits SideRays，支持指针轻倾与减弱动效回退。",
    keywords: "side rays light sunbeam webgl2 background motion 光束 丁达尔 背景",
    usageSnippet: `import { SideRays } from "@/components/motion/backgrounds/side-rays"

<div className="relative h-64 overflow-hidden rounded-xl bg-background">
  <SideRays origin="top-right" dust={0.22} />
</div>`,
    render: () => (
      <div
        data-theme="carbon"
        className="dark relative h-40 w-full overflow-hidden rounded-lg border bg-background"
      >
        <SideRays origin="top-right" dust={0.22} />
      </div>
    ),
  },
  {
    id: "single-fx-star-border",
    title: "星光描边",
    registryName: "fx-star-border",
    category: "motion",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/motion/surfaces/star-border.tsx",
    description: "星光沿圆角边框巡航。上传中的附件磁贴用它做加载框。",
    keywords: "star border glow upload 星光 描边 上传 动效",
    usageSnippet: `import { StarBorder } from "@/components/motion/surfaces/star-border"

<StarBorder className="rounded-xl bg-card px-4 py-2">上传中</StarBorder>`,
    render: () => <StarBorderFrame />,
    variants: [
      { id: "lap", label: "lap", render: () => <StarBorderFrame /> },
      {
        id: "brighten",
        label: "brighten",
        render: () => <StarBorderFrame hover="brighten" />,
      },
      {
        id: "reveal",
        label: "reveal",
        render: () => <StarBorderFrame hover="reveal" />,
      },
      {
        id: "none",
        label: "none",
        render: () => <StarBorderFrame hover="none" />,
      },
      {
        id: "counterclockwise",
        label: "逆时针",
        render: () => <StarBorderFrame direction="counterclockwise" />,
      },
    ],
  },
  {
    id: "single-fx-spotlight-card",
    title: "聚光灯微光卡",
    registryName: "fx-spotlight-card",
    category: "motion",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/motion/surfaces/spotlight-card.tsx",
    description: "鼠标移入实时渲染跟随指针的 --glow 微光光斑，零重渲染。",
    keywords: "spotlight card glow hover 聚光灯 卡片 光效 动效",
    usageSnippet: `import { SpotlightCard } from "@/components/motion/surfaces/spotlight-card"

<SpotlightCard>鼠标移入体验微光追踪</SpotlightCard>`,
    render: () => (
      <SpotlightCard className="w-full max-w-[250px] p-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium">鼠标移入此区域</span>
          <TrendingUpIcon className="size-3.5 text-success" />
        </div>
        <p className="mt-1.5 text-xs text-muted-foreground">
          光斑颜色自动适配三套主题的 <code>--glow</code> 令牌。
        </p>
      </SpotlightCard>
    ),
  },
  {
    id: "single-fx-count-up",
    title: "数值平滑滚动",
    registryName: "fx-count-up",
    category: "motion",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/motion/text/count-up.tsx",
    description: "专为看板 KPI 设计的等宽缓动数字递增，内置减少动态回退。",
    keywords: "count-up number metric kpi 数字滚动 指标 动效",
    usageSnippet: `import { CountUp } from "@/components/motion/text/count-up"

<CountUp value={99.4} decimals={1} suffix="%" />`,
    render: () => <CountUpMicro />,
  },
  {
    id: "single-fx-trend-sparkline",
    title: "趋势迷你折线",
    registryName: "fx-trend-sparkline",
    category: "motion",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/motion/surfaces/trend-sparkline.tsx",
    description:
      "按容器宽度实时测量的纯 SVG 折线：缺测断线、首绘描线，只用主题语义色。",
    keywords: "sparkline trend chart token 趋势 折线 迷你图 动效",
    usageSnippet: `import { TrendSparkline } from "@/components/motion/surfaces/trend-sparkline"

<TrendSparkline values={[18, 24, 21, 30]} tone="primary" />`,
    render: () => <TrendSparklineMicro />,
  },

  /* --------------------------------------------------------------------------
   * C. 表单与 v4 粘合剂原语
   * -------------------------------------------------------------------------- */
  {
    id: "single-button",
    title: "按钮",
    registryName: "button",
    category: "form-glue",
    sourceOrigin: "official-v4",
    sourcePath: "registry-web/registry/ui/button.tsx",
    description: "涵盖 6 种语义变体及专为高密度工作台增设的 xs 微缩尺寸。",
    keywords: "button action primary outline ghost 按钮 操作",
    usageSnippet: `import { Button } from "@/components/ui/button"

<Button size="sm">发送指令</Button>
<Button variant="outline" size="xs">紧凑操作</Button>`,
    render: () => (
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button size="sm">主操作</Button>
        <Button variant="secondary" size="sm">
          次要
        </Button>
        <Button variant="outline" size="xs">
          微缩 xs
        </Button>
        <Button variant="destructive" size="xs">
          终止
        </Button>
        <Button variant="outline" size="icon-xs" aria-label="复制">
          <CopyIcon />
        </Button>
      </div>
    ),
  },
  {
    id: "single-button-group",
    title: "分段按钮组",
    registryName: "button-group",
    category: "form-glue",
    sourceOrigin: "official-v4",
    sourcePath: "registry-web/registry/ui/button-group.tsx",
    description: "自动消融相邻圆角与边框，构建紧凑的多段工具栏开关。",
    keywords: "button-group segmented toolbar 按钮组 分段 工具栏",
    usageSnippet: `import { ButtonGroup, ButtonGroupSeparator } from "@/components/ui/button-group"`,
    render: () => (
      <ButtonGroup>
        <Button variant="outline" size="xs">
          全部日志
        </Button>
        <ButtonGroupSeparator />
        <Button variant="outline" size="xs">
          仅告警
        </Button>
        <ButtonGroupSeparator />
        <Button variant="outline" size="xs">
          慢查询
        </Button>
      </ButtonGroup>
    ),
  },
  {
    id: "single-field",
    title: "标准表单域",
    registryName: "field",
    category: "form-glue",
    sourceOrigin: "official-v4",
    sourcePath: "registry-web/registry/ui/field.tsx",
    description: "统一收口表单标题、输入控件、辅助说明与校验提示间距。",
    keywords: "field form label description 表单项 字段",
    usageSnippet: `import { Field, FieldLabel, FieldDescription } from "@/components/ui/field"`,
    render: () => (
      <Field className="w-full max-w-[250px]">
        <FieldLabel className="text-xs">MCP 服务端点</FieldLabel>
        <InputGroup className="h-8 bg-background">
          <InputGroupAddon align="inline-start">
            <KeyRoundIcon className="size-3.5" />
          </InputGroupAddon>
          <InputGroupInput
            defaultValue="https://mcp.local/sse"
            className="text-xs"
          />
        </InputGroup>
        <FieldDescription className="text-[11px]">
          支持标准 SSE 与 Streamable HTTP。
        </FieldDescription>
      </Field>
    ),
  },
  {
    id: "single-select",
    title: "下拉选择器",
    registryName: "select",
    category: "form-glue",
    sourceOrigin: "official-v4",
    sourcePath: "registry-web/registry/ui/select.tsx",
    description: "支持分组、选中对勾指示与键盘检索的下拉菜单选择控件。",
    keywords: "select dropdown model picker 下拉框 选择器 模型切换",
    usageSnippet: `import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select"`,
    render: () => (
      <Select defaultValue="claude-sonnet">
        <SelectTrigger size="sm" className="w-[210px] bg-background text-xs">
          <SelectValue placeholder="选择推理模型" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="claude-sonnet" className="text-xs">
            Claude 4.5 Sonnet (平衡)
          </SelectItem>
          <SelectItem value="gemini-pro" className="text-xs">
            Gemini 3 Pro (长窗口)
          </SelectItem>
          <SelectItem value="deepseek-r2" className="text-xs">
            DeepSeek R2 (深度推理)
          </SelectItem>
        </SelectContent>
      </Select>
    ),
  },
  {
    id: "single-switch",
    title: "状态开关",
    registryName: "switch",
    category: "form-glue",
    sourceOrigin: "official-v4",
    sourcePath: "registry-web/registry/ui/switch.tsx",
    description: "提供标准与 sm 微缩两种尺寸的即时布尔状态切换器。",
    keywords: "switch toggle boolean 开关 切换",
    usageSnippet: `import { Switch } from "@/components/ui/switch"

<Switch defaultChecked />`,
    render: () => <SwitchMicro />,
  },
  {
    id: "single-slider",
    title: "数值滑块",
    registryName: "slider",
    category: "form-glue",
    sourceOrigin: "official-v4",
    sourcePath: "registry-web/registry/ui/slider.tsx",
    description: "用于调节模型 Temperature、Top-P 或分栏权重的连续滑块。",
    keywords: "slider range temperature 滑块 范围 调节",
    usageSnippet: `import { Slider } from "@/components/ui/slider"

<Slider defaultValue={[0.7]} max={1} step={0.05} />`,
    render: () => <SliderMicro />,
  },
  {
    id: "single-checkbox",
    title: "复选框",
    registryName: "checkbox",
    category: "form-glue",
    sourceOrigin: "official-v4",
    sourcePath: "registry-web/registry/ui/checkbox.tsx",
    description: "用于工具权限勾选、批量任务选择的多选框原语。",
    keywords: "checkbox multi-select permission 复选框 勾选 多选",
    usageSnippet: `import { Checkbox } from "@/components/ui/checkbox"

<Checkbox defaultChecked />`,
    render: () => <CheckboxMicro />,
  },
  {
    id: "single-input",
    title: "单行输入框",
    registryName: "input",
    category: "form-glue",
    sourceOrigin: "official-v4",
    sourcePath: "registry-web/registry/ui/input.tsx",
    description: "带精细焦点光环、错误校验态与文件上传样式的基础输入框。",
    keywords: "input text search 单行输入 文本框",
    usageSnippet: `import { Input } from "@/components/ui/input"

<Input placeholder="输入会话名称…" />`,
    render: () => (
      <div className="flex w-full max-w-[240px] flex-col gap-2">
        <Input
          defaultValue="Agent Registry v4"
          aria-label="项目名称"
          className="h-8 bg-background text-xs"
        />
        <Input
          placeholder="只读禁用态示例"
          disabled
          className="h-8 text-xs"
        />
      </div>
    ),
  },
  {
    id: "single-textarea",
    title: "多行文本域",
    registryName: "textarea",
    category: "form-glue",
    sourceOrigin: "official-v4",
    sourcePath: "registry-web/registry/ui/textarea.tsx",
    description: "支持 System Prompt 编辑与多行上下文输入的弹性文本区。",
    keywords: "textarea multiline prompt 多行文本 提示词",
    usageSnippet: `import { Textarea } from "@/components/ui/textarea"

<Textarea placeholder="编写系统角色指令…" />`,
    render: () => (
      <Textarea
        defaultValue="你是一名严谨的组件架构师，所有样式必须遵循 OKLCH 语义令牌。"
        aria-label="系统提示词"
        rows={3}
        className="max-w-[250px] resize-none bg-background text-xs"
      />
    ),
  },
  {
    id: "single-label",
    title: "表单标签",
    registryName: "label",
    category: "form-glue",
    sourceOrigin: "official-v4",
    sourcePath: "registry-web/registry/ui/label.tsx",
    description: "关联表单控件点击热区并自动联动 peer-disabled 禁用透明度。",
    keywords: "label form accessibility 标签 表单标题",
    usageSnippet: `import { Label } from "@/components/ui/label"

<Label htmlFor="api-key">API 密钥</Label>`,
    render: () => (
      <div className="flex w-full max-w-[230px] flex-col gap-1.5 rounded-xl border bg-background p-3">
        <div className="flex items-center justify-between">
          <Label htmlFor="lbl-demo" className="text-xs">
            工作区标识 <span className="text-destructive">*</span>
          </Label>
          <span className="font-mono text-[11px] text-muted-foreground">
            slug
          </span>
        </div>
        <Input
          id="lbl-demo"
          defaultValue="shadcn-agent-ui"
          className="h-7 font-mono text-xs"
        />
      </div>
    ),
  },

  /* --------------------------------------------------------------------------
   * D. 展示与状态反馈原语
   * -------------------------------------------------------------------------- */
  {
    id: "single-badge",
    title: "状态徽章",
    registryName: "badge",
    category: "feedback-display",
    sourceOrigin: "official-v4",
    sourcePath: "registry-web/registry/ui/badge.tsx",
    description: "紧凑标记智能体运行态、工具权限等级或语义分类标签。",
    keywords: "badge tag status pill 徽章 标签 状态",
    usageSnippet: `import { Badge } from "@/components/ui/badge"

<Badge variant="outline" className="bg-success/15 text-success">已就绪</Badge>`,
    render: () => (
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        <Badge>Primary</Badge>
        <Badge variant="secondary">Secondary</Badge>
        <Badge
          variant="outline"
          className="border-success/30 bg-success/12 text-success"
        >
          已通过
        </Badge>
        <Badge
          variant="outline"
          className="border-warning/30 bg-warning/15 text-warning"
        >
          待审批
        </Badge>
        <Badge variant="destructive">拦截</Badge>
      </div>
    ),
  },
  {
    id: "single-anchor-badge",
    title: "锚点角标",
    registryName: "anchor-badge",
    category: "feedback-display",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/ui/anchor-badge.tsx",
    description: "贴在头像或图标角落的未读计数、短标签与状态圆点。",
    keywords: "badge anchor notification dot count heroui 角标 未读 通知 状态点",
    usageSnippet: `import { AnchorBadge } from "@/components/ui/anchor-badge"

<AnchorBadge.Anchor>
  <Avatar>
    <AvatarFallback>林</AvatarFallback>
  </Avatar>
  <AnchorBadge color="danger" size="sm">5</AnchorBadge>
</AnchorBadge.Anchor>`,
    render: () => (
      <div className="flex items-center justify-center gap-5">
        <AnchorBadge.Anchor>
          <Avatar>
            <AvatarFallback>林</AvatarFallback>
          </Avatar>
          <AnchorBadge color="danger" size="sm">
            5
          </AnchorBadge>
        </AnchorBadge.Anchor>
        <AnchorBadge.Anchor>
          <Avatar>
            <AvatarFallback>周</AvatarFallback>
          </Avatar>
          <AnchorBadge color="accent" size="sm" variant="soft">
            新
          </AnchorBadge>
        </AnchorBadge.Anchor>
        <AnchorBadge.Anchor>
          <Avatar>
            <AvatarFallback>陈</AvatarFallback>
          </Avatar>
          <AnchorBadge color="success" placement="bottom-right" size="sm" />
        </AnchorBadge.Anchor>
      </div>
    ),
  },
  {
    id: "single-item",
    title: "三段式列表项",
    registryName: "item",
    category: "feedback-display",
    sourceOrigin: "official-v4",
    sourcePath: "registry-web/registry/ui/item.tsx",
    description: "标准化封装左侧图标槽、双行正文与右侧动作按钮的列表行。",
    keywords: "item list row action 列表项 条目 三段式",
    usageSnippet: `import { Item, ItemMedia, ItemContent, ItemTitle, ItemDescription, ItemActions } from "@/components/ui/item"`,
    render: () => (
      <Item
        variant="outline"
        size="sm"
        className="w-full max-w-[265px] bg-background"
      >
        <ItemMedia variant="icon">
          <ZapIcon />
        </ItemMedia>
        <ItemContent>
          <ItemTitle className="text-xs">沙盒终端执行器</ItemTitle>
          <ItemDescription className="text-[11px]">
            超时阈值 30s · 只读挂载
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button variant="ghost" size="icon-xs" aria-label="更多">
            <MoreHorizontalIcon />
          </Button>
        </ItemActions>
      </Item>
    ),
  },
  {
    id: "single-empty",
    title: "空状态占位",
    registryName: "empty",
    category: "feedback-display",
    sourceOrigin: "official-v4",
    sourcePath: "registry-web/registry/ui/empty.tsx",
    description: "当检索无结果或列表为空时提供优雅引导与快捷创建入口。",
    keywords: "empty placeholder zero-state 空状态 占位 无数据",
    usageSnippet: `import { Empty, EmptyHeader, EmptyMedia, EmptyTitle, EmptyDescription } from "@/components/ui/empty"`,
    render: () => (
      <Empty className="min-h-0 w-full max-w-[255px] rounded-2xl border border-dashed bg-background px-3 py-4">
        <EmptyHeader>
          <EmptyMedia variant="icon" className="size-8">
            <InboxIcon className="size-4" />
          </EmptyMedia>
          <EmptyTitle className="text-xs">暂无运行中的子任务</EmptyTitle>
          <EmptyDescription className="text-[11px]">
            派发指令后将在此实时追踪进度。
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button variant="outline" size="xs">
            新建任务
          </Button>
        </EmptyContent>
      </Empty>
    ),
  },
  {
    id: "single-card",
    title: "自适应卡片",
    registryName: "card",
    category: "feedback-display",
    sourceOrigin: "official-v4",
    sourcePath: "registry-web/registry/ui/card.tsx",
    description: "含 CardAction 插槽时自动变为标题与右上操作双列对齐网格。",
    keywords: "card panel container action 卡片 容器 面板",
    usageSnippet: `import { Card, CardHeader, CardTitle, CardDescription, CardAction, CardContent } from "@/components/ui/card"`,
    render: () => (
      <Card className="w-full max-w-[260px] gap-3 py-3.5">
        <CardHeader className="px-4">
          <CardTitle className="text-xs">Token 消耗概览</CardTitle>
          <CardDescription className="text-[11px]">
            今日累计推理调用
          </CardDescription>
          <CardAction>
            <Badge variant="secondary" className="text-[11px] tabular-nums">
              +12%
            </Badge>
          </CardAction>
        </CardHeader>
        <CardContent className="px-4 font-mono text-lg font-semibold tabular-nums">
          148,920
        </CardContent>
      </Card>
    ),
  },
  {
    id: "single-avatar",
    title: "头像",
    registryName: "avatar",
    category: "feedback-display",
    sourceOrigin: "official-v4",
    sourcePath: "registry-web/registry/ui/avatar.tsx",
    description: "支持图片加载失败优雅回退文字及多智能体协作叠放展示。",
    keywords: "avatar user agent profile 头像 角色 叠放",
    usageSnippet: `import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"`,
    render: () => (
      <div className="flex items-center -space-x-2">
        <Avatar className="size-9 ring-2 ring-card">
          <AvatarFallback className="bg-primary text-xs text-primary-foreground">
            主控
          </AvatarFallback>
        </Avatar>
        <Avatar className="size-9 ring-2 ring-card">
          <AvatarFallback className="bg-info text-xs text-info-foreground">
            检索
          </AvatarFallback>
        </Avatar>
        <Avatar className="size-9 ring-2 ring-card">
          <AvatarFallback className="bg-success text-xs text-success-foreground">
            审校
          </AvatarFallback>
        </Avatar>
        <Avatar className="size-9 ring-2 ring-card">
          <AvatarFallback className="bg-muted text-xs text-muted-foreground">
            +3
          </AvatarFallback>
        </Avatar>
      </div>
    ),
  },
  {
    id: "single-kbd",
    title: "键盘快捷键",
    registryName: "kbd",
    category: "feedback-display",
    sourceOrigin: "official-v4",
    sourcePath: "registry-web/registry/ui/kbd.tsx",
    description: "渲染统一高度与圆角的物理按键帽及组合快捷键提示。",
    keywords: "kbd shortcut hotkey keycap 快捷键 按键",
    usageSnippet: `import { Kbd, KbdGroup } from "@/components/ui/kbd"

<KbdGroup><Kbd>⌘</Kbd><Kbd>K</Kbd></KbdGroup>`,
    render: () => (
      <div className="flex flex-col items-center gap-2.5">
        <div className="flex items-center gap-2 rounded-xl border bg-background px-3 py-2 text-xs">
          <SearchIcon className="size-3.5 text-muted-foreground" />
          <span className="text-muted-foreground">唤起指令面板</span>
          <KbdGroup className="ml-2">
            <Kbd>⌘</Kbd>
            <Kbd>K</Kbd>
          </KbdGroup>
        </div>
        <KbdGroup>
          <Kbd>Shift</Kbd>
          <span>+</span>
          <Kbd>Enter</Kbd>
          <span className="ml-1 text-xs text-muted-foreground">换行</span>
        </KbdGroup>
      </div>
    ),
  },
  {
    id: "single-spinner",
    title: "轻量加载环",
    registryName: "spinner",
    category: "feedback-display",
    sourceOrigin: "official-v4",
    sourcePath: "registry-web/registry/ui/spinner.tsx",
    description: "可直接嵌入按钮、徽章或思考步骤的纯 SVG 旋转指示器。",
    keywords: "spinner loading busy 加载 旋转 等待",
    usageSnippet: `import { Spinner } from "@/components/ui/spinner"

<Button disabled><Spinner /> 执行中</Button>`,
    render: () => (
      <div className="flex items-center gap-3">
        <Button variant="secondary" size="sm" disabled>
          <Spinner />
          <span>编译注册表中…</span>
        </Button>
        <Badge variant="outline" className="gap-1.5 py-1">
          <Spinner className="size-3 text-info" />
          <span>同步中</span>
        </Badge>
      </div>
    ),
  },
  {
    id: "single-skeleton",
    title: "骨架屏",
    registryName: "skeleton",
    category: "feedback-display",
    sourceOrigin: "official-v4",
    sourcePath: "registry-web/registry/ui/skeleton.tsx",
    description: "在异步拉取会话或工具结果到达前保持版面零跳动的占位块。",
    keywords: "skeleton shimmer placeholder loading 骨架屏 加载占位",
    usageSnippet: `import { Skeleton } from "@/components/ui/skeleton"

<Skeleton className="h-4 w-48" />`,
    render: () => (
      <div className="flex w-full max-w-[240px] items-center gap-3 rounded-2xl border bg-background p-3.5">
        <Skeleton className="size-9 shrink-0 rounded-full" />
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton className="h-3.5 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      </div>
    ),
  },
  {
    id: "single-separator",
    title: "分割线",
    registryName: "separator",
    category: "feedback-display",
    sourceOrigin: "official-v4",
    sourcePath: "registry-web/registry/ui/separator.tsx",
    description: "支持水平区块切分与工具栏内垂直等高自适应分隔线。",
    keywords: "separator divider hr 分割线 分隔符",
    usageSnippet: `import { Separator } from "@/components/ui/separator"

<Separator orientation="vertical" />`,
    render: () => (
      <div className="flex w-full max-w-[240px] flex-col gap-2.5 rounded-2xl border bg-background p-3.5 text-xs">
        <div className="font-medium">Agent Runtime v4</div>
        <Separator />
        <div className="flex h-4 items-center gap-3 text-muted-foreground">
          <span>状态</span>
          <Separator orientation="vertical" />
          <span>工具 (12)</span>
          <Separator orientation="vertical" />
          <span>日志</span>
        </div>
      </div>
    ),
  },

  /* --------------------------------------------------------------------------
   * E. 导航与浮层容器原语
   * -------------------------------------------------------------------------- */
  {
    id: "single-breadcrumb",
    title: "面包屑",
    registryName: "breadcrumb",
    category: "nav-overlay",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/ui/breadcrumb.tsx",
    description: "祖先路径自动插入分隔符，点某一级就把当前位置切过去。",
    keywords: "breadcrumb trail nav path boardui 面包屑 路径 导航",
    usageSnippet: `import { Breadcrumb, BreadcrumbItem } from "@/components/ui/breadcrumb"

<Breadcrumb>
  <BreadcrumbItem href="/workspace" icon={FolderIcon}>工作区</BreadcrumbItem>
  <BreadcrumbItem href="/agents">智能体</BreadcrumbItem>
  <BreadcrumbItem current>会话设置</BreadcrumbItem>
</Breadcrumb>`,
    render: () => <BreadcrumbMicro />,
  },
  {
    id: "single-underline-tabs",
    title: "下划线页签",
    registryName: "underline-tabs",
    category: "nav-overlay",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/ui/underline-tabs.tsx",
    description: "下划线页签可带图标和计数。菜单变体在同一条下划线上打开笔记、编辑和查看。",
    keywords: "underline tabs menubar shortcut disabled 下划线 页签 菜单 快捷键",
    usageSnippet: `import { UnderlineMenuBar, UnderlineMenu, UnderlineMenuTrigger, UnderlineMenuContent, UnderlineMenuItem, UnderlineMenuSeparator } from "@/components/ui/underline-tabs"

<UnderlineMenuBar aria-label="笔记菜单">
  <UnderlineMenu>
    <UnderlineMenuTrigger>笔记</UnderlineMenuTrigger>
    <UnderlineMenuContent>
      <UnderlineMenuItem shortcut="⌘N">新建笔记</UnderlineMenuItem>
      <UnderlineMenuItem disabled>最近笔记</UnderlineMenuItem>
      <UnderlineMenuSeparator />
      <UnderlineMenuItem shortcut="⌘S">保存</UnderlineMenuItem>
    </UnderlineMenuContent>
  </UnderlineMenu>
</UnderlineMenuBar>`,
    render: () => <UnderlineTabsMicro />,
    variants: [
      { id: "tabs", label: "页签", render: () => <UnderlineTabsMicro /> },
      { id: "menu", label: "菜单", render: () => <UnderlineMenuMicro /> },
    ],
  },
  {
    id: "single-pill-tab",
    title: "胶囊页签",
    registryName: "pill-tab",
    category: "nav-overlay",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/ui/pill-tab.tsx",
    description: "圆角或方角胶囊切换视图，选中底滑到当前项。",
    keywords: "pill tab switcher boardui 胶囊 页签 切换 筛选",
    usageSnippet: `import { PillTabList, PillTab } from "@/components/ui/pill-tab"

<PillTabList aria-label="面板">
  <PillTab variant="blue" isSelected={tab === "changes"} onSelect={() => setTab("changes")}>
    变更
  </PillTab>
  <PillTab variant="blue" isSelected={tab === "browser"} onSelect={() => setTab("browser")}>
    浏览器
  </PillTab>
</PillTabList>`,
    render: () => <PillTabMicro />,
  },
  {
    id: "single-tabs",
    title: "标签页切换",
    registryName: "tabs",
    category: "nav-overlay",
    sourceOrigin: "official-v4",
    sourcePath: "registry-web/registry/ui/tabs.tsx",
    description: "同一套页签收进 29 种外观：描边、胶囊、下划线、纵向、滚动、展开和滑动指示。",
    keywords: "tabs switch view tabs-01 solid underline vertical 标签页 选项卡 变体",
    usageSnippet: `import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"

<Tabs defaultValue="explore">
  <TabsList variant="solid">
    <TabsTrigger value="explore">探索</TabsTrigger>
    <TabsTrigger value="favorites">收藏</TabsTrigger>
  </TabsList>
  <TabsContent value="explore">发现新的想法和还没看过的材料。</TabsContent>
</Tabs>`,
    render: () => <TabsPreviewStage preview={TABS_PREVIEWS[0]} />,
    variants: TABS_PREVIEWS.map((preview) => ({
      id: preview.id,
      label: preview.label,
      render: () => <TabsPreviewStage preview={preview} />,
    })),
  },
  {
    id: "single-dropdown-menu",
    title: "下拉操作菜单",
    registryName: "dropdown-menu",
    category: "nav-overlay",
    sourceOrigin: "official-v4",
    sourcePath: "registry-web/registry/ui/dropdown-menu.tsx",
    description: "点击按钮展开带图标、快捷键角标与危险高亮项的操作菜单。",
    keywords: "dropdown-menu context menu actions 下拉菜单 右键菜单 操作",
    usageSnippet: `import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu"`,
    render: () => (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm">
            <Settings2Icon />
            <span>会话操作菜单</span>
            <ChevronDownIcon className="text-muted-foreground" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-48">
          <DropdownMenuLabel className="text-xs">当前工作流</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem className="text-xs">
            <CopyIcon />
            <span>导出对话 Markdown</span>
            <DropdownMenuShortcut>⌘E</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem className="text-xs">
            <TerminalIcon />
            <span>打开沙盒终端</span>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" className="text-xs">
            <Trash2Icon />
            <span>清空历史上下文</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
  },
  {
    id: "single-tooltip",
    title: "悬停文字提示",
    registryName: "tooltip",
    category: "nav-overlay",
    sourceOrigin: "official-v4",
    sourcePath: "registry-web/registry/ui/tooltip.tsx",
    description: "鼠标悬停或聚焦纯图标按钮时零延迟展示功能说明与快捷键。",
    keywords: "tooltip hover hint 文字提示 悬停 气泡",
    usageSnippet: `import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from "@/components/ui/tooltip"`,
    render: () => (
      <TooltipProvider>
        <div className="flex items-center gap-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="icon-sm" aria-label="终端">
                <TerminalIcon />
              </Button>
            </TooltipTrigger>
            <TooltipContent>打开内置终端</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="icon-sm" aria-label="告警策略">
                <AlertTriangleIcon />
              </Button>
            </TooltipTrigger>
            <TooltipContent>查看沙盒安全拦截策略</TooltipContent>
          </Tooltip>
        </div>
      </TooltipProvider>
    ),
  },
  {
    id: "single-collapsible",
    title: "折叠面板",
    registryName: "collapsible",
    category: "nav-overlay",
    sourceOrigin: "official-v4",
    sourcePath: "registry-web/registry/ui/collapsible.tsx",
    description: "轻量收起或展开工具入参 JSON、环境配置等次要信息。",
    keywords: "collapsible accordion expand 折叠 展开 手风琴",
    usageSnippet: `import { Collapsible, CollapsibleTrigger, CollapsibleContent } from "@/components/ui/collapsible"`,
    render: () => <CollapsibleMicro />,
  },
  {
    id: "single-sheet",
    title: "侧滑抽屉",
    registryName: "sheet",
    category: "nav-overlay",
    sourceOrigin: "official-v4",
    sourcePath: "registry-web/registry/ui/sheet.tsx",
    description: "不离开当前对话上下文，从视口边缘滑出详情检视或配置面板。",
    keywords: "sheet drawer slideover 抽屉 侧滑 面板",
    usageSnippet: `import { Sheet, SheetTrigger, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"`,
    render: () => (
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="outline" size="sm">
            <PanelLeftIcon />
            <span>点击滑出配置抽屉</span>
          </Button>
        </SheetTrigger>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>智能体运行时配置</SheetTitle>
            <SheetDescription>
              此处演示官方 Sheet 抽屉组件的无障碍焦点锁定与平滑进出场过渡。
            </SheetDescription>
          </SheetHeader>
        </SheetContent>
      </Sheet>
    ),
  },
  {
    id: "single-resizable",
    title: "可拖拽分栏器",
    registryName: "resizable",
    category: "nav-overlay",
    sourceOrigin: "official-v4",
    sourcePath: "registry-web/registry/ui/resizable.tsx",
    description: "左右或上下自由拖拽调整对话流与代码产物面板的宽度占比。",
    keywords: "resizable split pane handle 分栏 拖拽 双栏",
    usageSnippet: `import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "@/components/ui/resizable"`,
    render: () => (
      <ResizablePanelGroup
        orientation="horizontal"
        className="h-24 w-full max-w-[255px] rounded-2xl border bg-background"
      >
        <ResizablePanel defaultSize={50} minSize={25}>
          <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
            对话流
          </div>
        </ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel defaultSize={50} minSize={25}>
          <div className="flex h-full items-center justify-center text-xs font-medium">
            产物区
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>
    ),
  },
  {
    id: "single-scroll-area",
    title: "自定义滚动区",
    registryName: "scroll-area",
    category: "nav-overlay",
    sourceOrigin: "official-v4",
    sourcePath: "registry-web/registry/ui/scroll-area.tsx",
    description: "右上角在纵向笔记和横向卡片条之间切换，滑轨跟着方向走。",
    keywords: "scroll-area scrollbar 滚动区 滚动条",
    usageSnippet: `import { ScrollArea } from "@/components/ui/scroll-area"`,
    render: () => <ScrollFrame mode="vertical" />,
    variants: [
      { id: "vertical", label: "纵向", render: () => <ScrollFrame mode="vertical" /> },
      { id: "horizontal", label: "横向", render: () => <ScrollFrame mode="horizontal" /> },
    ],
  },
  {
    id: "single-sidebar",
    title: "工作台侧边栏",
    registryName: "sidebar",
    category: "nav-overlay",
    sourceOrigin: "official-v4",
    sourcePath: "registry-web/registry/ui/sidebar.tsx",
    description: "支持桌面折叠纯图标态与移动端抽屉态的应用级树形导航骨架。",
    keywords: "sidebar nav menu inset 侧边栏 导航 菜单",
    usageSnippet: `import { SidebarProvider, Sidebar, SidebarContent, SidebarInset } from "@/components/ui/sidebar"`,
    render: () => (
      <div className="flex h-28 w-full max-w-[255px] overflow-hidden rounded-2xl border bg-sidebar text-sidebar-foreground">
        <div className="flex w-24 flex-col justify-between border-r border-sidebar-border p-2.5 text-[11px]">
          <div className="flex flex-col gap-1">
            <div className="rounded-md bg-sidebar-accent px-2 py-1 font-medium text-sidebar-accent-foreground">
              会话列表
            </div>
            <div className="px-2 py-1 text-muted-foreground">知识库</div>
          </div>
          <div className="flex items-center gap-1 px-1 font-mono text-[10px] text-muted-foreground">
            <FolderGit2Icon className="size-3" />
            <span>main</span>
          </div>
        </div>
        <div className="flex flex-1 items-center justify-center bg-background p-2 text-xs text-muted-foreground">
          SidebarInset 画布
        </div>
      </div>
    ),
  },
]

function DeliverableCardFrame() {
  const [opened, setOpened] = React.useState("悬停查看预览")
  return (
    <div className="flex w-full max-w-[300px] flex-col gap-2">
      <TurnDeliverableCard
        item={{
          id: "demo-deliv",
          kind: "survey",
          title: "乘波体前缘热流与升阻比权衡综述",
          summary: "已对齐 3 篇文献无量纲基准",
          version: 2,
          verifiedCount: 3,
          pages: "12",
          size: "1.8 MB",
          modified: "今天",
          versions: [
            { id: "v2", label: "v2", note: "补了升阻比对照", author: "文献情报", time: "今天" },
            { id: "v1", label: "v1", note: "初稿", author: "文献情报", time: "昨天" },
          ],
        }}
        onOpen={() => setOpened("已打开详情")}
        onDownload={() => setOpened("已开始下载")}
      />
      <p className="truncate text-xs text-muted-foreground">{opened}</p>
    </div>
  )
}
