import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

import {
  KNOWN_UNPREVIEWED,
  ROOT,
  SNAPSHOT_FILE,
  buildSnapshot,
  formatSnapshot,
} from "./gallery-index.mjs"

const snapshot = buildSnapshot()

test("registry 资产清单与类型分布", () => {
  const { items } = JSON.parse(fs.readFileSync(path.join(ROOT, "registry.json"), "utf8"))
  const expectedByType = Object.fromEntries(
    Object.entries(Object.groupBy(items, (item) => item.type)).map(
      ([type, assets]) => [type, assets.length]
    )
  )
  assert.equal(snapshot.stats.registry.total, items.length)
  assert.deepEqual(snapshot.stats.registry.byType, expectedByType)
  assert.deepEqual(
    snapshot.assets.map((asset) => [asset.name, asset.type]).sort(),
    items.map((item) => [item.name, item.type]).sort()
  )
  assert.equal(
    Object.values(snapshot.stats.registry.byType).reduce((sum, n) => sum + n, 0),
    snapshot.stats.registry.total
  )
})

test("每个资产的 files[].path 都真实存在", () => {
  const broken = snapshot.assets.filter((asset) => !asset.pathExists)
  assert.deepEqual(broken, [])
  for (const asset of snapshot.assets) {
    assert.ok(asset.path.length > 0, `${asset.name} 缺少 path`)
    assert.ok(
      asset.path.startsWith("registry/"),
      `${asset.name} 的 path 应以 registry/ 开头：${asset.path}`
    )
    if (asset.type === "registry:theme") {
      assert.equal(asset.path, `registry/themes/${asset.name}.json`)
    } else if (asset.type === "registry:file") {
      assert.match(asset.path, /\.(mjs|json|png)$/)
    } else {
      assert.match(asset.path, /\.(tsx|ts)$/)
    }
  }
})

test("展位总数、去重与跨板块双展位", () => {
  assert.equal(snapshot.stats.placements.total, 190)
  assert.equal(snapshot.stats.placements.uniqueAssets, 188)
  assert.deepEqual(snapshot.stats.placements.bySurface, { batch: 73, page: 117 })

  assert.equal(snapshot.duplicates.length, 2)
  assert.deepEqual(snapshot.duplicates[0], {
    asset: "approval-panel",
    placements: ["block-composer-takeovers", "single-approval-panel"],
  })
  assert.deepEqual(snapshot.duplicates[1], {
    asset: "block-visual-asset-board",
    placements: ["block-visual-asset-board", "batch-visual-asset-board"],
  })

  const ids = snapshot.placements.map((placement) => placement.id)
  assert.equal(new Set(ids).size, ids.length, "展位 id 不允许重复")
})

test("展位与资产双向一致：不引用不存在的注册名，预览数等于唯一展位资产数", () => {
  const names = new Set(snapshot.assets.map((asset) => asset.name))
  for (const placement of snapshot.placements) {
    assert.ok(names.has(placement.asset), `未知注册名 ${placement.asset}`)
    assert.ok(["page", "batch"].includes(placement.surface))
    assert.ok(["booth", "card"].includes(placement.kind))
  }
  const previewed = snapshot.assets.filter((asset) => asset.placements.length > 0)
  assert.equal(previewed.length, snapshot.stats.placements.uniqueAssets)
})

