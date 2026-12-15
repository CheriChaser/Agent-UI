"use client"

import * as React from "react"
import {
  AlertCircleIcon,
  ArrowUpRightIcon,
  CheckCircle2Icon,
  CheckIcon,
  CopyIcon,
  FileCode2Icon,
  FileImageIcon,
  FileSpreadsheetIcon,
  FileTextIcon,
  FolderPlusIcon,
  HardDriveIcon,
  SparklesIcon,
  UploadIcon,
} from "lucide-react"

import { Badge } from "@/registry/ui/badge"
import { Button } from "@/registry/ui/button"
import {
  ContextMenu,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/registry/ui/context-menu"
import { FileTree, FileTreeFile, FileTreeFolder } from "@/registry/ui/file-tree"
import {
  ProportionBar,
  type ProportionSegment,
} from "@/registry/blocks/agent-ui/research-workbench/research-surface"
import type { DemoObjectId, DemoObjectSpec } from "./reading-demo-catalog"

type DatasetMode = "built" | "uploaded" | "broken"

interface AssetTreeEntry {
  readonly id: string
  readonly name: string
  readonly path: string
  readonly kind: "folder" | "file"
  readonly size: string
  /** 占当前数据集总存储空间的百分比（0–100），用于吸顶+用量微条展示。 */
  readonly usagePct?: number
  readonly role?: string
  readonly iconKind?: "csv" | "image" | "code" | "text"
  readonly missing?: boolean
  readonly children?: readonly AssetTreeEntry[]
}

interface DatasetPreset {
  readonly originLabel: string
  readonly storageLabel: string
  readonly description: string
  readonly fileCount: number
  readonly folderCount: number
  readonly totalSize: string
  readonly primaryFormat: string
  readonly compositionLabel: string
  readonly composition: readonly ProportionSegment[]
  readonly buildSummary: string
  readonly checksum: string
  readonly brokenNote?: string
  readonly linkedExperiment?: { readonly id: DemoObjectId; readonly title: string }
  readonly defaultExpanded: readonly string[]
  readonly defaultSelectedId: string
  readonly tree: readonly AssetTreeEntry[]
}

const DATASET_PRESETS: Record<DatasetMode, DatasetPreset> = {
  built: {
    originLabel: "Agent 构建",
    storageLabel: "仓内托管",
    description:
      "由 Ma 6 高超声速风洞 4 个测次原始测点经预处理脚本去噪、统一量纲并归档整理，供主对照实验直接调用。",
    fileCount: 18,
    folderCount: 5,
    totalSize: "412 MB",
    primaryFormat: "Parquet · CSV",
    compositionLabel: "目录构成",
    composition: [
      { id: "raw", label: "raw/ 原始材料", count: 12, tone: "primary" },
      { id: "processed", label: "processed/ 清洗产物", count: 4, tone: "secondary" },
      { id: "scripts", label: "scripts/ 处理脚本", count: 2, tone: "muted" },
    ],
    buildSummary: "prep_clean.py · 从本地测点材料构建",
    checksum: "sha 7d2e…8b",
    linkedExperiment: { id: "exp-conf-1", title: "等平均半径对照" },
    defaultExpanded: ["raw", "raw-0705", "raw-0712", "processed", "scripts"],
    defaultSelectedId: "proc-main",
    tree: [
      {
        id: "raw",
        name: "raw",
        path: "raw/",
        kind: "folder",
        size: "328 MB",
        usagePct: 80,
        children: [
          {
            id: "raw-0705",
            name: "run_0705",
            path: "raw/run_0705/",
            kind: "folder",
            size: "164 MB",
            usagePct: 40,
            children: [
              { id: "r1", name: "sensor_heatflux_01.csv", path: "raw/run_0705/sensor_heatflux_01.csv", kind: "file", size: "42.6 MB", usagePct: 10, role: "原始", iconKind: "csv" },
              { id: "r2", name: "sensor_heatflux_02.csv", path: "raw/run_0705/sensor_heatflux_02.csv", kind: "file", size: "41.8 MB", usagePct: 10, role: "原始", iconKind: "csv" },
              { id: "r3", name: "pressure_tap_array.csv", path: "raw/run_0705/pressure_tap_array.csv", kind: "file", size: "39.4 MB", usagePct: 10, role: "原始", iconKind: "csv" },
              { id: "r4", name: "tunnel_conditions.json", path: "raw/run_0705/tunnel_conditions.json", kind: "file", size: "18 KB", iconKind: "text" },
            ],
          },
          {
            id: "raw-0712",
            name: "run_0712",
            path: "raw/run_0712/",
            kind: "folder",
            size: "164 MB",
            usagePct: 40,
            children: [
              { id: "r5", name: "sensor_heatflux_a2.csv", path: "raw/run_0712/sensor_heatflux_a2.csv", kind: "file", size: "44.1 MB", usagePct: 11, role: "原始", iconKind: "csv" },
              { id: "r6", name: "calibration_zero.csv", path: "raw/run_0712/calibration_zero.csv", kind: "file", size: "12.4 MB", usagePct: 3, iconKind: "csv" },
              { id: "r7", name: "run_notes.md", path: "raw/run_0712/run_notes.md", kind: "file", size: "4.2 KB", iconKind: "text" },
            ],
          },
        ],
      },
      {
        id: "processed",
        name: "processed",
        path: "processed/",
        kind: "folder",
        size: "82 MB",
        usagePct: 20,
        children: [
          { id: "proc-main", name: "windtunnel_clean.parquet", path: "processed/windtunnel_clean.parquet", kind: "file", size: "64.8 MB", usagePct: 16, role: "主数据", iconKind: "csv" },
          { id: "proc-meta", name: "run_index.csv", path: "processed/run_index.csv", kind: "file", size: "240 KB", iconKind: "csv" },
          { id: "proc-ex", name: "cleaning_log.json", path: "processed/cleaning_log.json", kind: "file", size: "9.1 KB", iconKind: "text" },
        ],
      },
      {
        id: "scripts",
        name: "scripts",
        path: "scripts/",
        kind: "folder",
        size: "14 KB",
        usagePct: 1,
        children: [
          { id: "sc-clean", name: "prep_clean.py", path: "scripts/prep_clean.py", kind: "file", size: "8.6 KB", role: "清洗脚本", iconKind: "code" },
          { id: "sc-check", name: "verify_manifest.py", path: "scripts/verify_manifest.py", kind: "file", size: "5.4 KB", iconKind: "code" },
        ],
      },
      { id: "manifest", name: "manifest.json", path: "manifest.json", kind: "file", size: "3.8 KB", role: "只读", iconKind: "text" },
    ],
  },
  uploaded: {
    originLabel: "本地上传",
    storageLabel: "仓内托管",
    description:
      "用户直接上传的 Ma 6 纹影高速相机原始影像序列、标定板参数与同步触发日志，完整保留本地文件夹结构，尚未清洗整理。",
    fileCount: 48,
    folderCount: 5,
    totalSize: "1.84 GB",
    primaryFormat: "TIFF · JSON",
    compositionLabel: "格式构成",
    composition: [
      { id: "tiff", label: "TIFF 原始帧", count: 36, tone: "primary" },
      { id: "calib", label: "标定参数", count: 6, tone: "secondary" },
      { id: "logs", label: "触发日志", count: 6, tone: "muted" },
    ],
    buildSummary: "本地拖拽上传 · 保留原始目录层级",
    checksum: "sha 3a91…4f",
    defaultExpanded: ["frames", "frames-0705", "frames-0712", "calibration", "logs"],
    defaultSelectedId: "f-001",
    tree: [
      {
        id: "frames",
        name: "raw_frames",
        path: "raw_frames/",
        kind: "folder",
        size: "1.78 GB",
        usagePct: 97,
        children: [
          {
            id: "frames-0705",
            name: "run_0705_baseline",
            path: "raw_frames/run_0705_baseline/",
            kind: "folder",
            size: "890 MB",
            usagePct: 48,
            children: [
              { id: "f-001", name: "schlieren_0001.tiff", path: "raw_frames/run_0705_baseline/schlieren_0001.tiff", kind: "file", size: "49.4 MB", usagePct: 3, role: "原始", iconKind: "image" },
              { id: "f-002", name: "schlieren_0002.tiff", path: "raw_frames/run_0705_baseline/schlieren_0002.tiff", kind: "file", size: "49.4 MB", usagePct: 3, role: "原始", iconKind: "image" },
              { id: "f-003", name: "schlieren_0003.tiff", path: "raw_frames/run_0705_baseline/schlieren_0003.tiff", kind: "file", size: "49.5 MB", usagePct: 3, role: "原始", iconKind: "image" },
              { id: "f-004", name: "schlieren_0004.tiff", path: "raw_frames/run_0705_baseline/schlieren_0004.tiff", kind: "file", size: "49.3 MB", usagePct: 3, role: "原始", iconKind: "image" },
            ],
          },
          {
            id: "frames-0712",
            name: "run_0712_modulated",
            path: "raw_frames/run_0712_modulated/",
            kind: "folder",
            size: "890 MB",
            usagePct: 48,
            children: [
              { id: "f-005", name: "schlieren_a04_0001.tiff", path: "raw_frames/run_0712_modulated/schlieren_a04_0001.tiff", kind: "file", size: "49.5 MB", usagePct: 3, role: "原始", iconKind: "image" },
              { id: "f-006", name: "schlieren_a04_0002.tiff", path: "raw_frames/run_0712_modulated/schlieren_a04_0002.tiff", kind: "file", size: "49.4 MB", usagePct: 3, role: "原始", iconKind: "image" },
              { id: "f-007", name: "schlieren_a04_0003.tiff", path: "raw_frames/run_0712_modulated/schlieren_a04_0003.tiff", kind: "file", size: "49.6 MB", usagePct: 3, role: "原始", iconKind: "image" },
            ],
          },
        ],
      },
      {
        id: "calibration",
        name: "calibration",
        path: "calibration/",
        kind: "folder",
        size: "54 MB",
        usagePct: 3,
        children: [
          { id: "c-001", name: "scale_grid_5mm.tiff", path: "calibration/scale_grid_5mm.tiff", kind: "file", size: "48.2 MB", usagePct: 3, role: "标定", iconKind: "image" },
          { id: "c-002", name: "camera_intrinsics.json", path: "calibration/camera_intrinsics.json", kind: "file", size: "12 KB", iconKind: "text" },
          { id: "c-003", name: "optical_setup.md", path: "calibration/optical_setup.md", kind: "file", size: "3.1 KB", iconKind: "text" },
        ],
      },
      {
        id: "logs",
        name: "logs",
        path: "logs/",
        kind: "folder",
        size: "6.2 MB",
        usagePct: 1,
        children: [
          { id: "l-001", name: "trigger_timestamps.csv", path: "logs/trigger_timestamps.csv", kind: "file", size: "2.1 MB", iconKind: "csv" },
          { id: "l-002", name: "exposure_log.csv", path: "logs/exposure_log.csv", kind: "file", size: "1.8 MB", iconKind: "csv" },
        ],
      },
    ],
  },
  broken: {
    originLabel: "外部引用",
    storageLabel: "外部路径",
    description:
      "挂载自本地高速阵列的高焓激波风洞热流测点分片档案，仅索引目录与摘要指纹，不向工作区重复拷贝大文件。",
    fileCount: 14,
    folderCount: 3,
    totalSize: "6.40 GB",
    primaryFormat: "HDF5 · CSV",
    compositionLabel: "资产状态",
    composition: [
      { id: "ok", label: "校验正常分片", count: 10, tone: "primary" },
      { id: "meta", label: "索引与说明", count: 2, tone: "secondary" },
      { id: "err", label: "校验异常", count: 2, tone: "destructive" },
    ],
    buildSummary: "外部只读指针 · /data/hypersonic_v3",
    checksum: "2 文件失配",
    brokenNote: "外部路径下 2 个分片文件校验失配或缺失，已暂停用于新实验。",
    linkedExperiment: { id: "exp-run-1", title: "Ma 6.5 外推验证" },
    defaultExpanded: ["shards", "index"],
    defaultSelectedId: "sh-b",
    tree: [
      {
        id: "shards",
        name: "shards",
        path: "shards/",
        kind: "folder",
        size: "6.38 GB",
        usagePct: 99,
        children: [
          { id: "sh-a", name: "batch_0705_a.h5", path: "shards/batch_0705_a.h5", kind: "file", size: "540 MB", usagePct: 8, iconKind: "csv" },
          { id: "sh-b", name: "batch_0705_b.h5", path: "shards/batch_0705_b.h5", kind: "file", size: "—", role: "缺失", missing: true, iconKind: "csv" },
          { id: "sh-c", name: "batch_0705_c.h5", path: "shards/batch_0705_c.h5", kind: "file", size: "—", role: "失配", missing: true, iconKind: "csv" },
          { id: "sh-d", name: "batch_0712_a.h5", path: "shards/batch_0712_a.h5", kind: "file", size: "528 MB", usagePct: 8, iconKind: "csv" },
          { id: "sh-e", name: "batch_0712_b.h5", path: "shards/batch_0712_b.h5", kind: "file", size: "532 MB", usagePct: 8, iconKind: "csv" },
        ],
      },
      {
        id: "index",
        name: "index",
        path: "index/",
        kind: "folder",
        size: "18 MB",
        usagePct: 1,
        children: [
          { id: "idx-1", name: "shard_manifest.json", path: "index/shard_manifest.json", kind: "file", size: "24 KB", role: "指纹清单", iconKind: "text" },
          { id: "idx-2", name: "channel_map.csv", path: "index/channel_map.csv", kind: "file", size: "18 MB", iconKind: "csv" },
        ],
      },
    ],
  },
}

function collectFolderIds(entries: readonly AssetTreeEntry[]): string[] {
  const ids: string[] = []
  for (const entry of entries) {
    if (entry.kind === "folder") {
      ids.push(entry.id)
      if (entry.children) ids.push(...collectFolderIds(entry.children))
    }
  }
  return ids
}

function findEntryById(entries: readonly AssetTreeEntry[], id: string | null): AssetTreeEntry | null {
  if (!id) return null
  for (const entry of entries) {
    if (entry.id === id) return entry
    if (entry.children) {
      const found = findEntryById(entry.children, id)
      if (found) return found
    }
  }
  return null
}

function entryIcon(kind?: AssetTreeEntry["iconKind"]) {
  if (kind === "csv") return <FileSpreadsheetIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
  if (kind === "image") return <FileImageIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
  if (kind === "code") return <FileCode2Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
  return <FileTextIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
}

function UsageMeter({ pct }: { pct: number }) {
  const clamped = Math.max(4, Math.min(100, pct))
  return (
    <span aria-hidden className="inline-flex h-1 w-10 shrink-0 overflow-hidden rounded-full bg-muted">
      <span style={{ width: `${clamped}%` }} className="block h-full rounded-full bg-foreground/70" />
    </span>
  )
}

function renderTreeNodes(entries: readonly AssetTreeEntry[]): React.ReactNode {
  return entries.map((entry) => {
    if (entry.kind === "folder") {
      return (
        <FileTreeFolder
          key={entry.id}
          id={entry.id}
          name={entry.name}
          suffix={
            <span className="inline-flex shrink-0 items-center gap-2 font-mono text-xs text-muted-foreground tabular-nums">
              {entry.usagePct !== undefined ? <UsageMeter pct={entry.usagePct} /> : null}
              {entry.usagePct !== undefined ? (
                <span className="w-7 text-right">{entry.usagePct}%</span>
              ) : null}
              <span className="w-14 text-right">{entry.size}</span>
            </span>
          }
        >
          {entry.children ? renderTreeNodes(entry.children) : null}
        </FileTreeFolder>
      )
    }

    return (
      <FileTreeFile
        key={entry.id}
        id={entry.id}
        name={entry.name}
        icon={entryIcon(entry.iconKind)}
        suffix={
          <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-xs tabular-nums">
            {entry.role ? (
              <span
                className={
                  entry.missing
                    ? "rounded-sm bg-destructive/15 px-1.5 py-0.5 text-destructive"
                    : "rounded-sm bg-muted px-1.5 py-0.5 text-muted-foreground"
                }
              >
                {entry.role}
              </span>
            ) : null}
            {entry.usagePct !== undefined && !entry.missing ? (
              <UsageMeter pct={entry.usagePct} />
            ) : null}
            <span className="w-14 text-right text-muted-foreground">{entry.size}</span>
          </span>
        }
      />
    )
  })
}

export function DatasetDemoContent({
  spec,
  tab,
  onTabChange,
  onOpenObject,
  onAsk,
}: {
  spec: DemoObjectSpec
  tab: string
  onTabChange: (nextTab: string) => void
  onOpenObject: (id: DemoObjectId, opts?: { newTab?: boolean }) => void
  onAsk: (refLabel: string, prompt?: string) => void
}) {
  const mode: DatasetMode =
    spec.mode === "uploaded" ? "uploaded" : spec.mode === "broken" ? "broken" : "built"
  const preset = DATASET_PRESETS[mode]
  const allFolders = React.useMemo(() => collectFolderIds(preset.tree), [preset.tree])

  const [expanded, setExpanded] = React.useState<string[]>(() => [...preset.defaultExpanded])
  const [selectedId, setSelectedId] = React.useState<string | null>(preset.defaultSelectedId)
  const [copiedPath, setCopiedPath] = React.useState(false)

  React.useEffect(() => {
    setExpanded([...preset.defaultExpanded])
    setSelectedId(preset.defaultSelectedId)
    setCopiedPath(false)
  }, [mode, preset.defaultExpanded, preset.defaultSelectedId])

  const selectedEntry = React.useMemo(
    () => findEntryById(preset.tree, selectedId),
    [preset.tree, selectedId],
  )
  const isAllExpanded = expanded.length >= allFolders.length

  const copySelectedPath = (path: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(path)
    }
    setCopiedPath(true)
    window.setTimeout(() => setCopiedPath(false), 1600)
  }

  /* ------------------------------ Tab 2: 文件 ------------------------------ */
  if (tab === "files") {
    return (
      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-mono text-muted-foreground tabular-nums">
            {preset.folderCount} 目录 · {preset.fileCount} 文件 · {preset.totalSize}
          </span>
          <div className="flex shrink-0 items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={() => setExpanded(isAllExpanded ? [] : allFolders)}
            >
              {isAllExpanded ? "全部收起" : "全部展开"}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() =>
                onAsk(
                  `${spec.tabTitle} · 追加文件`,
                  `向「${spec.title}」追加本地新文件，并生成新的只读版本快照（不覆盖当前版本）。`,
                )
              }
            >
              <FolderPlusIcon aria-hidden />
              追加文件
            </Button>
          </div>
        </div>

        <ContextMenuTrigger>
          <div
            className="max-h-72 overflow-y-auto border-y bg-background"
            onContextMenu={(event) => {
              const node = event.target instanceof Element ? event.target : null
              const id = node?.closest("[data-id]")?.getAttribute("data-id")
              if (id) setSelectedId(id)
            }}
          >
            <FileTree
              stickyFolders
              expanded={expanded}
              onExpandedChange={setExpanded}
              selected={selectedId}
              onSelectedChange={setSelectedId}
              aria-label={`${spec.title} 文件目录`}
            >
              {renderTreeNodes(preset.tree)}
            </FileTree>
          </div>
          <ContextMenu
            aria-label="数据集文件操作"
            onAction={(key) => {
              if (!selectedEntry) return
              if (key === "copy") copySelectedPath(selectedEntry.path)
              if (key === "ask") {
                onAsk(
                  `${spec.tabTitle} · ${selectedEntry.name}`,
                  `结合数据集「${spec.title}」中的 ${selectedEntry.path} 进行检查或预处理。`,
                )
              }
              if (key === "append") {
                onAsk(
                  `${spec.tabTitle} · 追加文件`,
                  `向「${spec.title}」的 ${selectedEntry.path} 追加新文件并冻结新版只读快照。`,
                )
              }
            }}
          >
            <ContextMenuItem id="copy" icon={CopyIcon}>
              复制相对路径
            </ContextMenuItem>
            <ContextMenuItem id="ask" icon={SparklesIcon}>
              @ 引用到对话
            </ContextMenuItem>
            <ContextMenuSeparator />
            <ContextMenuItem id="append" icon={FolderPlusIcon}>
              追加文件（新版快照）
            </ContextMenuItem>
          </ContextMenu>
        </ContextMenuTrigger>

        {selectedEntry ? (
          <div className="flex items-center justify-between gap-2 rounded-lg bg-muted/40 px-3 py-2 text-xs">
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="truncate font-mono font-medium text-foreground" title={selectedEntry.path}>
                {selectedEntry.path}
              </span>
              <span className="text-muted-foreground tabular-nums">
                {selectedEntry.kind === "folder" ? "目录资产" : "原材料文件（只读，不展开正文）"} ·{" "}
                {selectedEntry.size}
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => copySelectedPath(selectedEntry.path)}
              >
                {copiedPath ? <CheckIcon aria-hidden /> : <CopyIcon aria-hidden />}
                {copiedPath ? "已复制" : "路径"}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() =>
                  onAsk(
                    `${spec.tabTitle} · ${selectedEntry.name}`,
                    `结合数据集「${spec.title}」中的 ${selectedEntry.path} 进行检查或预处理。`,
                  )
                }
              >
                @ 引用
              </Button>
            </div>
          </div>
        ) : null}
      </div>
    )
  }

  /* ------------------------------ Tab 1: 概览 ------------------------------ */
  const isBroken = mode === "broken"
  const isUploaded = mode === "uploaded"

  return (
    <div className="flex min-w-0 flex-col gap-4">
      {/* Zone 1: 来源身份与简介 */}
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex min-w-0 items-center gap-1.5">
            <Badge variant={isBroken ? "destructive" : "secondary"}>
              {isUploaded ? (
                <UploadIcon aria-hidden />
              ) : isBroken ? (
                <AlertCircleIcon aria-hidden />
              ) : (
                <SparklesIcon aria-hidden />
              )}
              {preset.originLabel}
            </Badge>
            <span className="inline-flex items-center gap-1 text-muted-foreground">
              <HardDriveIcon className="size-3 shrink-0" aria-hidden />
              <span>{preset.storageLabel}</span>
            </span>
          </div>
          <span className="font-mono text-muted-foreground tabular-nums">
            {isBroken ? "校验异常" : "只读快照"}
          </span>
        </div>

        <p className="text-xs leading-relaxed text-foreground">{preset.description}</p>

        {isBroken && preset.brokenNote ? (
          <div className="flex items-center justify-between gap-2 rounded-lg bg-destructive/10 px-3 py-2 text-xs">
            <span className="inline-flex min-w-0 items-center gap-1.5 text-destructive">
              <AlertCircleIcon className="size-3.5 shrink-0" aria-hidden />
              <span className="truncate">{preset.brokenNote}</span>
            </span>
            <Button type="button" variant="outline" size="xs" onClick={() => onTabChange("files")}>
              定位文件
            </Button>
          </div>
        ) : null}
      </div>

      {/* Zone 2: 通用 3 栏硬指标（100% 全学科普适） */}
      <div className="grid grid-cols-3 divide-x border-y text-xs">
        <div className="flex flex-col gap-0.5 py-2.5 pr-3">
          <span className="text-muted-foreground">文件数</span>
          <span className="font-mono font-semibold text-foreground tabular-nums">{preset.fileCount}</span>
        </div>
        <div className="flex flex-col gap-0.5 px-3 py-2.5">
          <span className="text-muted-foreground">总大小</span>
          <span className="font-mono font-semibold text-foreground tabular-nums">{preset.totalSize}</span>
        </div>
        <div className="flex flex-col gap-0.5 py-2.5 pl-3">
          <span className="text-muted-foreground">主要格式</span>
          <span className="truncate font-semibold text-foreground">{preset.primaryFormat}</span>
        </div>
      </div>

      {/* Zone 3: 资产构成比例条 */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-medium text-foreground">{preset.compositionLabel}</span>
          <Button type="button" variant="ghost" size="xs" onClick={() => onTabChange("files")}>
            查看目录
            <ArrowUpRightIcon aria-hidden />
          </Button>
        </div>
        <ProportionBar label={preset.compositionLabel} segments={preset.composition} />
      </div>

      {/* Zone 4: 通用资产元信息与去向 */}
      <div className="flex flex-col divide-y text-xs">
        <div className="flex items-center justify-between gap-3 py-2.5">
          <span className="shrink-0 text-muted-foreground">来源与构建</span>
          <span className="min-w-0 truncate text-right font-medium text-foreground">
            {preset.buildSummary}
          </span>
        </div>
        <div className="flex items-center justify-between gap-3 py-2.5">
          <span className="inline-flex shrink-0 items-center gap-1.5 text-muted-foreground">
            {isBroken ? (
              <AlertCircleIcon className="size-3.5 text-destructive" aria-hidden />
            ) : (
              <CheckCircle2Icon className="size-3.5 text-foreground/75" aria-hidden />
            )}
            <span>完整性校验</span>
          </span>
          <span
            className={
              isBroken
                ? "font-mono font-medium text-destructive tabular-nums"
                : "rounded-sm bg-muted px-1.5 py-0.5 font-mono text-foreground tabular-nums"
            }
          >
            {preset.checksum}
          </span>
        </div>
        <div className="flex items-center justify-between gap-3 py-2.5">
          <span className="shrink-0 text-muted-foreground">关联实验</span>
          {preset.linkedExperiment ? (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={() => onOpenObject(preset.linkedExperiment!.id, { newTab: true })}
            >
              {preset.linkedExperiment.title}
              <ArrowUpRightIcon aria-hidden />
            </Button>
          ) : (
            <span className="text-muted-foreground">暂未被实验引用</span>
          )}
        </div>
      </div>

      {/* Zone 5: 通用底栏动作 */}
      <div className="grid grid-cols-2 gap-2 border-t pt-3">
        {isBroken ? (
          <>
            <Button
              type="button"
              size="xs"
              onClick={() =>
                onAsk(
                  `${spec.tabTitle} · 修复校验异常`,
                  `重新扫描外部路径 /data/hypersonic_v3，核对并修复缺失分片 batch_0705_b.h5 与 batch_0705_c.h5。`,
                )
              }
            >
              检查并修复资产
            </Button>
            <Button type="button" variant="outline" size="xs" onClick={() => onTabChange("files")}>
              查看文件 ({preset.fileCount})
            </Button>
          </>
        ) : isUploaded ? (
          <>
            <Button
              type="button"
              size="xs"
              onClick={() =>
                onAsk(
                  `${spec.tabTitle} · 清洗整理`,
                  `基于本地上传材料「${spec.title}」，编写预处理脚本清洗整理并生成新版数据集快照。`,
                )
              }
            >
              <SparklesIcon aria-hidden />
              让 Agent 清洗 / 整理
            </Button>
            <Button type="button" variant="outline" size="xs" onClick={() => onTabChange("files")}>
              查看文件 ({preset.fileCount})
            </Button>
          </>
        ) : (
          <>
            <Button
              type="button"
              size="xs"
              onClick={() =>
                onAsk(
                  `${spec.tabTitle} · 发起实验`,
                  `以只读数据集「${spec.title}」为输入，设计并创建一个新的对照实验方案。`,
                )
              }
            >
              基于此数据发起实验
              <ArrowUpRightIcon aria-hidden />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() =>
                onAsk(
                  `${spec.tabTitle} · 继续加工`,
                  `对数据集「${spec.title}」执行补充清洗或格式整理，并输出新版本快照。`,
                )
              }
            >
              让 Agent 整理 / 加工
            </Button>
          </>
        )}
      </div>
    </div>
  )
}
