"use client"

import * as React from "react"

import { REGISTRY_BASE_URL } from "@/app/_lib/registry-base"
import { VisualAssetBoard } from "@/registry/blocks/assets/visual-asset-board"
import { VISUAL_ASSETS } from "@/registry/ui/visual-assets"

import type { ShowcaseEntry } from "./types"

export function VisualAssetGalleryDemo({
  query = "",
  searchable = true,
}: {
  query?: string
  searchable?: boolean
}) {
  const [selectedId, setSelectedId] = React.useState<string | null>(
    "avatar:coordinator"
  )
  return (
    <VisualAssetBoard
      key={query}
      id="visual-asset-library"
      assets={VISUAL_ASSETS}
      registryBaseUrl={REGISTRY_BASE_URL}
      defaultQuery={query}
      searchable={searchable}
      selectedId={selectedId}
      onSelect={(asset) => setSelectedId(asset.id)}
    />
  )
}

export const VISUAL_ASSET_ENTRIES: ShowcaseEntry[] = [
  {
    id: "block-visual-asset-board",
    title: "统一图像资源库",
    navTitle: "图像资源",
    group: "图像资源",
    registryName: "block-visual-asset-board",
    sourceOrigin: "custom-block",
    sourcePath: "registry-web/registry/blocks/assets/visual-asset-board.tsx",
    description:
      "16 个科研角色、LLM 与服务商 Logo、36 个智能体客户端共用一套目录、检索、预览与来源元数据。",
    keywords: "头像 图像资源 Logo LLM provider agent assets avatar 图标库",
    usageSnippet: `import { VisualAssetBoard } from "@/components/blocks/assets/visual-asset-board"

<VisualAssetBoard />`,
    render: () => <VisualAssetGalleryDemo />,
  },
]