test("覆盖分类：可预览 / 内部依赖 / 叶子 / 主题，且叶子名单已登记", () => {
  const { coverage } = snapshot.stats
  const unpreviewedThemes = snapshot.assets.filter(
    (asset) => asset.type === "registry:theme" && asset.placements.length === 0
  )
  assert.equal(coverage.previewed, snapshot.stats.placements.uniqueAssets)
  assert.equal(coverage.leaf, Object.keys(KNOWN_UNPREVIEWED).length)
  assert.equal(coverage.theme, unpreviewedThemes.length)
  assert.equal(
    coverage.internal,
    snapshot.stats.registry.total - coverage.previewed - coverage.leaf - coverage.theme
  )
  assert.equal(
    coverage.previewed + coverage.internal + coverage.leaf + coverage.theme,
    snapshot.stats.registry.total
  )

  const leaves = snapshot.assets
    .filter((asset) => asset.coverage === "leaf")
    .map((asset) => asset.name)
  assert.deepEqual(leaves, Object.keys(KNOWN_UNPREVIEWED).sort())

  for (const name of leaves) {
    assert.ok(
      KNOWN_UNPREVIEWED[name].length >= 6,
      `${name} 的未预览原因太短，无法指导后续补展位`
    )
  }

  for (const asset of snapshot.assets) {
    if (asset.coverage === "previewed") {
      assert.ok(asset.placements.length > 0)
    } else {
      assert.equal(asset.placements.length, 0)
      if (asset.type === "registry:theme") assert.equal(asset.coverage, "theme")
    }
  }
})

test("slice 结构：4 个总览切片 + 15 个批量切片，demo 模块全部有归属", () => {
  assert.equal(snapshot.slices.length, 19)
  assert.equal(snapshot.slices.filter((slice) => slice.surface === "page").length, 4)
  assert.equal(snapshot.slices.filter((slice) => slice.surface === "batch").length, 15)

  const sliceIds = new Set(snapshot.slices.map((slice) => slice.id))
  for (const placement of snapshot.placements) {
    assert.ok(sliceIds.has(placement.slice), `未知 slice ${placement.slice}`)
  }
  for (const slice of snapshot.slices) {
    assert.ok(slice.placements.length > 0, `slice ${slice.id} 没有任何展位`)
  }

  const demoFiles = fs
    .readdirSync(path.join(ROOT, "app", "_demos"))
    .filter((name) => name.endsWith(".demo.tsx") || name.endsWith(".demo.ts"))
  const helpers = new Set([
    "investigation-panel.demo.tsx",
    "kpi-row.demo.tsx",
    "studio-ports.demo.tsx",
  ])
  const owned = new Set(snapshot.slices.flatMap((slice) => slice.files))
  assert.deepEqual(
    demoFiles.filter((name) => !owned.has(name) && !helpers.has(name)),
    [],
    "存在没有归属 slice 的 demo 模块"
  )
  for (const helper of helpers) {
    assert.ok(demoFiles.includes(helper), `helper 名单里的 ${helper} 已不存在`)
    assert.ok(!owned.has(helper), `${helper} 不应同时归属 slice`)
  }

  const sessionSlice = snapshot.slices.find((slice) => slice.id === "session-mgmt")
  assert.ok(sessionSlice)
  assert.equal(sessionSlice.files.length, 2, "会话历史管理应由两个作者模块合并")
  assert.equal(sessionSlice.placements.length, 4)
  assert.equal(sessionSlice.kind, "booths")
})

test("快照可重复生成：确定性排序，无时间戳", () => {
  const again = buildSnapshot()
  assert.equal(formatSnapshot(again), formatSnapshot(snapshot))
})

test("落盘的 gallery-snapshot.json 与源码一致（漂移检测）", () => {
  const current = fs.readFileSync(SNAPSHOT_FILE, "utf8")
  assert.equal(
    current,
    formatSnapshot(snapshot),
    "快照漂移：请运行 pnpm --dir registry-web gallery:write"
  )
})

