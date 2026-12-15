"use client"

import * as React from "react"
import {
  BookOpenTextIcon,
  ChartColumnIcon,
  ChevronDownIcon,
  DatabaseIcon,
  FlaskConicalIcon,
  LightbulbIcon,
  PenLineIcon,
  Table2Icon,
  XIcon,
} from "lucide-react"

import { useThemeConfig } from "@/registry/hooks/use-theme-config"
import { Breadcrumb, BreadcrumbItem } from "@/registry/ui/breadcrumb"
import { Button } from "@/registry/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/ui/popover"
import { ResearchWorkbench } from "@/registry/blocks/agent-ui/research-workbench/research-workbench"
import { StageTabs, type StageTabOption } from "@/registry/blocks/agent-ui/research-workbench/research-reading"
import type { ResearchDetailTab } from "@/registry/blocks/agent-ui/research-workbench/research-types"
import {
  ObjectFinderPopover,
  RecordBar,
  RecordBody,
  VersionReadonlyBanner,
} from "@/registry/blocks/agent-ui/research-workbench/research-surface"
import { DEMO_AGENTS, DEMO_GRAPH_NODES, DEMO_TOPICS } from "./research-demo-data"
import {
  DEMO_OBJECTS,
  buildFinderRoots,
  toDetailTab,
  type DemoObjectId,
  type DemoObjectKind,
} from "./reading-demo-catalog"
import { SurveyDemoContent } from "./reading-demo-survey"
import { IdeaDemoContent } from "./reading-demo-idea"
import { ExperimentDemoContent } from "./reading-demo-experiment"
import {
  FigureDemoContent,
  TavottoRefinementPage,
  type TavottoSessionTarget,
} from "./reading-demo-figure"
import { TableDemoContent } from "./reading-demo-table"
import { DatasetDemoContent } from "./reading-demo-dataset"
import {
  ManuscriptDemoContent,
  ManuscriptMenuBar,
  POLISH_SUGGESTIONS,
  defaultManuscriptViewFor,
  type ManuscriptMode,
  type ManuscriptViewId,
} from "./reading-demo-manuscript"

const KIND_ICON: Record<DemoObjectKind, typeof FlaskConicalIcon> = {
  survey: BookOpenTextIcon,
  idea: LightbulbIcon,
  experiment: FlaskConicalIcon,
  table: Table2Icon,
  figure: ChartColumnIcon,
  dataset: DatabaseIcon,
  manuscript: PenLineIcon,
}

function defaultStageFor(id: DemoObjectId): string {
  const spec = DEMO_OBJECTS[id]
  if (spec.kind === "survey") return "overview"
  if (spec.kind === "idea") return "core"
  if (spec.kind === "experiment") {
    if (spec.mode === "running") return "runs"
    if (spec.mode === "planning") return "plan"
    return "results"
  }
  if (spec.kind === "table") return "data"
  if (spec.kind === "figure") return "preview"
  if (spec.kind === "dataset") return "overview"
  if (spec.kind === "manuscript") {
    return defaultManuscriptViewFor(spec.mode)
  }
  return "main"
}

