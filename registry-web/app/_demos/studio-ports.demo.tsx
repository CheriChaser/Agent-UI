"use client"

import * as React from "react"
import { CopyIcon, FilePlusIcon, MinusIcon, PlusIcon, Trash2Icon } from "lucide-react"

import { cn } from "@/registry/lib/utils"
import { Button } from "@/registry/ui/button"
import { Carousel, CarouselItem } from "@/registry/ui/carousel"
import {
  ContextMenu,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/registry/ui/context-menu"
import { CitationBadge } from "@/registry/ui/citation-badge"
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
        name={node.name}
        suffix={
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            aria-label={staged ? `移出暂存 ${node.name}` : `暂存 ${node.name}`}
            onClick={(event) => {
              event.stopPropagation()
              onToggle(collectPaths(node), !staged)
            }}
          >
            {staged ? <MinusIcon /> : <PlusIcon />}
          </Button>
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
            <h3 className="text-xs font-medium text-muted-foreground">{group.title}</h3>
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

const WORKSPACE = [
  { id: "papers", name: "papers", files: ["waverider.md", "cooling.md"] },
  { id: "notes", name: "notes", files: ["shock.md", "reading.md", "outline.md"] },
  { id: "figures", name: "figures", files: ["edge.csv", "ld.csv"] },
] as const

function StickyTree() {
  const [notice, setNotice] = React.useState("右键一条路径")
  const [target, setTarget] = React.useState("papers/waverider.md")
  return (
    <div className="flex w-full max-w-[280px] flex-col gap-2">
      <ContextMenuTrigger>
        <ScrollArea
          className="h-40 rounded-xl border bg-card"
          onContextMenu={(event) => {
            const node = event.target instanceof Element ? event.target : null
            setTarget(node?.closest("[data-id]")?.getAttribute("data-id") ?? "")
          }}
          onKeyDown={(event) => {
            if (event.key !== "ContextMenu" && !(event.shiftKey && event.key === "F10")) return
            const node = event.target instanceof Element ? event.target : null
            setTarget(node?.closest("[data-id]")?.getAttribute("data-id") ?? "")
          }}
        >
          <FileTree
            stickyFolders
            defaultExpanded={WORKSPACE.map((folder) => folder.id)}
            defaultSelected="papers/waverider.md"
            className="p-1"
          >
            {WORKSPACE.map((folder) => (
              <FileTreeFolder key={folder.id} id={folder.id} name={folder.name}>
                {folder.files.map((file) => {
                  const id = `${folder.id}/${file}`
                  return <FileTreeFile key={id} id={id} name={file} />
                })}
              </FileTreeFolder>
            ))}
          </FileTree>
        </ScrollArea>
        <ContextMenu
          aria-label="文件操作"
          onAction={(key) => {
            switch (key) {
              case "copy":
                setNotice(target ? `已复制 ${target}` : "先点中一条路径")
                break
              case "new":
                setNotice(target ? `在 ${target} 旁新建` : "先点中一条路径")
                break
              case "delete":
                setNotice(target ? `已标记删除 ${target}` : "先点中一条路径")
                break
              default:
                setNotice(String(key))
            }
          }}
        >
          <ContextMenuItem id="copy" icon={CopyIcon}>
            复制路径
          </ContextMenuItem>
          <ContextMenuItem id="new" icon={FilePlusIcon}>
            新建文件
          </ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuItem id="delete" icon={Trash2Icon} variant="danger">
            删除
          </ContextMenuItem>
        </ContextMenu>
      </ContextMenuTrigger>
      <p className="truncate text-xs text-muted-foreground">{notice}</p>
    </div>
  )
}

export type FileTreeDemoMode = "changes" | "sticky"

export function FileTreeFrame({ mode }: { mode: FileTreeDemoMode }) {
  switch (mode) {
    case "changes":
      return <ChangesTree />
    case "sticky":
      return <StickyTree />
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
