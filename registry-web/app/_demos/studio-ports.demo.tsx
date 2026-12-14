"use client"

import * as React from "react"
import {
  ArrowUpDownIcon,
  CopyIcon,
  FilePlusIcon,
  FolderMinusIcon,
  HardDriveIcon,
  LinkIcon,
  MinusIcon,
  PlusIcon,
  Trash2Icon,
} from "lucide-react"

import { cn } from "@/registry/lib/utils"
import { Button } from "@/registry/ui/button"
import { Carousel, CarouselItem } from "@/registry/ui/carousel"
import {
  ContextMenu,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/registry/ui/context-menu"
import { CitationBadge } from "@/registry/ui/citation-mark"
import { DocumentHoverCard } from "@/registry/ui/document-hover-card"
import { PaperHoverCard } from "@/registry/ui/reference-hover-card"
import { FileTree, FileTreeFile, FileTreeFolder } from "@/registry/ui/file-tree"
import { ScrollArea } from "@/registry/ui/scroll-area"

const GALLERY_BASE = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/$/, "")

const FIGURES = [
  { id: "petra", kicker: "01", title: "佩特拉", src: `${GALLERY_BASE}/gallery/figure-58.png` },
  { id: "giza", kicker: "02", title: "吉萨", src: `${GALLERY_BASE}/gallery/figure-59.png` },
  { id: "chichen", kicker: "03", title: "奇琴伊察", src: `${GALLERY_BASE}/gallery/figure-60.png` },
  { id: "wall", kicker: "04", title: "长城", src: `${GALLERY_BASE}/gallery/figure-61.png` },
] as const

function FigureSlide({
  figure,
  caption = false,
}: {
  figure: (typeof FIGURES)[number]
  caption?: boolean
}) {
  return (
    <div className="relative h-full min-h-36 overflow-hidden rounded-lg border bg-muted">
      <img src={figure.src} alt={figure.title} className="absolute inset-0 size-full object-cover" />
      <div
        className={cn(
          "absolute inset-x-0 bottom-0 px-3 pt-8 pb-2",
          caption ? "bg-card/85" : "bg-linear-to-t from-card via-card/80 to-transparent"
        )}
      >
        <div className="font-mono text-xs text-muted-foreground">{figure.kicker}</div>
        <div className="text-sm font-medium">{figure.title}</div>
      </div>
    </div>
  )
}

export type CarouselDemoMode = "multi" | "vertical" | "peek" | "thumbs" | "caption" | "progress" | "scale"

