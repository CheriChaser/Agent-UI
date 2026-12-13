#!/usr/bin/env node
/**
 * 画廊索引生成器 / 校验器
 *
 * 单一事实来源：registry.json（资产清单）+ app/_demos/*.demo.tsx（展位与卡片）
 * 产物：app/_lib/gallery-snapshot.json（只读契约，UI 不再直接 import 165 KB 的 registry.json）
 *
 * 用法：
 *   node scripts/gallery-index.mjs --write   生成/覆盖快照
 *   node scripts/gallery-index.mjs --check   校验快照是否与源码一致（CI/本地闸门，漂移即 exit 1）
 */
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const HERE = path.dirname(fileURLToPath(import.meta.url))
export const ROOT = path.resolve(HERE, "..")
const DEMO_DIR = path.join(ROOT, "app", "_demos")
const SLICES_FILE = path.join(ROOT, "app", "_lib", "gallery-slices.json")
export const SNAPSHOT_FILE = path.join(ROOT, "app", "_lib", "gallery-snapshot.json")

/** 已知「可独立安装但没有独立展位」的叶子资产：新增时把原因写在这里，测试会核对名单 */
export const KNOWN_UNPREVIEWED = {
  "agent-switcher": "被 Agent 配置行内联使用，没有独立展位",
  "document-hover-card": "挂在附件卡片的预览变体上，不单独占一张走廊卡",
  "artifact-card": "产物卡片，等待组合展位",
  "permission-editor": "权限编辑面板，尚无独立展位",
  "block-research-office": "调研办公室整页，仅源码",
  "block-research-profile": "研究者档案页，仅源码",
  "block-research-run-log": "运行日志页，仅源码",
  "block-skill-detail-dialog": "技能详情弹窗，仅源码",
  "block-topic-list": "课题列表，暂未接入上游独立展位",
  "block-topic-session-library": "课题会话库，暂未接入上游独立展位",
}

const SURFACE_ORDER = { page: 0, batch: 1 }

const readJson = (file) => JSON.parse(fs.readFileSync(file, "utf8"))

function readLines(file) {
  return fs.readFileSync(file, "utf8").split(/\r?\n/)
}

/** 资产名归一化：兼容 registryDependencies 里的名字、相对名与注册表 URL */
function normalizeAssetName(value) {
  if (typeof value !== "string") return ""
  const clean = value.split(/[?#]/)[0]
  const last = clean.split("/").pop() ?? clean
  return last.replace(/\.json$/, "")
}

function registryPath(item) {
  const first = item.files?.[0]?.path
  if (first) return first
  if (item.type === "registry:theme") return `registry/themes/${item.name}.json`
  return ""
}

/** 扫描一段源码里的展位/卡片对象：id 与 registryName 必须出现在同一个对象字面量内 */
function scanObjects(lines, { file, maxIndent = 6, from = 0, to = lines.length } = {}) {
  const found = []
  const idRe = new RegExp(`^ {0,${maxIndent}}id:\\s*"([^"]+)"`)
  const regRe = /^\s*registryName:\s*"([^"]+)"/
  const navRe = /^\s*navTitle:\s*"/
  const catRe = /^\s*category:\s*"/
  const spreadRe = new RegExp(`^ {0,${maxIndent}}\\.\\.\\.([A-Za-z0-9_]+)`)
  const sourcePathRe = /^\s*sourcePath:\s*"([^"]*)"/

  for (let i = from; i < to; i += 1) {
    const line = lines[i]
    const spread = spreadRe.exec(line)
    if (spread) {
      found.push({ spread: spread[1], line: i + 1, file })
      continue
    }
    const idMatch = idRe.exec(line)
    if (!idMatch) continue
    let registryName = ""
    let sourcePath = ""
    let hasNav = false
    let hasCategory = false
    for (let j = i + 1; j < Math.min(i + 60, to); j += 1) {
      const next = lines[j]
      if (idRe.test(next)) break
      if (!registryName) {
        const reg = regRe.exec(next)
        if (reg) registryName = reg[1]
      }
      if (!sourcePath) {
        const sp = sourcePathRe.exec(next)
        if (sp) sourcePath = sp[1]
      }
      if (navRe.test(next)) hasNav = true
      if (catRe.test(next)) hasCategory = true
      if (registryName && hasNav && hasCategory) break
    }
    found.push({
      id: idMatch[1],
      registryName,
      sourcePath,
      line: i + 1,
      file,
      hasNav,
      hasCategory,
    })
  }
  return found
}

