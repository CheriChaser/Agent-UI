"use client"

import * as React from "react"

import { CanvasAdvisorPopover } from "@/registry/ui/canvas-advisor-popover"
import { CanvasArtifactNode } from "@/registry/ui/canvas-artifact-node"
import {
  CanvasContextWing,
  type CanvasTopicRule,
} from "@/registry/ui/canvas-context-wing"
import {
  CanvasProposalCard,
  type CanvasProposalState,
} from "@/registry/ui/canvas-proposal-card"
import { CanvasQuestionNode } from "@/registry/ui/canvas-question-node"
import { CanvasSelectionBar } from "@/registry/ui/canvas-selection-bar"
import { CanvasVersionPill } from "@/registry/ui/canvas-version-pill"
import {
  CanvasViewportHud,
  type CanvasDisplayMode,
} from "@/registry/ui/canvas-viewport-hud"

import type { SingleComponentItem } from "./types"

function CanvasQuestionNodeMicro() {
  const [expanded, setExpanded] = React.useState(false)
  return (
    <div className="w-full max-w-xs">
      <CanvasQuestionNode
        title="非均匀展向钝化能否在控热的同时保住下表面高压？"
        versionLabel="v3"
        status="running"
        agentLabel="实验分身"
        expanded={expanded}
        selected={expanded}
        what="沿前缘展向构造连续变曲率钝化规律 R(z)。"
        why="均匀大半径钝化导致脱体激波高压溢流，升阻比下降 11.4%。"
        howToVerify="在 Ma=6 与 Ma=8 工况下验证帕累托前沿。"
        progressSummary="升阻比损失已从 11.4% 压缩至 5.8%，正校验 Ma=8 鲁棒性。"
        stats={{ surveys: 2, experiments: 1, deliverables: 1 }}
        onToggleExpand={() => setExpanded((prev) => !prev)}
      />
    </div>
  )
}

function CanvasArtifactNodeMicro() {
  const [highlighted, setHighlighted] = React.useState(false)
  return (
    <div className="w-full max-w-xs">
      <CanvasArtifactNode
        title="阶段组会汇报 · 前缘非均匀钝化初验"
        kind="deliverable"
        status="ready"
        summary="汇总 Q1 机理、Q2-v3 帕累托进展与下一步工况矩阵。"
        sourceCount={4}
        highlighted={highlighted}
        onHighlightSourcesChange={setHighlighted}
      />
    </div>
  )
}

function CanvasContextWingMicro() {
  const [collapsed, setCollapsed] = React.useState(false)
  const [rules, setRules] = React.useState<CanvasTopicRule[]>([
    { id: "r1", text: "结论必须回溯原文页码与实验工况。", active: true },
    { id: "r2", text: "原始 PDF 仅归档至右侧论文库。", active: true },
  ])
  return (
    <div className="flex w-full justify-center">
      <CanvasContextWing
        topicTitle="乘波体前缘钝化平衡"
        overview="控制驻点热流的同时保住升阻比。"
        rules={rules}
        collapsed={collapsed}
        onCollapsedChange={setCollapsed}
        onToggleRule={(id) =>
          setRules((prev) =>
            prev.map((rule) =>
              rule.id === id ? { ...rule, active: !rule.active } : rule
            )
          )
        }
      />
    </div>
  )
}

function CanvasVersionPillMicro() {
  const [expanded, setExpanded] = React.useState(false)
  return (
    <div className="w-full max-w-xs">
      <CanvasVersionPill
        version="v2"
        timestampLabel="12-03"
        statement="采用变半径钝化（头部大、翼梢小）能否降低激波溢流？"
        evolutionReason="文献指出单纯换材料仍需 R≥2.5mm，转向气动几何修型。"
        expanded={expanded}
        onExpandedChange={setExpanded}
        what="沿展向分段调整钝化半径，抑制主压升区高压溢流。"
        branches={[{ id: "q3", label: "下游：过渡区横流转捩" }]}
      />
    </div>
  )
}

function CanvasSelectionBarMicro() {
  const [items, setItems] = React.useState([
    { id: "q1", title: "脱体激波溢流机理", kindLabel: "问题" },
    { id: "x1", title: "Ma=6 CFD 对照", kindLabel: "实验" },
  ])
  const [hint, setHint] = React.useState("")
  return (
    <div className="flex w-full flex-col items-center gap-2">
      <CanvasSelectionBar
        items={items}
        canUndo={items.length < 2}
        onRemoveItem={(id) =>
          setItems((prev) => prev.filter((item) => item.id !== id))
        }
        onClear={() => setItems([])}
        onStartEphemeralChat={() => setHint("已开启独立临时对话")}
        onSynthesize={(fmt) => setHint(`已发起合成：${fmt}`)}
        onUndo={() =>
          setItems([
            { id: "q1", title: "脱体激波溢流机理", kindLabel: "问题" },
            { id: "x1", title: "Ma=6 CFD 对照", kindLabel: "实验" },
          ])
        }
      />
      {hint ? (
        <span className="text-xs text-muted-foreground">{hint}</span>
      ) : null}
    </div>
  )
}