export function CarouselFrame({ mode }: { mode: CarouselDemoMode }) {
  const [index, setIndex] = React.useState(0)
  const frame = (node: React.ReactNode) => (
    <div className="flex min-h-80 w-full max-w-[280px] flex-col justify-center">{node}</div>
  )
  if (mode === "thumbs") {
    return frame(
      <div className="flex w-full flex-col gap-2">
        <Carousel
          aria-label="图版"
          index={index}
          onIndexChange={setIndex}
          showDots={false}
          align="center"
        >
          {FIGURES.map((figure) => (
            <CarouselItem key={figure.id}>
              <FigureSlide figure={figure} />
            </CarouselItem>
          ))}
        </Carousel>
        <div className="flex gap-1.5">
          {FIGURES.map((figure, itemIndex) => (
            <button
              key={figure.id}
              type="button"
              aria-label={figure.title}
              aria-current={itemIndex === index}
              onClick={() => setIndex(itemIndex)}
              className={cn(
                "relative h-12 min-w-0 flex-1 overflow-hidden rounded-md border",
                itemIndex === index ? "border-primary" : "opacity-60 hover:opacity-100"
              )}
            >
              <img src={figure.src} alt="" className="size-full object-cover" />
            </button>
          ))}
        </div>
      </div>
    )
  }

  const shared = {
    "aria-label": "图版",
    className: "w-full max-w-[280px]",
  } as const

  switch (mode) {
    case "multi":
      return frame(
        <Carousel {...shared} align="start">
          {FIGURES.map((figure) => (
            <CarouselItem key={figure.id} className="w-1/2">
              <FigureSlide figure={figure} />
            </CarouselItem>
          ))}
        </Carousel>
      )
    case "vertical":
      return frame(
        <Carousel {...shared} orientation="vertical" fade align="center">
          {FIGURES.map((figure) => (
            <CarouselItem key={figure.id} className="h-1/2">
              <FigureSlide figure={figure} />
            </CarouselItem>
          ))}
        </Carousel>
      )
    case "peek":
      return frame(
        <Carousel {...shared} align="center">
          {FIGURES.map((figure) => (
            <CarouselItem key={figure.id} className="w-[70%]">
              <FigureSlide figure={figure} />
            </CarouselItem>
          ))}
        </Carousel>
      )
    case "caption":
      return frame(
        <Carousel {...shared}>
          {FIGURES.map((figure) => (
            <CarouselItem key={figure.id}>
              <FigureSlide figure={figure} caption />
            </CarouselItem>
          ))}
        </Carousel>
      )
    case "progress":
      return frame(
        <Carousel {...shared} showDots={false} showProgress>
          {FIGURES.map((figure) => (
            <CarouselItem key={figure.id}>
              <FigureSlide figure={figure} />
            </CarouselItem>
          ))}
        </Carousel>
      )
    case "scale":
      return frame(
        <Carousel {...shared} align="center" scaleInactive showDots={false}>
          {FIGURES.map((figure) => (
            <CarouselItem key={figure.id} className="w-[58%]">
              <FigureSlide figure={figure} />
            </CarouselItem>
          ))}
        </Carousel>
      )
    default: {
      const unreachable: never = mode
      return unreachable
    }
  }
}

type ChangeStatus = "M" | "A" | "D" | "U"

interface ChangeItem {
  path: string
  status: ChangeStatus
  added: number
  removed: number
  staged: boolean
}

const INITIAL_CHANGES: ChangeItem[] = [
  { path: "papers/waverider.md", status: "M", added: 12, removed: 4, staged: true },
  { path: "papers/cooling.md", status: "A", added: 48, removed: 0, staged: true },
  { path: "notes/shock.md", status: "M", added: 7, removed: 15, staged: false },
  { path: "notes/legacy.md", status: "D", added: 0, removed: 20, staged: false },
  { path: "figures/edge.csv", status: "U", added: 3, removed: 1, staged: false },
]

function statusClass(status: ChangeStatus): string {
  switch (status) {
    case "M":
      return "text-info"
    case "A":
      return "text-success"
    case "D":
      return "text-destructive"
    case "U":
      return "text-warning"
    default: {
      const unreachable: never = status
      return unreachable
    }
  }
}

interface ChangeNode {
  id: string
  name: string
  change?: ChangeItem
  children?: ChangeNode[]
}

function buildChangeTree(items: ChangeItem[], prefix: string): ChangeNode[] {
  const root: ChangeNode = { id: prefix, name: prefix, children: [] }
  for (const change of items) {
    const parts = change.path.split("/")
    let node = root
    parts.forEach((part, index) => {
      const id = `${prefix}/${parts.slice(0, index + 1).join("/")}`
      let child = node.children?.find((item) => item.name === part)
      if (!child) {
        child =
          index === parts.length - 1
            ? { id, name: part, change }
            : { id, name: part, children: [] }
        node.children?.push(child)
      }
      node = child
    })
  }
  const compact = (node: ChangeNode): ChangeNode => {
    if (!node.children) return node
    let current = node
    while (current.children?.length === 1 && current.children[0]?.children) {
      const only = current.children[0]
      current = { ...only, name: `${current.name}/${only.name}` }
    }
    return { ...current, children: current.children?.map(compact) }
  }
  return (root.children ?? []).map(compact)
}

function collectChanges(node: ChangeNode): ChangeItem[] {
  if (node.change) return [node.change]
  return (node.children ?? []).flatMap(collectChanges)
}

function folderTone(node: ChangeNode): string | undefined {
  const statuses = new Set(collectChanges(node).map((item) => item.status))
  if (statuses.size !== 1) return undefined
  const status = statuses.values().next().value
  return status ? statusClass(status) : undefined
}

