"use client"

import * as React from "react"
import { ResearchWorkbench } from "@/registry/blocks/agent-ui/research-workbench/research-workbench"
import { StageTabs } from "@/registry/blocks/agent-ui/research-workbench/research-reading"
import type { ResearchDetailTab } from "@/registry/blocks/agent-ui/research-workbench/research-types"
import { FieldRows, RecordBar, RecordBody } from "@/registry/blocks/agent-ui/research-workbench/research-surface"
import { SheetPreview } from "@/registry/blocks/agent-ui/research-workbench/document-sheet"
import { MarkdownView, type MarkdownTextSelection } from "@/registry/ui/markdown-view"
import { Button } from "@/registry/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/ui/popover"
import { DEMO_AGENTS, DEMO_GRAPH_NODES, DEMO_TOPICS } from "./research-demo-data"

const tab = { id: "reading", kind: "reading-demo", title: "风洞对照", address: "werden:experiment/node-experiment" }
const stages = [
  { id: "plan", label: "方案" },
  { id: "rows", label: "样本" },
  { id: "report", label: "结果与证据" },
] as const
const columns = ["测点编号", "重复测量的序号", "测量时的环境温度，单位为摄氏度", "记录说明"]
const source = "同一测点需要重复测量。[[cite:note]]\n\n读数差异不一定来自测点变化。[[cite:note]]"

function ReadingExample({ actions }: { actions: React.ReactNode }) {
  const [stage, setStage] = React.useState<(typeof stages)[number]["id"]>("plan")
  const [column, setColumn] = React.useState<number>()
  const [range, setRange] = React.useState<MarkdownTextSelection | null>(null)
  const panelId = React.useId()
  return (
    <>
      <RecordBar
        heading={{ type: "实验", title: "风洞对照", actions }}
        aside={
          <Popover>
            <PopoverTrigger asChild>
              <Button type="button" variant="ghost" size="xs" aria-label="版本与操作">当前稿 ▾</Button>
            </PopoverTrigger>
            <PopoverContent><p className="text-sm">当前稿 · 修订 3，尚未冻结</p></PopoverContent>
          </Popover>
        }
      >
        <StageTabs panelId={panelId} options={stages} label="实验内容" value={stage} onChange={setStage} />
      </RecordBar>
      <RecordBody key={stage} panelId={panelId}>
        {stage === "plan" ? (
          <>
            <h3 className="text-base font-semibold">比较同一测点重复读数的稳定性</h3>
            <FieldRows rows={[
              { label: "主指标", value: "同一测点各次读数的极差" },
              { label: "控制变量", value: "环境温度、采样周期" },
            ]} />
          </>
        ) : stage === "rows" ? (
          <>
            {column !== undefined ? <p role="status" className="text-sm">{columns[column]}</p> : null}
            <div className="flex min-h-60 min-w-0 flex-col">
              <SheetPreview
                title="重复测量样本"
                delimiter=","
                text={"测点,重复,环境温度,记录说明\nA1,1,21.2,首次测量\nA1,2,21.4,相同环境下再次测量"}
                headerMode="first-row"
                stickyRowNumbers
                onColumnInspect={(index) => setColumn(index)}
              />
            </div>
          </>
        ) : (
          <>
            <MarkdownView
              source={source}
              citations={{ note: { id: "note", index: 1, state: "located", paperTitle: "观测手册", quote: "记录每次读数和环境温度。" } }}
              renderCitationDetail={(citation, at) => (
                <>
                  <strong>{citation.paperTitle} · 第 {at.occurrence + 1} 处引用</strong>
                  <p>{citation.quote}</p>
                </>
              )}
              onTextSelection={setRange}
            />
            {range && <p role="status" className="text-sm">选段 [{range.start}, {range.end})：{range.quote}</p>}
          </>
        )}
      </RecordBody>
    </>
  )
}

export function ResearchReadingDemo({ className }: { className?: string }) {
  const [open, setOpen] = React.useState(true)
  const [tabs, setTabs] = React.useState<ResearchDetailTab[]>([tab])
  const [draft, setDraft] = React.useState("")
  return (
    <ResearchWorkbench
      {...(className ? { className } : {})}
      demo
      collapsed
      screen="stream"
      agents={DEMO_AGENTS}
      topics={DEMO_TOPICS}
      graphNodes={DEMO_GRAPH_NODES}
      detailOpen={open}
      onDetailOpenChange={setOpen}
      detailTabs={tabs}
      onDetailTabsChange={setTabs}
      onAskWithReference={(_, reference) => setDraft(`@${reference.title} `)}
      thread={
        <div className="p-4">
          <Button type="button" variant="outline" onClick={() => { setTabs([tab]); setOpen(true) }}>打开风洞对照</Button>
        </div>
      }
      composer={<textarea aria-label="提问草稿" value={draft} onChange={(event) => setDraft(event.target.value)} className="w-full rounded-md border p-2" />}
      miniComposer={<p className="rounded-lg border bg-background p-2 text-sm">演示 · 不发送消息</p>}
      renderEmbeddedDetail={(active, context) => active.kind === tab.kind ? <ReadingExample actions={context.actions} /> : undefined}
    />
  )
}