function ObjectDetailStage({
  objectId,
  openTabIds,
  actions,
  onOpenObject,
  onAsk,
}: {
  objectId: DemoObjectId
  openTabIds: readonly string[]
  actions: React.ReactNode
  onOpenObject: (id: DemoObjectId, opts?: { newTab?: boolean }) => void
  onAsk: (refLabel: string, prompt?: string) => void
}) {
  const spec = DEMO_OBJECTS[objectId]
  const KindIcon = KIND_ICON[spec.kind]
  const panelId = React.useId()

  const [finderOpen, setFinderOpen] = React.useState(false)
  const [finderDepth, setFinderDepth] = React.useState(2)
  const [stage, setStage] = React.useState<string>(() => defaultStageFor(objectId))
  const [version, setVersion] = React.useState<"latest" | "v1">("latest")
  const [verOpen, setVerOpen] = React.useState(false)
  const [tavottoTarget, setTavottoTarget] = React.useState<TavottoSessionTarget | null>(null)
  const [msTexEnvReady, setMsTexEnvReady] = React.useState<boolean>(() => spec.mode !== "rebuttal")
  const [msDiffDecision, setMsDiffDecision] = React.useState<Record<string, "accepted" | "rejected">>({})

  React.useEffect(() => {
    setStage(defaultStageFor(objectId))
    setVersion("latest")
    setFinderOpen(false)
    setTavottoTarget(null)
    setMsTexEnvReady(DEMO_OBJECTS[objectId].mode !== "rebuttal")
  }, [objectId])

  const finderRoots = React.useMemo(() => buildFinderRoots(openTabIds), [openTabIds])

  const openFinderAt = (depth: number) => {
    setFinderDepth(depth)
    setFinderOpen((prev) => (prev && finderDepth === depth ? false : true))
  }

  const stageOptions: readonly StageTabOption<string>[] = React.useMemo(() => {
    if (spec.kind === "survey") {
      return [
        {
          id: "overview",
          label: spec.mode === "whale" ? "领域地图" : spec.mode === "fishing" ? "问题与回答" : "调研工作卡",
        },
        { id: "report", label: "调研报告", count: spec.mode === "working" ? "未发布" : undefined },
        { id: "refs", label: "引用文献", count: spec.mode === "whale" ? 42 : spec.mode === "fishing" ? 14 : 26 },
      ]
    }
    if (spec.kind === "idea") {
      return spec.mode === "explore"
        ? [
            { id: "core", label: "候选对比", count: 4 },
            { id: "review", label: "全部与淘汰", count: 18 },
          ]
        : [
            { id: "core", label: "构想" },
            { id: "review", label: "评估与质疑", count: spec.mode === "refine" ? "R2" : undefined },
          ]
    }
    if (spec.kind === "experiment") {
      return [
        { id: "results", label: "结果与证据" },
        { id: "plan", label: "方案" },
        {
          id: "runs",
          label: "运行与监控",
          indicator: spec.mode === "confirmatory" || spec.mode === "running" ? "live" : undefined,
          count: spec.mode === "confirmatory" ? 12 : spec.mode === "running" ? 2 : spec.mode === "reproduction" ? 3 : 0,
        },
      ]
    }
    if (spec.kind === "table") {
      return [
        { id: "data", label: "数据与交付", indicator: spec.mode === "ablation" ? "warn" : undefined },
        { id: "lineage", label: "溯源与引用", count: spec.mode === "manual" ? 1 : 2 },
      ]
    }
    if (spec.kind === "figure") {
      const panelCount =
        spec.mode === "live"
          ? 3
          : spec.mode === "schematic" || spec.mode === "draft"
            ? 1
            : 2
      return [
        { id: "preview", label: "图面与预检", indicator: spec.mode === "skeleton" ? "warn" : undefined },
        { id: "spec", label: "子板与溯源", count: panelCount },
      ]
    }
    if (spec.kind === "dataset") {
      const fileCount = spec.mode === "uploaded" ? 48 : spec.mode === "broken" ? 14 : 18
      return [
        { id: "overview", label: "概览", indicator: spec.mode === "broken" ? "warn" : undefined },
        { id: "files", label: "文件", count: fileCount },
      ]
    }
    if (spec.kind === "manuscript") {
      return []
    }
    return []
  }, [spec.kind, spec.mode])

  const leafDepth = spec.subLabel ? 2 : 1
  const breadcrumb = (
    <Breadcrumb compact aria-label="对象路径">
      <BreadcrumbItem
        icon={KindIcon}
        active={finderOpen && finderDepth === 0}
        onClick={() => openFinderAt(0)}
      >
        {spec.kindLabel}
      </BreadcrumbItem>
      {spec.subLabel ? (
        <BreadcrumbItem
          active={finderOpen && finderDepth === 1}
          onClick={() => openFinderAt(1)}
        >
          {spec.subLabel}
        </BreadcrumbItem>
      ) : null}
      <BreadcrumbItem
        current
        fluid
        active={finderOpen && finderDepth === leafDepth}
        trailingIcon={ChevronDownIcon}
        title={spec.title}
        onClick={() => openFinderAt(leafDepth)}
      >
        {spec.title}
      </BreadcrumbItem>
    </Breadcrumb>
  )

  const latestLabel = spec.kind === "survey" && spec.mode !== "working" ? "v2" : "工作稿"
  const versionAside = (
    <Popover open={verOpen} onOpenChange={setVerOpen}>
      <PopoverTrigger asChild>
        <Button type="button" variant="ghost" size="xs" aria-label="版本与操作">
          {version === "v1" ? "v1 ▾" : `${latestLabel} ▾`}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end">
        <div className="flex w-48 flex-col gap-1 text-xs">
          <Button
            type="button"
            variant={version === "latest" ? "secondary" : "ghost"}
            size="xs"
            onClick={() => {
              setVersion("latest")
              setVerOpen(false)
            }}
          >
            {latestLabel} · 最新状态
          </Button>
          <Button
            type="button"
            variant={version === "v1" ? "secondary" : "ghost"}
            size="xs"
            onClick={() => {
              setVersion("v1")
              setVerOpen(false)
            }}
          >
            v1 · 历史只读快照
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )

  if (tavottoTarget) {
    return (
      <TavottoRefinementPage
        target={tavottoTarget}
        onBack={() => setTavottoTarget(null)}
        onAsk={onAsk}
      />
    )
  }

  return (
    <>
      <RecordBar
        heading={{
          title: spec.title,
          breadcrumb,
          actions,
          overlay: (
            <ObjectFinderPopover
              open={finderOpen}
              onOpenChange={setFinderOpen}
              roots={finderRoots}
              activeLeafId={spec.id}
              initialDepth={finderDepth}
              onSelectLeaf={(node, opts) => {
                if (node.id in DEMO_OBJECTS) {
                  onOpenObject(node.id as DemoObjectId, opts)
                }
              }}
            />
          ),
        }}
        aside={versionAside}
      >
        {spec.kind === "manuscript" ? (
          <ManuscriptMenuBar
            mode={(spec.mode === "blocked" ? "blocked" : spec.mode === "rebuttal" ? "rebuttal" : "clean") as ManuscriptMode}
            view={stage as ManuscriptViewId}
            pendingPolishCount={POLISH_SUGGESTIONS.filter((d) => !msDiffDecision[d.id]).length}
            texEnvReady={msTexEnvReady}
            onSelectView={(next) => setStage(next)}
            onAsk={onAsk}
          />
        ) : stageOptions.length ? (
          <StageTabs
            panelId={panelId}
            label={`${spec.kindLabel}视图`}
            value={stage}
            options={stageOptions}
            onChange={setStage}
          />
        ) : null}
      </RecordBar>

      {version === "v1" ? (
        <VersionReadonlyBanner
          label="历史只读快照 · v1（仅可查阅，不可直接修改）"
          actionLabel={`切回${latestLabel}`}
          onReturnLatest={() => setVersion("latest")}
        />
      ) : null}

      <RecordBody key={`${spec.id}-${stage}`} panelId={panelId}>
        {spec.kind === "survey" ? (
          <SurveyDemoContent
            mode={spec.mode as "whale" | "fishing" | "working"}
            tab={(stage as "overview" | "report" | "refs") || "overview"}
            onTabChange={setStage}
            onOpenObject={onOpenObject}
            onAsk={onAsk}
          />
        ) : spec.kind === "idea" ? (
          <IdeaDemoContent
            mode={spec.mode as "refine" | "explore" | "early"}
            tab={(stage as "core" | "review") || "core"}
            onOpenObject={onOpenObject}
            onAsk={onAsk}
          />
        ) : spec.kind === "experiment" ? (
          <ExperimentDemoContent
            mode={spec.mode as "confirmatory" | "running" | "reproduction" | "planning"}
            tab={(stage as "results" | "plan" | "runs") || "results"}
            onTabChange={setStage}
            onOpenObject={onOpenObject}
            onAsk={onAsk}
          />
        ) : spec.kind === "table" ? (
          <TableDemoContent
            spec={spec}
            tab={stage}
            onOpenObject={onOpenObject}
            onAsk={onAsk}
          />
        ) : spec.kind === "figure" ? (
          <FigureDemoContent
            spec={spec}
            tab={stage}
            onOpenObject={onOpenObject}
            onOpenTavotto={setTavottoTarget}
            onAsk={onAsk}
          />
        ) : spec.kind === "dataset" ? (
          <DatasetDemoContent
            spec={spec}
            tab={stage}
            onTabChange={setStage}
            onOpenObject={onOpenObject}
            onAsk={onAsk}
          />
        ) : (
          <ManuscriptDemoContent
            spec={spec}
            view={stage as ManuscriptViewId}
            texEnvReady={msTexEnvReady}
            onToggleTexEnv={() => setMsTexEnvReady((v) => !v)}
            diffDecision={msDiffDecision}
            onDecideDiff={(id, decision) =>
              setMsDiffDecision((prev) => ({ ...prev, [id]: decision }))
            }
            onSelectView={(next) => setStage(next)}
            onOpenObject={onOpenObject}
            onAsk={onAsk}
          />
        )}
      </RecordBody>
    </>
  )
}