function collectPaths(node: ChangeNode): string[] {
  if (node.change) return [node.change.path]
  return (node.children ?? []).flatMap(collectPaths)
}

function LineStats({ added, removed }: { added: number; removed: number }) {
  return (
    <span className="flex shrink-0 gap-1.5 font-mono text-xs tabular-nums">
      {added > 0 ? <span className="text-success">+{added}</span> : null}
      {removed > 0 ? <span className="text-destructive">−{removed}</span> : null}
    </span>
  )
}

function ChangeNodes({
  nodes,
  staged,
  onToggle,
}: {
  nodes: ChangeNode[]
  staged: boolean
  onToggle: (paths: string[], next: boolean) => void
}) {
  return nodes.map((node) => {
    if (node.change) {
      const { status, added, removed, path } = node.change
      return (
        <FileTreeFile
          key={node.id}
          id={node.id}
          name={<span className={cn(status === "D" && "line-through opacity-70")}>{node.name}</span>}
          suffix={
            <span className="flex items-center gap-1.5">
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                className="focus-visible:opacity-100 [@media(hover:hover)_and_(pointer:fine)]:opacity-0 [@media(hover:hover)_and_(pointer:fine)]:group-focus-visible/file-tree-row:opacity-100 [@media(hover:hover)_and_(pointer:fine)]:group-hover/file-tree-row:opacity-100"
                aria-label={staged ? `移出暂存 ${node.name}` : `暂存 ${node.name}`}
                onClick={(event) => {
                  event.stopPropagation()
                  onToggle([path], !staged)
                }}
              >
                {staged ? <MinusIcon /> : <PlusIcon />}
              </Button>
              <span className={cn("w-3 text-center font-mono text-xs font-semibold", statusClass(status))}>
                {status}
              </span>
              <LineStats added={added} removed={removed} />
            </span>
          }
        />
      )
    }
    return (
      <FileTreeFolder
        key={node.id}
        id={node.id}
        name={<span className={folderTone(node)}>{node.name}</span>}
        suffix={
          <span className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              className="focus-visible:opacity-100 [@media(hover:hover)_and_(pointer:fine)]:opacity-0 [@media(hover:hover)_and_(pointer:fine)]:group-focus-visible/file-tree-row:opacity-100 [@media(hover:hover)_and_(pointer:fine)]:group-hover/file-tree-row:opacity-100"
              aria-label={staged ? `移出暂存 ${node.name}` : `暂存 ${node.name}`}
              onClick={(event) => {
                event.stopPropagation()
                onToggle(collectPaths(node), !staged)
              }}
            >
              {staged ? <MinusIcon /> : <PlusIcon />}
            </Button>
            <span className="text-xs text-muted-foreground tabular-nums">{collectPaths(node).length}</span>
          </span>
        }
      >
        <ChangeNodes nodes={node.children ?? []} staged={staged} onToggle={onToggle} />
      </FileTreeFolder>
    )
  })
}

function ChangesTree() {
  const [changes, setChanges] = React.useState(INITIAL_CHANGES)
  const toggle = (paths: string[], staged: boolean) => {
    setChanges((items) => items.map((item) => (paths.includes(item.path) ? { ...item, staged } : item)))
  }
  const groups = [
    { id: "staged", title: "已暂存", staged: true, items: changes.filter((item) => item.staged) },
    { id: "work", title: "工作区", staged: false, items: changes.filter((item) => !item.staged) },
  ]
  return (
    <div className="flex w-full max-w-[280px] flex-col gap-3">
      {groups.map((group) => {
        const nodes = buildChangeTree(group.items, group.id)
        const open = nodes.flatMap(function ids(node: ChangeNode): string[] {
          return node.children ? [node.id, ...node.children.flatMap(ids)] : []
        })
        return (
          <section key={group.id} className="flex flex-col gap-1">
            <div className="flex items-center justify-between gap-2 px-1">
              <h3 className="text-xs font-medium text-muted-foreground">{group.title}</h3>
              <LineStats
                added={group.items.reduce((sum, item) => sum + item.added, 0)}
                removed={group.items.reduce((sum, item) => sum + item.removed, 0)}
              />
            </div>
            {nodes.length === 0 ? (
              <p className="text-xs text-muted-foreground">{group.staged ? "还没有暂存" : "工作区是干净的"}</p>
            ) : (
              <FileTree defaultExpanded={open} className="rounded-xl border bg-card p-1">
                <ChangeNodes nodes={nodes} staged={group.staged} onToggle={toggle} />
              </FileTree>
            )}
          </section>
        )
      })}
    </div>
  )
}