function CanvasProposalCardMicro({
  density = "comfortable",
}: {
  density?: "comfortable" | "compact"
}) {
  const [state, setState] = React.useState<CanvasProposalState>("pending")
  return (
    <div className="w-full max-w-xs">
      <CanvasProposalCard
        kind="refine-question"
        title="迭代 Q2 表述至 v4"
        summary="将 Ma=6 初验结论与过渡区转捩边界约束并入下一版定义。"
        highlights={["原 v3 自动折叠为虚线历史胶囊"]}
        density={density}
        state={state}
        onAccept={() => setState("accepted")}
        onDismiss={() => setState("dismissed")}
      />
    </div>
  )
}

function CanvasAdvisorPopoverMicro() {
  const [picked, setPicked] = React.useState("")
  return (
    <div className="flex flex-col items-center gap-2">
      <CanvasAdvisorPopover
        runningSubagentCount={2}
        diagnosis="Q2 已在 Ma=6 取得突破，但 Q3 过渡区转捩尚缺校验。"
        suggestions={[
          {
            id: "s1",
            title: "围绕 Q2 迭代 v4 表述",
            detail: "补齐宽速域与转捩边界约束。",
          },
          {
            id: "s2",
            title: "框选合成组会汇报 PPT",
            detail: "固化 Q1 + Q2 + 实验对照快照。",
          },
        ]}
        onPickSuggestion={(item) => setPicked(item.title)}
        onAsk={(q) => setPicked(`已提问：${q}`)}
      />
      {picked ? (
        <span className="text-xs text-muted-foreground">{picked}</span>
      ) : null}
    </div>
  )
}

function CanvasViewportHudMicro() {
  const [mode, setMode] = React.useState<CanvasDisplayMode>("expanded")
  const [boxSelect, setBoxSelect] = React.useState(false)
  const [zoom, setZoom] = React.useState(100)
  return (
    <CanvasViewportHud
      zoomPercent={zoom}
      displayMode={mode}
      onDisplayModeChange={setMode}
      boxSelectActive={boxSelect}
      onBoxSelectActiveChange={setBoxSelect}
      onZoomOut={() => setZoom((z) => Math.max(50, z - 10))}
      onZoomIn={() => setZoom((z) => Math.min(160, z + 10))}
      onFit={() => setZoom(100)}
    />
  )
}

