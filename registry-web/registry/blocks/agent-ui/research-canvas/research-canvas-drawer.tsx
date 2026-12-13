"use client"

import * as React from "react"
import {
  BookOpenTextIcon,
  ChevronRightIcon,
  FileSearchIcon,
  FlaskConicalIcon,
  LayersIcon,
  PanelRightCloseIcon,
  XIcon,
  type LucideIcon,
} from "lucide-react"

import { cn } from "@/registry/lib/utils"
import { Button } from "@/registry/ui/button"
import { PaperTable, type PaperTableItem } from "@/registry/ui/paper-table"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/registry/ui/empty"

import type {
  DrawerModuleId,
  DrawerPaperRecord,
  DrawerTabItem,
  ResearchArtifactNodeData,
} from "./research-canvas-types"

interface ModuleSlabConfig {
  id: DrawerModuleId
  title: string
  description: string
  Icon: LucideIcon
}

const MODULE_SLABS: ModuleSlabConfig[] = [
  {
    id: "surveys",
    title: "文献调研",
    description: "查看全部跨问题沉淀的调研结论、口径对齐与出处锚点",
    Icon: FileSearchIcon,
  },
  {
    id: "papers",
    title: "论文库",
    description: "原始 PDF 与解析状态均在此管理，不以节点形式占据画布",
    Icon: BookOpenTextIcon,
  },
  {
    id: "experiments",
    title: "实验与数据",
    description: "CFD / 对照工况矩阵、关键数值结论与异常追踪记录",
    Icon: FlaskConicalIcon,
  },
  {
    id: "deliverables",
    title: "产出工坊",
    description: "框选合成的调研报告、组会 PPT 与论文段落快照",
    Icon: LayersIcon,
  },
]

function drawerPaperItem(paper: DrawerPaperRecord): PaperTableItem {
  return {
    id: paper.id,
    title: paper.title,
    authors: paper.authors,
    journal: paper.venue,
    year: paper.year,
    summary: paper.summary,
    fullText: paper.parsed ? "md" : "pdf",
    hasMd: paper.parsed,
    hasPdf: true,
  }
}

export interface ResearchCanvasDrawerProps {
  open: boolean
  tabs: DrawerTabItem[]
  activeTabId?: string
  artifacts: ResearchArtifactNodeData[]
  papers: DrawerPaperRecord[]
  onOpenModule: (moduleId: DrawerModuleId) => void
  onOpenArtifact: (artifact: ResearchArtifactNodeData) => void
  onActiveTabChange: (tabId: string) => void
  onCloseTab: (tabId: string) => void
  onCloseDrawer: () => void
  className?: string
}

/**
 * 右侧科研工作台抽屉（ResearchCanvasDrawer）。
 * 严格遵循设计规范：
 * 1. 未打开任何模块/节点页签时，顶部不显示 Tab 栏，仅纵向呈现圆角长条矩形抽屉入口（文献调研 / 论文库 / 实验与数据 / 产出工坊）；
 * 2. 点击任一模块或画布节点后，顶部动态生成可关闭的浏览器式 Tab 页签；
 * 3. 关闭全部页签后，顶部 Tab 栏自动隐藏并回到模块入口清单。
 */