interface StickyNode {
  id: string
  name: string
  children?: StickyNode[]
}

const INITIAL_WORKSPACE: StickyNode[] = [
  {
    id: "notes",
    name: "notes",
    children: [
      { id: "notes/outline.md", name: "outline.md" },
      {
        id: "notes/reading",
        name: "reading",
        children: [
          { id: "notes/reading/shock.md", name: "shock.md" },
          { id: "notes/reading/cooling.md", name: "cooling.md" },
          { id: "notes/reading/draft.md", name: "draft.md" },
        ],
      },
    ],
  },
  {
    id: "figures",
    name: "figures",
    children: [
      { id: "figures/edge.csv", name: "edge.csv" },
      { id: "figures/ld.csv", name: "ld.csv" },
      {
        id: "figures/raw",
        name: "raw",
        children: [
          { id: "figures/raw/scan.csv", name: "scan.csv" },
          { id: "figures/raw/trace.csv", name: "trace.csv" },
        ],
      },
    ],
  },
]

const contextTarget =
  "data-context-target:bg-accent/40 data-context-target:ring-1 data-context-target:ring-primary/60 data-context-target:ring-inset"

function folderIds(nodes: StickyNode[]): string[] {
  return nodes.flatMap((node) => (node.children ? [node.id, ...folderIds(node.children)] : []))
}

function findParentId(nodes: StickyNode[], id: string, parent: string | null = null): string | null | undefined {
  for (const node of nodes) {
    if (node.id === id) return parent
    if (node.children) {
      const found = findParentId(node.children, id, node.id)
      if (found !== undefined) return found
    }
  }
  return undefined
}

function updateChildren(
  nodes: StickyNode[],
  parentId: string | null,
  update: (children: StickyNode[]) => StickyNode[]
): StickyNode[] {
  if (parentId === null) return update(nodes)
  return nodes.map((node) =>
    node.id === parentId
      ? { ...node, children: update(node.children ?? []) }
      : node.children
        ? { ...node, children: updateChildren(node.children, parentId, update) }
        : node
  )
}

function StickyRows({ nodes }: { nodes: StickyNode[] }) {
  return nodes.map((node) =>
    node.children ? (
      <FileTreeFolder key={node.id} id={node.id} name={node.name} className={contextTarget}>
        <StickyRows nodes={node.children} />
      </FileTreeFolder>
    ) : (
      <FileTreeFile key={node.id} id={node.id} name={node.name} className={contextTarget} />
    )
  )
}