/** 在 app/ 下建立「export const NAME = [...]」索引（只走一次文件树，供 ...SPREAD 解析） */
function buildArrayIndex() {
  const index = new Map()
  const files = []
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) {
        if (entry.name === "node_modules" || entry.name.startsWith(".")) continue
        walk(full)
      } else if (/\.(ts|tsx)$/.test(entry.name)) {
        files.push(full)
      }
    }
  }
  walk(path.join(ROOT, "app"))

  const declaration = /^export const ([A-Za-z0-9_]+)(?::[^=]+)?\s*=\s*\[/
  for (const file of files) {
    const lines = readLines(file)
    for (let i = 0; i < lines.length; i += 1) {
      const match = declaration.exec(lines[i])
      if (!match) continue
      let depth = 0
      let started = false
      for (let j = i; j < lines.length; j += 1) {
        for (const ch of lines[j]) {
          if (ch === "[") {
            depth += 1
            started = true
          } else if (ch === "]") {
            depth -= 1
          }
        }
        if (started && depth === 0) {
          if (!index.has(match[1])) {
            index.set(match[1], { file, from: i + 1, to: j })
          }
          break
        }
      }
    }
  }
  return index
}

let arrayIndex = null

function findExportedArray(name) {
  arrayIndex ??= buildArrayIndex()
  return arrayIndex.get(name) ?? null
}