function ResearchCanvasDrawer({
  open,
  tabs,
  activeTabId,
  artifacts,
  papers,
  onOpenModule,
  onOpenArtifact,
  onActiveTabChange,
  onCloseTab,
  onCloseDrawer,
  className,
}: ResearchCanvasDrawerProps) {
  const tabListRef = React.useRef<HTMLDivElement>(null)
  const baseId = React.useId()

  if (!open) return null

  const activeTab = tabs.find((tab) => tab.id === activeTabId) ?? tabs[0]
  const hasTabs = tabs.length > 0

  function countForModule(moduleId: DrawerModuleId): number {
    switch (moduleId) {
      case "surveys":
        return artifacts.filter(
          (item) => item.kind === "survey" || item.kind === "hypothesis"
        ).length
      case "papers":
        return papers.length
      case "experiments":
        return artifacts.filter((item) => item.kind === "experiment").length
      case "deliverables":
        return artifacts.filter((item) => item.kind === "deliverable").length
      default: {
        const unreachable: never = moduleId
        return unreachable
      }
    }
  }

  function handleTabKeyDown(
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) {
    if (tabs.length === 0) return
    let nextIndex = index
    if (event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length
    else if (event.key === "ArrowLeft")
      nextIndex = (index - 1 + tabs.length) % tabs.length
    else if (event.key === "Home") nextIndex = 0
    else if (event.key === "End") nextIndex = tabs.length - 1
    else return
    event.preventDefault()
    const next = tabs[nextIndex]
    if (!next) return
    onActiveTabChange(next.id)
    const buttons =
      tabListRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')
    buttons?.[nextIndex]?.focus()
  }

  return (
    <aside
      aria-label="科研工作台右侧栏"
      data-slot="research-canvas-drawer"
      data-has-tabs={hasTabs ? "true" : "false"}
      className={cn(
        "flex h-full w-full max-w-sm shrink-0 flex-col border-l border-border bg-background text-foreground",
        className
      )}
    >
      {/* 仅当打开了具体页签时才出现顶部 Tab 栏；未点选模块时顶部保持极简无 Tab */}
      {hasTabs ? (
        <header
          data-slot="research-canvas-drawer-tabs"
          className="flex h-11 min-w-0 shrink-0 items-center gap-1 border-b border-border/70 px-2"
        >
          <div
            ref={tabListRef}
            role="tablist"
            aria-label="已打开模块页签"
            data-hide-scrollbar=""
            className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto"
          >
            {tabs.map((tab, index) => {
              const selected = tab.id === activeTab?.id
              return (
                <div
                  key={tab.id}
                  data-slot="research-canvas-drawer-tab"
                  data-state={selected ? "active" : "inactive"}
                  className={cn(
                    "flex h-7 max-w-44 min-w-0 shrink-0 items-center rounded-md text-xs transition-colors motion-reduce:transition-none",
                    selected
                      ? "bg-secondary font-medium text-secondary-foreground"
                      : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                  )}
                >
                  <button
                    type="button"
                    role="tab"
                    id={`${baseId}-tab-${tab.id}`}
                    aria-selected={selected}
                    aria-controls={`${baseId}-panel`}
                    tabIndex={selected ? 0 : -1}
                    title={tab.title}
                    onClick={() => onActiveTabChange(tab.id)}
                    onKeyDown={(event) => handleTabKeyDown(event, index)}
                    className="flex h-full min-w-0 flex-1 cursor-pointer items-center truncate rounded-md pr-1 pl-2.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                  >
                    <span className="min-w-0 truncate">{tab.title}</span>
                  </button>
                  <button
                    type="button"
                    aria-label={`关闭页签 ${tab.title}`}
                    onClick={() => onCloseTab(tab.id)}
                    className="mr-1 inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-sm text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50"
                  >
                    <XIcon aria-hidden="true" className="size-3" />
                  </button>
                </div>
              )
            })}
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            aria-label="收起右侧工作台"
            title="收起右侧栏"
            onClick={onCloseDrawer}
          >
            <PanelRightCloseIcon aria-hidden="true" />
          </Button>
        </header>
      ) : (
        <header
          data-slot="research-canvas-drawer-launcher-header"
          className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-border/70 px-3.5"
        >
          <span className="text-xs font-semibold text-foreground">
            科研工作台
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            aria-label="收起右侧工作台"
            title="收起右侧栏"
            onClick={onCloseDrawer}
          >
            <PanelRightCloseIcon aria-hidden="true" />
          </Button>
        </header>
      )}

      {/* 内容区：无页签时为纵向大圆角长条模块入口，有页签时渲染对应界面 */}
      <div
        id={`${baseId}-panel`}
        role={activeTab ? "tabpanel" : undefined}
        aria-labelledby={
          activeTab ? `${baseId}-tab-${activeTab.id}` : undefined
        }
        className="min-h-0 flex-1 overflow-y-auto p-3.5"
      >
        {!activeTab ? (
          <div
            data-slot="research-canvas-drawer-slabs"
            className="flex flex-col gap-2.5"
          >
            <p className="text-xs leading-relaxed text-muted-foreground">
              展示整个课题维度的通用能力模块，点击模块后将在顶部展开独立可关闭页签。
            </p>
            {MODULE_SLABS.map((slab) => {
              const Icon = slab.Icon
              const count = countForModule(slab.id)
              return (
                <button
                  key={slab.id}
                  type="button"
                  data-slot="research-canvas-drawer-slab"
                  data-module={slab.id}
                  onClick={() => onOpenModule(slab.id)}
                  className="group flex w-full cursor-pointer items-center gap-3 rounded-xl border border-border bg-card px-3.5 py-3 text-left text-card-foreground shadow-2xs outline-none transition-colors hover:border-ring/60 hover:bg-accent/50 focus-visible:ring-2 focus-visible:ring-ring/50 motion-reduce:transition-none"
                >
                  <span
                    aria-hidden="true"
                    className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-secondary-foreground"
                  >
                    <Icon className="size-4" />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="flex items-center gap-2">
                      <span className="truncate text-sm font-medium text-foreground">
                        {slab.title}
                      </span>
                      <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground tabular-nums">
                        {count}
                      </span>
                    </span>
                    <span className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                      {slab.description}
                    </span>
                  </span>
                  <ChevronRightIcon
                    aria-hidden="true"
                    className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground motion-reduce:transition-none"
                  />
                </button>
              )
            })}
          </div>
        ) : activeTab.isPaperLibrary ? (
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <h3 className="text-sm font-semibold text-foreground">
                {activeTab.title}
              </h3>
              <p className="text-xs text-muted-foreground">
                原始文献归口管理于此；经协作提炼出的调研结论才会作为独立节点出现在画布上。
              </p>
            </div>
            {papers.length === 0 ? (
              <Empty>
                <EmptyHeader>
                  <EmptyTitle>论文库为空</EmptyTitle>
                  <EmptyDescription>
                    导入 DOI、arXiv 或本地 PDF 后将展示于此。
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            ) : (
              <PaperTable items={papers.map(drawerPaperItem)} />
            )}
          </div>
        ) : activeTab.artifactKindFilter !== undefined ? (
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <h3 className="text-sm font-semibold text-foreground">
                {activeTab.title}
              </h3>
              {activeTab.subtitle ? (
                <p className="text-xs text-muted-foreground">
                  {activeTab.subtitle}
                </p>
              ) : null}
            </div>
            {(() => {
              const filtered = artifacts.filter((item) =>
                activeTab.artifactKindFilter === "survey"
                  ? item.kind === "survey" || item.kind === "hypothesis"
                  : item.kind === activeTab.artifactKindFilter
              )
              if (filtered.length === 0) {
                return (
                  <Empty>
                    <EmptyHeader>
                      <EmptyTitle>暂无该类协作产物</EmptyTitle>
                      <EmptyDescription>
                        在画布中与智能体协作产出后，将同步归档于此。
                      </EmptyDescription>
                    </EmptyHeader>
                  </Empty>
                )
              }
              return (
                <ul className="flex flex-col gap-2">
                  {filtered.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => onOpenArtifact(item)}
                        className="flex w-full cursor-pointer flex-col gap-1 rounded-xl border border-border bg-card p-3 text-left outline-none transition-colors hover:border-ring/60 hover:bg-accent/50 focus-visible:ring-2 focus-visible:ring-ring/50 motion-reduce:transition-none"
                      >
                        <span className="text-sm font-medium text-foreground">
                          {item.title}
                        </span>
                        <span className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                          {item.summary}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )
            })()}
          </div>
        ) : (
          <article className="flex flex-col gap-3.5">
            <header className="flex flex-col gap-1">
              {activeTab.subtitle ? (
                <span className="text-xs font-medium text-muted-foreground">
                  {activeTab.subtitle}
                </span>
              ) : null}
              <h3 className="text-base leading-snug font-semibold text-foreground">
                {activeTab.title}
              </h3>
            </header>
            <div className="flex flex-col gap-2.5 text-sm leading-relaxed text-foreground">
              {activeTab.paragraphs.map((paragraph, index) => (
                <p key={`${activeTab.id}-p-${index}`}>{paragraph}</p>
              ))}
            </div>
            {activeTab.citations && activeTab.citations.length > 0 ? (
              <section className="flex flex-col gap-1.5 border-t border-border/70 pt-3">
                <h4 className="text-xs font-medium text-muted-foreground">
                  可回溯出处与锚点
                </h4>
                <ul className="flex flex-col gap-1.5">
                  {activeTab.citations.map((citation) => (
                    <li
                      key={citation}
                      className="rounded-lg border border-border/70 bg-muted/40 px-2.5 py-1.5 text-xs text-foreground"
                    >
                      {citation}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </article>
        )}
      </div>
    </aside>
  )
}

export { ResearchCanvasDrawer }
