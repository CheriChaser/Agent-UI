import snapshot from "./gallery-snapshot.json"

export type GallerySurface = "page" | "batch"
export type GalleryCoverage = "previewed" | "internal" | "leaf" | "theme"
export type GalleryPlacementKind = "booth" | "card"

/** registry.json 的 type 形如 `registry:ui`；画廊 UI 只关心后半段 */
export type GalleryAssetType = "block" | "ui" | "lib" | "hook" | "theme" | "file"

/** registry.json 目前只产出这六种 type；新增类型必须在这里显式登记 */
const REGISTRY_TYPE_TO_ASSET_TYPE: Record<string, GalleryAssetType> = {
  "registry:block": "block",
  "registry:ui": "ui",
  "registry:lib": "lib",
  "registry:hook": "hook",
  "registry:theme": "theme",
  "registry:file": "file",
}

function assetTypeOf(type: string): GalleryAssetType {
  const mapped = REGISTRY_TYPE_TO_ASSET_TYPE[type]
  // 不静默降级：未知类型直接让构建期的静态预渲染失败，而不是变成一张没有任何分组的卡片
  if (!mapped) throw new Error(`画廊索引遇到未登记的 registry type：${type}`)
  return mapped
}

export interface GalleryAsset {
  name: string
  type: GalleryAssetType
  /** registry.json 里的中文标题；无标题时回落为注册名 */
  title: string
  /** registry.json 里的一句话说明（最长 200 字） */
  description: string
  /** registry.json 的 files[].path（仓库相对，不含 registry-web/ 前缀） */
  path: string
  coverage: GalleryCoverage
  /** 该资产出现的展位 id；同一资产可被多个展位预览 */
  placements: string[]
  /** registry.json 的 registryDependencies（已归一化），用于把内部依赖挂到它的使用者上 */
  dependencies: string[]
}

export interface GalleryPlacement {
  /** 展位/卡片 id，同时也是页面锚点 */
  id: string
  asset: string
  surface: GallerySurface
  slice: string
  kind: GalleryPlacementKind
  file: string
  line: number
}

export interface GallerySlice {
  id: string
  surface: GallerySurface
  label: string
  hint: string
  order: number
  kind: "booths" | "cards" | "mixed"
  files: string[]
  placements: string[]
}

export interface GalleryStats {
  registry: { total: number; byType: Record<string, number> }
  placements: {
    total: number
    uniqueAssets: number
    bySurface: Record<string, number>
  }
  coverage: Record<GalleryCoverage, number>
}

/**
 * 画廊索引的只读入口。
 * 数据由 `pnpm gallery:write` 从 registry.json + app/_demos/*.demo.tsx 生成，
 * UI 只读快照，避免把 165 KB 的 registry.json 打进客户端包。
 */
export const GALLERY_STATS = snapshot.stats as GalleryStats
export const GALLERY_SLICES = snapshot.slices as readonly GallerySlice[]
export const GALLERY_ASSETS: readonly GalleryAsset[] = (
  snapshot.assets as readonly (Omit<GalleryAsset, "type"> & { type: string })[]
).map((asset) => ({
  ...asset,
  // 快照保留 registry.json 原文（registry:ui），UI 只拿到 ui / block …
  type: assetTypeOf(asset.type),
}))
export const GALLERY_PLACEMENTS = snapshot.placements as readonly GalleryPlacement[]
export const GALLERY_DUPLICATES = snapshot.duplicates as readonly {
  asset: string
  placements: string[]
}[]
export const KNOWN_UNPREVIEWED = snapshot.knownUnpreviewed as Readonly<
  Record<string, string>
>

export const ASSET_BY_NAME: ReadonlyMap<string, GalleryAsset> = new Map(
  GALLERY_ASSETS.map((asset) => [asset.name, asset])
)

export const PLACEMENT_BY_ID: ReadonlyMap<string, GalleryPlacement> = new Map(
  GALLERY_PLACEMENTS.map((placement) => [placement.id, placement])
)

export function placementsForSurface(
  surface: GallerySurface
): readonly GalleryPlacement[] {
  return GALLERY_PLACEMENTS.filter((placement) => placement.surface === surface)
}

export function placementsForSlice(sliceId: string): readonly GalleryPlacement[] {
  return GALLERY_PLACEMENTS.filter((placement) => placement.slice === sliceId)
}

/** 按「可预览性」分组：无独立展位的资产也必须能被搜索到，而不是渲染空卡片 */
export function assetsByCoverage(): Record<GalleryCoverage, GalleryAsset[]> {
  const groups: Record<GalleryCoverage, GalleryAsset[]> = {
    previewed: [],
    internal: [],
    leaf: [],
    theme: [],
  }
  for (const asset of GALLERY_ASSETS) {
    groups[asset.coverage].push(asset)
  }
  return groups
}

/** 反查：某个组件在哪些地方被预览（重复展位在 UI 里显示为「2 处预览」） */
export function placementsForAsset(assetName: string): readonly GalleryPlacement[] {
  return GALLERY_PLACEMENTS.filter(
    (placement) => placement.asset === assetName
  )
}