export const RESEARCH_CANVAS_SINGLE_ITEMS: SingleComponentItem[] = [
  {
    id: "single-canvas-question-node",
    title: "科学问题双档节点",
    registryName: "canvas-question-node",
    category: "agent",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/ui/canvas-question-node.tsx",
    description:
      "骨架浏览态只显“是什么”，单击展开“是什么/为什么/怎么验证”与当前进展数据条，无微芯片槽。",
    keywords: "canvas question node scientific skeleton expand 科学问题 画布 节点 骨架",
    usageSnippet: `import { CanvasQuestionNode } from "@/components/ui/canvas-question-node"

<CanvasQuestionNode
  title="非均匀展向钝化能否在控热的同时保住下表面高压？"
  versionLabel="v3"
  status="running"
  expanded={expanded}
  stats={{ surveys: 2, experiments: 1, deliverables: 1 }}
  onToggleExpand={() => setExpanded(!expanded)}
/>`,
    render: () => <CanvasQuestionNodeMicro />,
  },
  {
    id: "single-canvas-artifact-node",
    title: "独立协作产物节点",
    registryName: "canvas-artifact-node",
    category: "agent",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/ui/canvas-artifact-node.tsx",
    description:
      "承载人机协作后的文献调研、实验结论、假设与产出 Object（绝不放原始 PDF），悬停产物点亮溯源。",
    keywords: "canvas artifact node deliverable survey experiment 协作节点 产物 溯源",
    usageSnippet: `import { CanvasArtifactNode } from "@/components/ui/canvas-artifact-node"

<CanvasArtifactNode
  title="阶段组会汇报 · 前缘非均匀钝化初验"
  kind="deliverable"
  sourceCount={4}
  onHighlightSourcesChange={setShowAura}
/>`,
    render: () => <CanvasArtifactNodeMicro />,
  },
  {
    id: "single-canvas-version-pill",
    title: "问题演进版本胶囊",
    registryName: "canvas-version-pill",
    category: "agent",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/ui/canvas-version-pill.tsx",
    description:
      "历史理解版本折叠为虚线胶囊并标注演进动因与下游派生支线，点击可原地展开回溯。",
    keywords: "canvas version pill evolution track history 版本 演进 胶囊 历史",
    usageSnippet: `import { CanvasVersionPill } from "@/components/ui/canvas-version-pill"

<CanvasVersionPill
  version="v2"
  statement="采用变半径钝化能否降低激波溢流？"
  evolutionReason="文献调研后从材料思路转向几何修型"
  branches={[{ id: "q3", label: "下游：过渡区横流转捩" }]}
/>`,
    render: () => <CanvasVersionPillMicro />,
  },
  {
    id: "single-canvas-context-wing",
    title: "课题概览与规矩左翼",
    registryName: "canvas-context-wing",
    category: "agent",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/ui/canvas-context-wing.tsx",
    description:
      "固定在画布左翼的课题纪要与铁律规矩面板，启用规矩自动注入全部节点对话，可一键折叠为细耳标。",
    keywords: "canvas context wing rules knowledge notes 课题 规矩 铁律 纪要 左翼",
    usageSnippet: `import { CanvasContextWing } from "@/components/ui/canvas-context-wing"

<CanvasContextWing
  topicTitle="乘波体前缘钝化平衡"
  overview="在控热红线内保住升阻比。"
  rules={rules}
  onToggleRule={toggleRule}
/>`,
    render: () => <CanvasContextWingMicro />,
  },
  {
    id: "single-canvas-selection-bar",
    title: "选区上下文与合成条",
    registryName: "canvas-selection-bar",
    category: "agent",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/ui/canvas-selection-bar.tsx",
    description:
      "节点级选区折叠芯片栏，一键开启刷新上下文临时对话、虚线框选合成产物 Object 与撤销写入。",
    keywords: "canvas selection bar synthesize ephemeral chat 选区 胶囊 框选 合成",
    usageSnippet: `import { CanvasSelectionBar } from "@/components/ui/canvas-selection-bar"

<CanvasSelectionBar
  items={selectedItems}
  canUndo={canUndo}
  onStartEphemeralChat={openChat}
  onSynthesize={synthesize}
  onUndo={undo}
/>`,
    render: () => <CanvasSelectionBarMicro />,
  },
  {
    id: "single-canvas-proposal-card",
    title: "幽灵态半自动建议卡",
    registryName: "canvas-proposal-card",
    category: "agent",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/ui/canvas-proposal-card.tsx",
    description:
      "Agent 提出虚线幽灵态画布变更建议（版本迭代/派生问题/合成产出），经研究者确认后才写入。",
    keywords: "canvas proposal ghost semi-automatic accept 建议卡 幽灵态 半自动 采纳",
    usageSnippet: `import { CanvasProposalCard } from "@/components/ui/canvas-proposal-card"

<CanvasProposalCard
  kind="refine-question"
  title="迭代 Q2 表述至 v4"
  summary="纳入 Ma=6 初验与转捩边界约束。"
  onAccept={accept}
  onDismiss={dismiss}
/>`,
    render: () => <CanvasProposalCardMicro />,
    variants: [
      {
        id: "comfortable",
        label: "comfortable",
        render: () => <CanvasProposalCardMicro />,
      },
      {
        id: "compact",
        label: "compact",
        render: () => <CanvasProposalCardMicro density="compact" />,
      },
    ],
  },
  {
    id: "single-canvas-advisor-popover",
    title: "画布总秘书问询浮层",
    registryName: "canvas-advisor-popover",
    category: "agent",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/ui/canvas-advisor-popover.tsx",
    description:
      "仅出现在画布视图顶部中央的小准总秘书胶囊，随时展开课题态势诊断、下一步建议与快问入口。",
    keywords: "canvas advisor popover supervisor diagnosis 总秘书 诊断 浮层 小准",
    usageSnippet: `import { CanvasAdvisorPopover } from "@/components/ui/canvas-advisor-popover"

<CanvasAdvisorPopover
  runningSubagentCount={2}
  diagnosis="Q2 已获突破，Q3 转捩风险待校验。"
  suggestions={suggestions}
  onPickSuggestion={handlePick}
/>`,
    render: () => <CanvasAdvisorPopoverMicro />,
  },
  {
    id: "single-canvas-viewport-hud",
    title: "画布视口与模式控制条",
    registryName: "canvas-viewport-hud",
    category: "nav-overlay",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/ui/canvas-viewport-hud.tsx",
    description:
      "聚合完全展开/问题骨架双档切换、虚线框选开关与等宽缩放复位按钮的悬浮控制条。",
    keywords: "canvas viewport hud zoom skeleton expanded 视口 缩放 骨架 完全展开",
    usageSnippet: `import { CanvasViewportHud } from "@/components/ui/canvas-viewport-hud"

<CanvasViewportHud
  zoomPercent={100}
  displayMode={mode}
  onDisplayModeChange={setMode}
  boxSelectActive={boxSelect}
  onBoxSelectActiveChange={setBoxSelect}
/>`,
    render: () => <CanvasViewportHudMicro />,
  },
]