test("四个板块覆盖全部展位：单一组件 / 组合组件 / 设计底座 / 图像资源", () => {
  const cards = snapshot.placements.filter((p) => p.kind === "card")
  const booths = snapshot.placements.filter((p) => p.kind === "booth")

  // 每一个展位都必须能落到四个板块之一，不允许有“无家可归”的组件
  assert.equal(
    cards.length + booths.length,
    snapshot.stats.placements.total,
    "展位总数与卡片/展位拆分不一致"
  )

  const pageCards = cards.filter((p) => p.surface === "page")
  const batchCards = cards.filter((p) => p.surface === "batch")
  assert.equal(pageCards.length, 95, "总览页的单一组件卡片应有 95 张")
  assert.equal(batchCards.length, 16, "批量画廊的单件卡应有 16 张，并入单一组件")

  const pageBooths = booths.filter((p) => p.surface === "page")
  const batchBooths = booths.filter((p) => p.surface === "batch")
  assert.equal(pageBooths.length, 22, "总览页 20 个复合块 + 1 个令牌底座 + 1 个图像资源板")
  assert.ok(pageBooths.some((entry) => entry.asset === "block-topic-create-wizard"))
  const workbenchBooth = pageBooths.filter((p) => p.asset === "block-research-workbench")
  assert.deepEqual(workbenchBooth.map((p) => p.slice), ["compounds"])
  const workbenchDeps = snapshot.assets.find((a) => a.name === "block-research-workbench")?.dependencies ?? []
  assert.ok(workbenchDeps.includes("block-research-settings"))
  assert.ok(workbenchDeps.includes("block-research-detail"))
  assert.ok(workbenchDeps.includes("block-research-first-run-flow"))
  const firstRunDeps = snapshot.assets.find((a) => a.name === "block-research-first-run-flow")?.dependencies ?? []
  assert.ok(firstRunDeps.includes("stage-stepper"))
  assert.ok(firstRunDeps.includes("fx-side-rays"))
  assert.equal(batchBooths.length, 57, "批量画廊的复合块展位 56 个 + 图像资源验收板 1 个")

  const tokensBooth = pageBooths.filter((p) => p.slice === "tokens")
  assert.equal(tokensBooth.length, 1, "令牌底座展位应归入设计底座")
  const assetsBooth = pageBooths.filter((p) => p.slice === "assets")
  assert.equal(assetsBooth.length, 1, "图像资源展位应归入独立板块")

  // 内部源码不单独成列表：它们必须是某个资产的 registryDependencies，
  // 才能通过「组合组件」的依赖行被找到
  const byName = new Map(snapshot.assets.map((asset) => [asset.name, asset]))
  for (const asset of snapshot.assets) {
    assert.ok(Array.isArray(asset.dependencies), `${asset.name} 缺少 dependencies 字段`)
  }

  const referenced = new Set(snapshot.assets.flatMap((asset) => asset.dependencies))
  const internal = snapshot.assets.filter((asset) => asset.coverage === "internal")
  const orphaned = internal.filter((asset) => !referenced.has(asset.name))
  assert.deepEqual(orphaned.map((a) => a.name), [], "内部源码必须至少被一个资产依赖")

  const boothNames = [
    ...new Set(
      snapshot.placements.filter((p) => p.kind === "booth").map((p) => p.asset)
    ),
  ]
  // 已登记的待补展位资产可作为依赖入口，但不计入展位覆盖。
  const reachable = new Set()
  const unpreviewedRoots = snapshot.assets
    .filter((asset) => asset.coverage === "leaf" && Object.hasOwn(KNOWN_UNPREVIEWED, asset.name))
    .map((asset) => asset.name)
  const queue = [...boothNames, ...unpreviewedRoots]
  while (queue.length > 0) {
    const name = queue.pop()
    if (!name || reachable.has(name)) continue
    reachable.add(name)
    for (const dep of byName.get(name)?.dependencies ?? []) {
      if (byName.has(dep)) queue.push(dep)
    }
  }

  const unreachableInternal = internal.filter((asset) => !reachable.has(asset.name))
  assert.ok(
    unreachableInternal.length <= 10,
    `有 ${unreachableInternal.length} 项内部源码无法从展位或已登记的待补展位资产沿依赖走到：${unreachableInternal
      .map((a) => a.name)
      .join(", ")}`
  )
})