export function ResearchReadingDemo({ className }: { className?: string }) {
  const { skin, mode, density } = useThemeConfig()
  const [open, setOpen] = React.useState(true)
  const [tabs, setTabs] = React.useState<ResearchDetailTab[]>(() => [
    toDetailTab("exp-conf-1"),
    toDetailTab("idea-refine-1"),
    toDetailTab("survey-whale-1"),
  ])
  const [activeId, setActiveId] = React.useState<string>("exp-conf-1")
  const [refs, setRefs] = React.useState<string[]>([])
  const [draft, setDraft] = React.useState("")
  const [lastSent, setLastSent] = React.useState<string | null>(null)

  const addRef = React.useCallback((label: string, prompt?: string) => {
    setRefs((prev) => (prev.includes(label) ? prev : [...prev, label]))
    if (prompt) setDraft(prompt)
  }, [])

  const handleOpenObject = React.useCallback(
    (id: DemoObjectId, opts?: { newTab?: boolean }) => {
      setOpen(true)
      if (tabs.some((t) => t.id === id)) {
        setActiveId(id)
        return
      }
      const nextTab = toDetailTab(id)
      if (opts?.newTab) {
        setTabs((prev) => [...prev, nextTab])
      } else {
        setTabs((prev) => {
          const idx = prev.findIndex((t) => t.id === activeId)
          if (idx < 0) return [...prev, nextTab]
          const copy = [...prev]
          copy[idx] = nextTab
          return copy
        })
      }
      setActiveId(id)
    },
    [tabs, activeId],
  )

  const handleSend = () => {
    const clean = draft.trim()
    if (!refs.length && !clean) return
    const head = refs.map((r) => `@${r}`).join(" ")
    setLastSent(`${head}${head && clean ? " " : ""}${clean}`)
    setRefs([])
    setDraft("")
  }

  return (
    <ResearchWorkbench
      {...(className ? { className } : {})}
      demo
      collapsed
      screen="stream"
      colorMode={mode}
      density={density}
      skin={skin === "caffeine" || skin === "mono" ? skin : "studio"}
      agents={DEMO_AGENTS}
      topics={DEMO_TOPICS}
      graphNodes={DEMO_GRAPH_NODES}
      detailOpen={open}
      onDetailOpenChange={setOpen}
      detailTabs={tabs}
      activeDetailTabId={activeId}
      onActiveDetailTabChange={(id) => {
        if (id) setActiveId(id)
      }}
      onDetailTabsChange={setTabs}
      onAskWithReference={(_, reference) => addRef(reference.title)}
      thread={
        <div className="flex flex-col gap-3 p-4">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ["survey-whale-1", "调研 · 鲸吞"],
                ["idea-refine-1", "构想 · 打磨"],
                ["idea-explore-1", "构想 · 选题"],
                ["exp-conf-1", "实验 · 验证性"],
                ["exp-run-1", "实验 · 实时监控"],
                ["tbl-main-1", "表格 · Tab.1"],
              ] as const
            ).map(([id, label]) => (
              <Button key={id} type="button" variant="outline" size="xs" onClick={() => handleOpenObject(id, { newTab: true })}>
                {label}
              </Button>
            ))}
          </div>
          {lastSent ? (
            <div className="rounded-lg border bg-card p-3 text-xs">
              <p className="font-medium text-foreground">已发送给小准：{lastSent}</p>
              <p className="mt-1 text-muted-foreground">小准已收到结构化引用（画廊演示回执）。</p>
            </div>
          ) : null}
        </div>
      }
      composer={
        <div className="flex flex-col gap-2 rounded-xl border bg-card p-2.5">
          {refs.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {refs.map((r) => (
                <span
                  key={r}
                  className="inline-flex items-center gap-1 rounded-md bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground"
                >
                  <span>@{r}</span>
                  <button
                    type="button"
                    aria-label={`移除引用 ${r}`}
                    onClick={() => setRefs((prev) => prev.filter((item) => item !== r))}
                    className="inline-flex size-3.5 cursor-pointer items-center justify-center rounded-sm text-muted-foreground hover:text-foreground"
                  >
                    <XIcon className="size-3" aria-hidden />
                  </button>
                </span>
              ))}
            </div>
          ) : null}
          <div className="flex items-end gap-2">
            <textarea
              rows={2}
              aria-label="提问草稿"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault()
                  handleSend()
                }
              }}
              placeholder="点击右侧任意动作（提问 / + 加列 / 孵化 / 发起运行 / 请求中止）带入 @引用标签…"
              className="min-w-0 flex-1 resize-none bg-transparent text-xs outline-none placeholder:text-muted-foreground"
            />
            <Button type="button" size="xs" onClick={handleSend}>
              发送
            </Button>
          </div>
        </div>
      }
      miniComposer={<p className="rounded-lg border bg-background p-2 text-xs text-muted-foreground">演示 · 不发送消息</p>}
      renderEmbeddedDetail={(active, context) =>
        active.id in DEMO_OBJECTS ? (
          <ObjectDetailStage
            objectId={active.id as DemoObjectId}
            openTabIds={tabs.map((t) => t.id)}
            actions={context.actions}
            onOpenObject={handleOpenObject}
            onAsk={addRef}
          />
        ) : undefined
      }
    />
  )
}