export function buildSnapshot() {
  const registry = readJson(path.join(ROOT, "registry.json"))
  const slicesFile = readJson(SLICES_FILE)
  const slices = [...slicesFile.slices].sort((a, b) => a.order - b.order)

  const fileToSlice = new Map()
  for (const slice of slices) {
    for (const file of slice.files) {
      if (fileToSlice.has(file)) {
        throw new Error(`demo 文件 ${file} 同时属于 ${fileToSlice.get(file).id} 与 ${slice.id}`)
      }
      fileToSlice.set(file, slice)
    }
  }

  const demoFiles = fs
    .readdirSync(DEMO_DIR)
    .filter((name) => name.endsWith(".demo.tsx") || name.endsWith(".demo.ts"))
    .sort()
  const helperFiles = new Set(slicesFile.helperFiles ?? [])

  const unassigned = demoFiles.filter(
    (name) => !fileToSlice.has(name) && !helperFiles.has(name)
  )
  if (unassigned.length > 0) {
    throw new Error(`以下 demo 模块没有归属 slice：${unassigned.join(", ")}`)
  }

  const raw = []
  for (const file of demoFiles) {
    const slice = fileToSlice.get(file)
    if (!slice) {
      const strays = scanObjects(readLines(path.join(DEMO_DIR, file)), {
        file,
      }).filter((item) => item.registryName)
      if (strays.length > 0) {
        throw new Error(
          `helper 模块 ${file} 里出现了展位：${strays.map((item) => item.id).join(", ")}；请给它分配 slice`
        )
      }
      continue
    }
    const lines = readLines(path.join(DEMO_DIR, file))
    const items = scanObjects(lines, { file })
    for (const item of items) {
      if (item.spread) {
        const block = findExportedArray(item.spread)
        // 普通对象展开（...prev、...props）不是展位数组，直接略过；
        // 展位数组统一用 export const XXX = [...] 定义，能被解析。
        if (!block) continue
        const spreadLines = readLines(block.file)
        const inner = scanObjects(spreadLines, {
          file: path.relative(DEMO_DIR, block.file).split(path.sep).join("/"),
          from: block.from,
          to: block.to,
        })
        for (const child of inner) {
          if (child.spread) continue
          raw.push({ ...child, slice, spreadFrom: item.spread })
        }
        continue
      }
      raw.push({ ...item, slice })
    }
  }

  const placements = []
  const seen = new Map()
  const brokenSourcePaths = []
  for (const item of raw) {
    if (!item.registryName) continue
    if (item.sourcePath) {
      const rel = item.sourcePath.replace(/^registry-web\//, "")
      const abs = path.resolve(ROOT, rel)
      if (!fs.existsSync(abs) || !fs.statSync(abs).isFile()) {
        brokenSourcePaths.push(`${item.file}:${item.line} → ${item.sourcePath}`)
      }
    }
    const kind =
      item.slice.kind === "mixed"
        ? item.hasNav
          ? "booth"
          : "card"
        : item.slice.kind === "cards"
          ? "card"
          : "booth"
    const record = {
      id: item.id,
      asset: item.registryName,
      surface: item.slice.surface,
      slice: item.slice.id,
      kind,
      file: item.file,
      line: item.line,
    }
    if (seen.has(record.id)) {
      const first = seen.get(record.id)
      throw new Error(
        `展位 id 重复：${record.id}（${first.file}:${first.line} 与 ${record.file}:${record.line}）`
      )
    }
    seen.set(record.id, record)
    placements.push(record)
  }

  if (brokenSourcePaths.length > 0) {
    throw new Error(
      `demo 中的 sourcePath 不是有效文件（目录或文案都不行）：\n  ${brokenSourcePaths.join("\n  ")}`
    )
  }

  const surfaceOrder = (placement) =>
    (SURFACE_ORDER[placement.surface] ?? 9) * 1000 +
    (slices.find((slice) => slice.id === placement.slice)?.order ?? 999)
  placements.sort(
    (a, b) =>
      surfaceOrder(a) - surfaceOrder(b) ||
      (a.file < b.file ? -1 : a.file > b.file ? 1 : 0) ||
      a.line - b.line
  )

  const assetNames = new Set(registry.items.map((item) => item.name))
  for (const placement of placements) {
    if (!assetNames.has(placement.asset)) {
      throw new Error(
        `展位 ${placement.id} 引用了不存在的注册名 ${placement.asset}（${placement.file}:${placement.line}）`
      )
    }
  }

  const placementsByAsset = new Map()
  for (const placement of placements) {
    const bucket = placementsByAsset.get(placement.asset) ?? []
    bucket.push(placement.id)
    placementsByAsset.set(placement.asset, bucket)
  }

  const dependents = new Map()
  for (const item of registry.items) {
    for (const dep of item.registryDependencies ?? []) {
      const name = normalizeAssetName(dep)
      if (!name || name === item.name) continue
      const bucket = dependents.get(name) ?? new Set()
      bucket.add(item.name)
      dependents.set(name, bucket)
    }
  }

  const assets = registry.items
    .map((item) => {
      const placementIds = placementsByAsset.get(item.name) ?? []
      const file = registryPath(item)
      const abs = file ? path.join(ROOT, file) : ""
      const pathExists =
        Boolean(abs) &&
        fs.existsSync(abs) &&
        fs.statSync(abs).isFile()
      let coverage = "previewed"
      if (placementIds.length === 0) {
        if (item.type === "registry:theme") coverage = "theme"
        else if ((dependents.get(item.name)?.size ?? 0) > 0) coverage = "internal"
        else coverage = "leaf"
      }
      return {
        name: item.name,
        type: item.type,
        title: item.title ?? item.name,
        description: (item.description ?? "").slice(0, 200),
        path: file,
        pathExists,
        coverage,
        placements: placementIds,
        // registry.json 的 registryDependencies 是唯一的真实依赖关系：
        // 目录归属会串味（同一目录常常放多个无关块），不能用它推断附件
        dependencies: (item.registryDependencies ?? [])
          .map((dep) => normalizeAssetName(dep))
          .filter((name) => Boolean(name) && name !== item.name),
      }
    })
    .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))

  const brokenPaths = assets.filter((asset) => !asset.pathExists)
  if (brokenPaths.length > 0) {
    throw new Error(
      `registry.json 的 files[].path 不存在：${brokenPaths
        .map((asset) => `${asset.name} → ${asset.path || "(空)"}`)
        .join("; ")}`
    )
  }

  const leaves = assets.filter((asset) => asset.coverage === "leaf").map((asset) => asset.name)
  const unknownLeaves = leaves.filter((name) => !(name in KNOWN_UNPREVIEWED))
  if (unknownLeaves.length > 0) {
    throw new Error(
      `发现未登记的「无预览叶子资产」：${unknownLeaves.join(", ")}。请补展位，或在脚本 KNOWN_UNPREVIEWED 中写明原因`
    )
  }

  const byType = {}
  const coverageByType = {}
  for (const asset of assets) {
    byType[asset.type] = (byType[asset.type] ?? 0) + 1
    coverageByType[asset.type] ??= {
      previewed: 0,
      internal: 0,
      leaf: 0,
      theme: 0,
    }
    coverageByType[asset.type][asset.coverage] += 1
  }
  const sortedByType = Object.fromEntries(
    Object.entries(byType).sort(([a], [b]) => (a < b ? -1 : 1))
  )
  const sortedCoverageByType = Object.fromEntries(
    Object.entries(coverageByType).sort(([a], [b]) => (a < b ? -1 : 1))
  )

  const bySurface = {}
  for (const placement of placements) {
    bySurface[placement.surface] = (bySurface[placement.surface] ?? 0) + 1
  }

  const coverage = {
    previewed: assets.filter((asset) => asset.coverage === "previewed").length,
    internal: assets.filter((asset) => asset.coverage === "internal").length,
    leaf: assets.filter((asset) => asset.coverage === "leaf").length,
    theme: assets.filter((asset) => asset.coverage === "theme").length,
  }

  const duplicates = [...placementsByAsset.entries()]
    .filter(([, ids]) => ids.length > 1)
    .map(([asset, ids]) => ({ asset, placements: ids }))
    .sort((a, b) => (a.asset < b.asset ? -1 : 1))

  return {
    version: 1,
    generatedBy: "scripts/gallery-index.mjs --write",
    stats: {
      registry: { total: assets.length, byType: sortedByType },
      placements: {
        total: placements.length,
        uniqueAssets: placementsByAsset.size,
        bySurface: Object.fromEntries(
          Object.entries(bySurface).sort(([a], [b]) => (a < b ? -1 : 1))
        ),
      },
      coverage,
    },
    coverageByType: sortedCoverageByType,
    slices: slices.map((slice) => ({
      id: slice.id,
      surface: slice.surface,
      label: slice.label,
      hint: slice.hint,
      order: slice.order,
      kind: slice.kind,
      files: slice.files,
      placements: placements
        .filter((placement) => placement.slice === slice.id)
        .map((placement) => placement.id),
    })),
    assets,
    placements,
    duplicates,
    knownUnpreviewed: KNOWN_UNPREVIEWED,
  }
}