function StickyTree() {
  const [tree, setTree] = React.useState(INITIAL_WORKSPACE)
  const [expanded, setExpanded] = React.useState(folderIds(INITIAL_WORKSPACE))
  const [target, setTarget] = React.useState<StickyNode | null>(null)
  const [notice, setNotice] = React.useState("右键一条路径")
  const marked = React.useRef<HTMLElement | null>(null)

  const mark = (row: HTMLElement | null) => {
    marked.current?.removeAttribute("data-context-target")
    row?.setAttribute("data-context-target", "")
    marked.current = row
  }

  const targetRef = React.useRef<StickyNode | null>(null)
  const pendingRow = React.useRef<HTMLElement | null>(null)

  const rowFrom = (event: React.SyntheticEvent) => {
    const node = event.target instanceof Element ? event.target : null
    return node?.closest<HTMLElement>('[role="treeitem"]') ?? null
  }

  const commitTarget = (row: HTMLElement | null) => {
    const id = row?.dataset.id
    mark(row)
    const found = id ? flattenSticky(tree).find((item) => item.id === id) ?? null : null
    targetRef.current = found
    setTarget(found)
  }

  const remember = (next: StickyNode | null, message: string) => {
    targetRef.current = next
    setTarget(next)
    setNotice(message)
  }

  return (
    <div className="flex w-full max-w-[280px] flex-col overflow-hidden rounded-xl border bg-card">
      <div className="border-b px-3 py-2 text-xs font-medium tracking-wide text-muted-foreground">工作区</div>
      <ContextMenuTrigger
        onOpenChange={(open) => {
          if (!open) {
            mark(null)
            return
          }
          commitTarget(pendingRow.current)
        }}
      >
        <ScrollArea
          className="h-36"
          onPointerDown={(event) => {
            pendingRow.current = rowFrom(event)
          }}
          onContextMenu={(event) => {
            pendingRow.current = rowFrom(event)
          }}
          onKeyDown={(event) => {
            if (event.key !== "ContextMenu" && !(event.shiftKey && event.key === "F10")) return
            pendingRow.current = rowFrom(event)
          }}
        >
          <FileTree
            aria-label="工作区"
            stickyFolders
            indent={12}
            expanded={expanded}
            onExpandedChange={setExpanded}
            className="px-1.5 py-1"
          >
            <StickyRows nodes={tree} />
          </FileTree>
        </ScrollArea>
        <ContextMenu
          aria-label="文件操作"
          onAction={(key) => {
            const current = targetRef.current
            switch (key) {
              case "new": {
                const parentId = current?.children ? current.id : findParentId(tree, current?.id ?? "") ?? null
                const name = uniqueStickyName(tree, parentId, "untitled", ".md")
                const id = stickyChildId(parentId, name)
                setTree((nodes) =>
                  updateChildren(nodes, parentId, (children) => [...children, { id, name }])
                )
                if (parentId) setExpanded((ids) => (ids.includes(parentId) ? ids : [...ids, parentId]))
                remember(null, `已新建 ${id}`)
                break
              }
              case "duplicate": {
                if (!current || current.children) {
                  remember(current, "先点中一个文件")
                  break
                }
                const parentId = findParentId(tree, current.id) ?? null
                const dot = current.name.lastIndexOf(".")
                const base = dot > 0 ? current.name.slice(0, dot) : current.name
                const extension = dot > 0 ? current.name.slice(dot) : ""
                const name = uniqueStickyName(tree, parentId, `${base}-copy`, extension)
                const id = stickyChildId(parentId, name)
                setTree((nodes) =>
                  updateChildren(nodes, parentId, (children) => [...children, { id, name }])
                )
                remember(null, `已复制为 ${name}`)
                break
              }
              case "copy": {
                if (!current) {
                  remember(null, "先点中一条路径")
                  break
                }
                void navigator.clipboard.writeText(current.id).then(
                  () => setNotice(`已复制 ${current.id}`),
                  () => setNotice(`路径 ${current.id}`)
                )
                break
              }
              case "collapse":
                setExpanded([])
                remember(null, "目录已收起")
                break
              case "delete": {
                if (!current) {
                  remember(null, "先点中一条路径")
                  break
                }
                const parentId = findParentId(tree, current.id) ?? null
                setTree((nodes) =>
                  updateChildren(nodes, parentId, (children) => children.filter((child) => child.id !== current.id))
                )
                remember(null, `已删除 ${current.name}`)
                break
              }
              default:
                setNotice(String(key))
            }
          }}
        >
          <ContextMenuItem
            id="new"
            icon={FilePlusIcon}
            className={cn(target && !target.children && "hidden")}
            isDisabled={Boolean(target && !target.children)}
          >
            新建文件
          </ContextMenuItem>
          <ContextMenuItem
            id="duplicate"
            icon={CopyIcon}
            className={cn((!target || target.children) && "hidden")}
            isDisabled={!target || Boolean(target.children)}
          >
            复制一份
          </ContextMenuItem>
          <ContextMenuItem
            id="copy"
            icon={LinkIcon}
            className={cn(!target && "hidden")}
            isDisabled={!target}
          >
            复制路径
          </ContextMenuItem>
          <ContextMenuItem
            id="collapse"
            icon={FolderMinusIcon}
            className={cn(target && "hidden")}
            isDisabled={Boolean(target)}
          >
            全部收起
          </ContextMenuItem>
          <ContextMenuSeparator className={cn(!target && "hidden")} />
          <ContextMenuItem
            id="delete"
            icon={Trash2Icon}
            variant="danger"
            className={cn(!target && "hidden")}
            isDisabled={!target}
          >
            删除
          </ContextMenuItem>
        </ContextMenu>
      </ContextMenuTrigger>
      <p aria-live="polite" className="truncate border-t px-3 py-2 text-xs text-muted-foreground">
        {notice}
      </p>
    </div>
  )
}

