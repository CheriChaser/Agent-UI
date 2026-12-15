"use client"

import * as React from "react"

import { VisualAssetBoard } from "@/registry/blocks/assets/visual-asset-board"

import type { ShowcaseEntry } from "./types"

export const BATCH_VISUAL_ASSET_ENTRIES: ShowcaseEntry[] = [
  {
    id: "batch-visual-asset-board",
    title: "图像资源交互验收板",
    navTitle: "统一图像资源",
    group: "图像资源",
    registryName: "block-visual-asset-board",
    sourceOrigin: "custom-block",
    sourcePath: "registry-web/registry/blocks/assets/visual-asset-board.tsx",
    description:
      "独立检索、分类、网格与列表切换；点击资源检查尺寸、亮暗背景、单色与角色状态。",
    keywords: "头像 Logo 图像资源 搜索 网格 列表 亮暗 尺寸",
    usageSnippet: `import { VisualAssetBoard } from "@/components/blocks/assets/visual-asset-board"

const [selectedId, setSelectedId] = useState("avatar:coordinator")
<VisualAssetBoard selectedId={selectedId} onSelect={(asset) => setSelectedId(asset.id)} />`,
    render: () => <BatchVisualAssetDemo />,
  },
]

function BatchVisualAssetDemo() {
  const [selectedId, setSelectedId] = React.useState<string | null>(
    "provider:kimi"
  )
  return (
    <VisualAssetBoard
      selectedId={selectedId}
      onSelect={(asset) => setSelectedId(asset.id)}
      title="图像资源管理"
      description="独立板块演示内部搜索；所有图形均从现有事实源实时读取。"
    />
  )
}