export function formatSnapshot(snapshot) {
  return `${JSON.stringify(snapshot, null, 2)}\n`
}

const isMain =
  process.argv[1] &&
  path.resolve(process.argv[1]).toLowerCase() ===
    fileURLToPath(import.meta.url).toLowerCase()

if (isMain) {
  const mode = process.argv[2]
  if (mode !== "--write" && mode !== "--check") {
    console.error("用法：node scripts/gallery-index.mjs --write | --check")
    process.exit(2)
  }
  let snapshot
  try {
    snapshot = buildSnapshot()
  } catch (error) {
    console.error(`✗ ${error.message}`)
    process.exit(1)
  }
  const next = formatSnapshot(snapshot)
  const current = fs.existsSync(SNAPSHOT_FILE)
    ? fs.readFileSync(SNAPSHOT_FILE, "utf8")
    : ""

  if (mode === "--write") {
    if (current !== next) fs.writeFileSync(SNAPSHOT_FILE, next, "utf8")
    const { stats } = snapshot
    console.log(
      `✓ 快照已写入：${stats.registry.total} 项资产 · ${stats.placements.total} 处展位 · ${stats.placements.uniqueAssets} 个已预览注册名 · 重复 ${snapshot.duplicates.length} 组`
    )
    process.exit(0)
  }

  if (current !== next) {
    console.error("✗ 画廊快照与源码不一致，请运行：pnpm --dir registry-web gallery:write")
    process.exit(1)
  }
  console.log("✓ 画廊快照与源码一致")
  process.exit(0)
}