function flattenSticky(nodes: StickyNode[]): StickyNode[] {
  return nodes.flatMap((node) => [node, ...(node.children ? flattenSticky(node.children) : [])])
}

function stickyChildId(parentId: string | null, name: string) {
  return parentId ? `${parentId}/${name}` : name
}

function uniqueStickyName(nodes: StickyNode[], parentId: string | null, base: string, extension: string) {
  const ids = new Set(flattenSticky(nodes).map((node) => node.id))
  let name = `${base}${extension}`
  for (let index = 2; ids.has(stickyChildId(parentId, name)); index += 1) {
    name = `${base}-${index}${extension}`
  }
  return name
}

interface UsageNode {
  id: string
  name: string
  size?: number
  children?: UsageNode[]
}

const USAGE_TREE: UsageNode[] = [
  {
    id: "media",
    name: "影像",
    children: [
      { id: "media/launch", name: "launch.mp4", size: 9400 },
      { id: "media/demo", name: "demo.mov", size: 14200 },
      { id: "media/shots", name: "headshots.psd", size: 1250 },
    ],
  },
  {
    id: "projects",
    name: "工程",
    children: [
      { id: "projects/modules", name: "node_modules", size: 6900 },
      { id: "projects/build", name: "studio.dmg", size: 2100 },
    ],
  },
  {
    id: "backups",
    name: "备份",
    children: [
      { id: "backups/oct", name: "october.tar", size: 5600 },
      { id: "backups/nov", name: "november.tar", size: 5900 },
    ],
  },
]

const USAGE_COLORS = ["bg-chart-1", "bg-chart-2", "bg-chart-3"] as const
const USAGE_CAPACITY = 64000

function usageSize(node: UsageNode): number {
  return node.children ? node.children.reduce((sum, child) => sum + usageSize(child), 0) : (node.size ?? 0)
}

function formatUsage(megabytes: number): string {
  if (megabytes >= 1000) return `${(megabytes / 1000).toFixed(1)} GB`
  if (megabytes >= 1) return `${Math.round(megabytes)} MB`
  return `${Math.round(megabytes * 1000)} KB`
}

function sortUsage(nodes: UsageNode[], bySize: boolean): UsageNode[] {
  return [...nodes]
    .sort((a, b) => (bySize ? usageSize(b) - usageSize(a) : a.name.localeCompare(b.name, "zh")))
    .map((node) => (node.children ? { ...node, children: sortUsage(node.children, bySize) } : node))
}

const USAGE_COLOR_BY_ID = new Map(
  USAGE_TREE.map((node, index) => [node.id, USAGE_COLORS[index % USAGE_COLORS.length] ?? "bg-chart-1"])
)

function UsageRows({ nodes, parentSize, color }: { nodes: UsageNode[]; parentSize: number; color: string }) {
  return nodes.map((node) => {
    const size = usageSize(node)
    const suffix = (
      <span className="flex shrink-0 items-center gap-1.5">
        <span className="h-1.5 w-10 overflow-hidden rounded-full bg-muted">
          <span
            className={cn("block h-full rounded-full", color)}
            style={{ width: `${Math.max((size / parentSize) * 100, 4)}%` }}
          />
        </span>
        <span className="w-12 text-end text-xs text-muted-foreground tabular-nums">{formatUsage(size)}</span>
      </span>
    )
    return node.children ? (
      <FileTreeFolder key={node.id} id={node.id} name={node.name} suffix={suffix}>
        <UsageRows nodes={node.children} parentSize={size} color={color} />
      </FileTreeFolder>
    ) : (
      <FileTreeFile key={node.id} id={node.id} name={node.name} suffix={suffix} />
    )
  })
}

function UsageTree() {
  const [bySize, setBySize] = React.useState(true)
  const total = USAGE_TREE.reduce((sum, node) => sum + usageSize(node), 0)
  const sorted = sortUsage(USAGE_TREE, bySize)
  return (
    <div className="flex w-full max-w-[280px] flex-col gap-3 rounded-xl border bg-card p-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted">
            <HardDriveIcon aria-hidden className="size-4" />
          </span>
          <div className="min-w-0">
            <div className="truncate text-sm font-medium">资料盘</div>
            <div className="text-xs text-muted-foreground tabular-nums">
              {formatUsage(total)} / {formatUsage(USAGE_CAPACITY)}
            </div>
          </div>
        </div>
        <button
          type="button"
          className="inline-flex shrink-0 items-center gap-1 rounded-md border px-2 py-1 text-xs"
          onClick={() => setBySize((value) => !value)}
        >
          <ArrowUpDownIcon aria-hidden className="size-3.5" />
          {bySize ? "体积" : "名称"}
        </button>
      </div>
      <div className="flex h-2 overflow-hidden rounded-full bg-muted">
        {sorted.map((node) => (
          <span
            key={node.id}
            title={`${node.name} ${formatUsage(usageSize(node))}`}
            className={cn("h-full", USAGE_COLOR_BY_ID.get(node.id))}
            style={{ width: `${(usageSize(node) / USAGE_CAPACITY) * 100}%` }}
          />
        ))}
      </div>
      <FileTree aria-label="用量" defaultExpanded={["media", "projects", "backups"]} indent={12}>
        {sorted.map((node) => (
          <UsageRows
            key={node.id}
            nodes={[node]}
            parentSize={total}
            color={USAGE_COLOR_BY_ID.get(node.id) ?? "bg-chart-1"}
          />
        ))}
      </FileTree>
    </div>
  )
}

function GuidesTree() {
  return (
    <FileTree
      aria-label="源码"
      guides
      defaultExpanded={["src", "src/app", "src/ui"]}
      className="w-full max-w-[240px] rounded-xl border bg-card p-1"
    >
      <FileTreeFolder id="src" name="src">
        <FileTreeFolder id="src/app" name="app">
          <FileTreeFile id="src/app/page" name="page.tsx" />
        </FileTreeFolder>
        <FileTreeFolder id="src/ui" name="ui">
          <FileTreeFile id="src/ui/chip" name="chip.tsx" />
          <FileTreeFile id="src/ui/tree" name="file-tree.tsx" />
        </FileTreeFolder>
      </FileTreeFolder>
      <FileTreeFile id="readme" name="README.md" />
    </FileTree>
  )
}

export type FileTreeDemoMode = "changes" | "usage" | "sticky" | "guides"

export function FileTreeFrame({ mode }: { mode: FileTreeDemoMode }) {
  switch (mode) {
    case "changes":
      return <ChangesTree />
    case "usage":
      return <UsageTree />
    case "sticky":
      return <StickyTree />
    case "guides":
      return <GuidesTree />
    default: {
      const unreachable: never = mode
      return unreachable
    }
  }
}

const SCROLL_NOTES = [
  "前缘半径 0.5 mm 时驻点热流最高。",
  "增到 2.0 mm 后热流下降约 41%。",
  "升阻比同步下降，需要和任务航程一起看。",
  "发汗冷却只在钝化进气道的预算里保留。",
  "激波脱体之后，旧的尖前缘结论不再引用。",
  "下一版把半径和冷却流量放进同一张表。",
]

export function ScrollFrame({ mode }: { mode: "vertical" | "horizontal" }) {
  if (mode === "horizontal") {
    return (
      <ScrollArea orientation="horizontal" className="w-full max-w-[260px] rounded-xl border">
        <div className="flex w-max gap-2 p-3">
          {FIGURES.map((figure) => (
            <article key={figure.id} className="w-36 shrink-0 overflow-hidden rounded-lg border bg-card">
              <img src={figure.src} alt="" className="h-20 w-full object-cover" />
              <div className="p-3">
                <div className="font-mono text-xs text-muted-foreground">{figure.kicker}</div>
                <div className="mt-1 text-sm font-medium">{figure.title}</div>
                <p className="mt-1 text-xs text-muted-foreground">横向滑到下一张。</p>
              </div>
            </article>
          ))}
        </div>
      </ScrollArea>
    )
  }
  return (
    <ScrollArea className="h-28 w-full max-w-[260px] rounded-xl border">
      <div className="flex flex-col gap-2 p-3 text-sm leading-relaxed">
        {SCROLL_NOTES.map((note) => (
          <p key={note}>{note}</p>
        ))}
      </div>
    </ScrollArea>
  )
}

export function CitationHoverFrame() {
  const [notice, setNotice] = React.useState("悬停角标或篇名")
  return (
    <div className="flex w-full max-w-[280px] flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2 text-xs leading-relaxed">
        <span>热流下降 41%</span>
        <CitationBadge
          citation={{
            id: "demo-c1",
            index: 1,
            paperTitle: "Waverider leading-edge heating and L/D trade-off",
            authorsYear: "Anderson et al., 2024",
            page: 4,
            quote:
              "Increasing leading-edge radius from 0.5 mm to 2.0 mm reduces peak stagnation heat flux by 41%.",
            state: "verified",
            parseEngine: "mineru",
            precision: "block",
          }}
          onOpenDetail={() => setNotice("对照原文：前缘热流，第 4 页")}
        />
        <span>发汗冷却预算</span>
        <CitationBadge
          citation={{
            id: "demo-c2",
            index: 2,
            paperTitle: "Active transpiration cooling on blunted intakes",
            authorsYear: "Santos et al., 2025",
            quote: "Abstract only: Full-text table required.",
            state: "abstract_only",
            parseEngine: "abstract",
            precision: "text-only",
          }}
          onOpenDetail={() => setNotice("对照原文：仅有摘要，不能当全文定论")}
        />
        <PaperHoverCard
          onOpen={() => setNotice("打开论文：Waverider leading-edge heating")}
          model={{
            kind: "paper",
            title: "Waverider leading-edge heating and L/D trade-off",
            authors: "Anderson, K. et al.",
            year: "2024",
            venue: "Journal of Spacecraft",
            badge: "期刊",
            body: "比较前缘半径、驻点热流和升阻比，给出钝化与航程之间的折中。",
          }}
        />
      </div>
      <p className="truncate text-xs text-muted-foreground">{notice}</p>
    </div>
  )
}

export function AttachmentPreviewFrame() {
  const [saved, setSaved] = React.useState("尚未下载")
  return (
    <div className="flex w-full max-w-[260px] flex-col gap-2">
      <DocumentHoverCard
        title="前缘热流笔记.pdf"
        pages="24"
        size="2.4 MB"
        modified="12 月 2 日"
        versions={[
          { id: "v3", label: "v3", note: "补了升阻比", author: "Mina", time: "2 小时前" },
          { id: "v2", label: "v2", note: "加入发汗冷却", author: "Owen", time: "昨天" },
          { id: "v1", label: "v1", note: "初稿", author: "Mina", time: "11 月 20 日" },
        ]}
        onDownload={() => setSaved("已开始下载")}
      >
        <button
          type="button"
          className="flex max-w-full items-center gap-3 rounded-lg border bg-card p-2 pe-4 text-left outline-none hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring/50"
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-destructive/10 text-destructive text-xs font-medium">
            PDF
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-medium">前缘热流笔记.pdf</span>
            <span className="block text-xs text-muted-foreground">PDF · 2.4 MB</span>
          </span>
        </button>
      </DocumentHoverCard>
      <p className="text-xs text-muted-foreground">{saved}</p>
    </div>
  )
}
