#!/usr/bin/env node
/**
 * 重建 `registry/lib/agent-brand-marks.ts`。
 *
 * 用法：
 *   node scripts/build-agent-brand-marks.mjs [--icons <lobehub 图标目录>] [--check]
 *
 * 图标来源是随应用分发的 LobeHub icons（MIT，Copyright (c) 2023 LobeHub），
 * 与 magpie 的 `internal/gui/assets/icons` 是同一套。本脚本只做「净化 + 原样保留颜色」，
 * 绝不把品牌色改写成主题变量——那正是标记会随皮肤/亮暗变色的根因。
 *
 * 净化规则（与 docs/brand-icons-notice.md 一致）：
 *   1. 去掉 `<?xml>`、`<!DOCTYPE>`、注释、`<title>`、`<script>`、`<style>`、`<metadata>`；
 *   2. 去掉所有 `on*=` 事件属性，以及非锚点的 `href` / `xlink:href`；
 *   3. 根节点去掉 `style` / `class` / `xmlns:xlink`，宽高归一为 `100%`，保留 `viewBox`
 *      （源文件没有 viewBox 时用它的原始宽高补一个）；
 *   4. 渐变、裁剪、蒙版用到的 `id` 统一加 `abm-<slug>-` 前缀（slug 只含字母数字，
 *      这样 `AgentMark` 能用 `/abm-[a-zA-Z0-9]+-/g` 把整段前缀换成实例 id）；
 *   5. 颜色一律保持官方原色。只有「整张图只有一种近黑或近白墨色」的标记
 *      （magpie 的 toneCheck 判为单色图）才改写成 `currentColor`，否则它在深色底上会消失。
 *
 * 位图（zcode / teleagent）不在图标目录里：脚本从现有数据文件里原样搬回它们的
 * data URI，不重新编码，避免悄悄换掉商标图形。
 */

import { existsSync, readFileSync, writeFileSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const here = path.dirname(fileURLToPath(import.meta.url))
const OUT = path.resolve(here, "../registry/lib/agent-brand-marks.ts")

/** 品牌 id → 图标文件名。同一份图形被多个 id 共用时只存一份字符串。 */
const MARK_SOURCES = {
  claude: "claudecode-color.svg",
  codex: "codex-color.svg",
  deepseek: "deepseek-color.svg",
  antigravity: "antigravity-color.svg",
  cursor: "cursor.svg",
  "grok-cli": "grok.svg",
  "grok-bot": "grok.svg",
  copilot: "copilot-color.svg",
  openclaw: "openclaw.svg",
  hermes: "hermes.svg",
  codebuddy: "codebuddy-color.svg",
  "codebuddy-cn": "codebuddy-color.svg",
  workbuddy: "workbuddy-color.svg",
  qwen: "qwen-color.svg",
  opencode: "opencode.svg",
  kimi: "kimi.svg",
  pi: "pi.svg",
  qoder: "qoder.svg",
  "qoder-cn": "qoder.svg",
  "qoder-work": "qoder.svg",
  trae: "trae.svg",
  "trae-cn": "trae.svg",
  devin: "devin.svg",
  glm: "zhipu-color.svg",
  minimax: "minimax-color.svg",
  "minimax-code": "minimax-color.svg",
  ark: "volcengine-color.svg",
  kilo: "kilocode.svg",
  "mimo-code": "xiaomimimo.svg",
  "oh-my-pi": "pi.svg",
  droid: "factory.svg",
  cline: "cline.svg",
  "roo-code": "roocode.svg",
  goose: "goose.svg",
}

/** 位图标记：保留现有 data URI，不从图标目录重新读取。 */
const BITMAP_IDS = ["zcode", "teleagent"]

/**
 * 铺满型徽标（图形一直画到盒子边缘）。它们和线性标并排时显得偏大，
 * 渲染时按 82% 绘制——与 magpie 的 `.ic:is(...) > *` 列表同一套取值。
 */
const TILE_SOURCES = new Set([
  "codex-color.svg",
  "codebuddy-color.svg",
  "workbuddy-color.svg",
  "qoder.svg",
])
const TILE_BITMAPS = new Set(BITMAP_IDS)

const HEADER = `/**
 * 智能体客户端的官方标记（registry:lib，纯数据）。
 *
 * 来源：
 * - SVG 标记来自随应用分发的图标集（LobeHub icons，MIT License，
 *   Copyright (c) 2023 LobeHub），与 magpie 的 internal/gui/assets/icons 同源；
 *   路径、视框与颜色原样保留。
 * - zcode 与 teleagent 只有位图，按 64×64 透明 PNG 内嵌为 data URI。
 *
 * 颜色策略（改过一轮，别再改回去）：
 * - 官方发布了彩色版的标记，颜色是写死的十六进制，**不随主题、皮肤或亮暗模式变化**。
 *   曾经的版本把实色改成 currentColor、把渐变改成 var(--chart-*)，
 *   结果同一个 logo 在九套皮肤里是九种颜色，品牌识别全废——已废弃。
 * - 官方只有单色墨的标记（cursor、grok、opencode、kimi…）用 currentColor 跟随文字颜色，
 *   这是单色标的通行做法，也是它在深色底上仍然可见的原因。
 * - 整张图只有一种近黑/近白墨色的标记（openclaw）在生成时改写成 currentColor，
 *   与 magpie 的 toneCheck 同一判定，避免深色底上整块消失。
 *
 * 净化：去掉 <script>/<style>/on*=/外部 href，根节点宽高归一为 100%，
 * 渐变与裁剪 id 加 abm-<slug>- 前缀，避免同一页面里多个标记的 id 互相覆盖。
 *
 * 这些标记是各自所有者的商标，仅用于识别对应客户端；本库不主张任何权利，
 * 完整归属说明见 docs/brand-icons-notice.md。调用方仍可用 AgentMark 的 logoSrc 覆盖，
 * 未收录的 id 会退回自绘几何单字标记。
 *
 * 本文件由 scripts/build-agent-brand-marks.mjs 生成，请勿手改。
 */

`

function parseArgs(argv) {
  const args = { icons: process.env.BRAND_ICONS_DIR ?? "", check: false }
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === "--icons") args.icons = argv[i + 1] ?? ""
    if (argv[i].startsWith("--icons=")) args.icons = argv[i].slice("--icons=".length)
    if (argv[i] === "--check") args.check = true
  }
  return args
}

const DEFAULT_ICONS =
  "E:/Documents/08-AI研究/2-产品线/智能体开发/Werden-Science/.references/magpie/internal/gui/assets/icons"

const escapeRe = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

function hexToRgb(hex) {
  let value = hex.slice(1)
  if (value.length === 3) value = value.split("").map((c) => c + c).join("")
  if (value.length === 8) value = value.slice(0, 6)
  return [
    Number.parseInt(value.slice(0, 2), 16),
    Number.parseInt(value.slice(2, 4), 16),
    Number.parseInt(value.slice(4, 6), 16),
  ]
}

/** 只留品牌图形：脚本、样式、事件、外部引用一律去掉。 */
function sanitize(source) {
  let svg = source
  svg = svg.replace(/<\?xml[\s\S]*?\?>/g, "")
  svg = svg.replace(/<!DOCTYPE[\s\S]*?>/gi, "")
  svg = svg.replace(/<!--[\s\S]*?-->/g, "")
  svg = svg.replace(/<title[\s\S]*?<\/title>/gi, "")
  svg = svg.replace(/<script[\s\S]*?<\/script>/gi, "")
  svg = svg.replace(/<style[\s\S]*?<\/style>/gi, "")
  svg = svg.replace(/<metadata[\s\S]*?<\/metadata>/gi, "")
  svg = svg.replace(/\son[a-z]+\s*=\s*"[^"]*"/gi, "")
  svg = svg.replace(/\son[a-z]+\s*=\s*'[^']*'/gi, "")
  svg = svg.replace(/\s(?:xlink:href|href)\s*=\s*"([^"]*)"/gi, (match, value) =>
    value.startsWith("#") ? match : ""
  )
  svg = svg.replace(/\s(?:xlink:href|href)\s*=\s*'([^']*)'/gi, (match, value) =>
    value.startsWith("#") ? match : ""
  )

  const rootMatch = svg.match(/<svg\b[^>]*>/i)
  if (!rootMatch) throw new Error("源文件里没有 <svg> 根节点")
  const rootTag = rootMatch[0]
  const attrs = new Map()
  for (const [, name, value] of rootTag.matchAll(/([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*"([^"]*)"/g)) {
    attrs.set(name, value)
  }
  const width = attrs.get("width")
  const height = attrs.get("height")
  attrs.delete("style")
  attrs.delete("class")
  attrs.delete("width")
  attrs.delete("height")
  if (!svg.slice(rootTag.length).includes("xlink:")) attrs.delete("xmlns:xlink")
  if (!attrs.has("viewBox")) {
    const w = Number.parseFloat(width ?? "")
    const h = Number.parseFloat(height ?? "")
    if (!Number.isFinite(w) || !Number.isFinite(h)) {
      throw new Error("源文件既没有 viewBox 也没有数值宽高，无法归一化")
    }
    attrs.set("viewBox", `0 0 ${w} ${h}`)
  }
  attrs.set("width", "100%")
  attrs.set("height", "100%")
  const rebuilt = `<svg ${[...attrs].map(([name, value]) => `${name}="${value}"`).join(" ")}>`
  svg = svg.replace(rootTag, rebuilt)
  return svg.replace(/\s+/g, " ").trim()
}

/** id 加品牌前缀，url(#id) / href="#id" 同步改写。 */
function namespaceIds(svg, slug) {
  const ids = [...svg.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1])
  let out = svg
  for (const id of ids) {
    const prefixed = `abm-${slug}-${id}`
    out = out.replace(new RegExp(`id="${escapeRe(id)}"`, "g"), `id="${prefixed}"`)
    out = out.replace(new RegExp(`url\\(#${escapeRe(id)}\\)`, "g"), `url(#${prefixed})`)
    out = out.replace(new RegExp(`href="#${escapeRe(id)}"`, "g"), `href="#${prefixed}"`)
  }
  return out
}

/**
 * 判定墨色：整张图只有一种近黑（≤72）或近白（≥224）墨色且没有渐变时，
 * 改写成 currentColor；其余一律保留官方原色。
 */
function resolveInk(svg) {
  if (svg.includes("currentColor")) return { svg, ink: "mono" }
  const colors = [...svg.matchAll(/(?:fill|stroke|stop-color)="(#[0-9a-fA-F]{3,8})"/g)].map(
    (match) => match[1]
  )
  if (colors.length === 0 || svg.includes("url(#")) return { svg, ink: "color" }
  const rgb = colors.map(hexToRgb)
  const allDark = rgb.every((c) => Math.max(...c) <= 72)
  const allLight = rgb.every((c) => Math.min(...c) >= 224)
  if (!allDark && !allLight) return { svg, ink: "color" }
  return {
    svg: svg.replace(/(fill|stroke|stop-color)="#[0-9a-fA-F]{3,8}"/g, '$1="currentColor"'),
    ink: "mono",
  }
}

const slugOf = (file) => file.replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9]/g, "").toLowerCase()
const constOf = (file) => {
  const base = file.replace(/\.[^.]+$/, "")
  const camel = base.replace(/[-_](\w)/g, (_, c) => c.toUpperCase())
  return `${camel}Mark`
}

function readBitmaps() {
  const source = readFileSync(OUT, "utf8")
  const found = new Map()
  for (const id of BITMAP_IDS) {
    const match = source.match(
      new RegExp(`const\\s+${escapeRe(constOf(id))}\\s*=\\s*"(data:image/png;base64,[^"]+)"`)
    )
    if (!match) throw new Error(`现有数据文件里找不到 ${id} 的位图 data URI，无法保留`)
    found.set(id, match[1])
  }
  return found
}

function build(iconsDir) {
  const bitmaps = readBitmaps()
  const files = [...new Set(Object.values(MARK_SOURCES))]
  const marks = new Map()

  for (const file of files) {
    const full = path.join(iconsDir, file)
    if (!existsSync(full)) throw new Error(`缺少图标文件：${full}`)
    const sanitized = sanitize(readFileSync(full, "utf8"))
    const namespaced = namespaceIds(sanitized, slugOf(file))
    const { svg, ink } = resolveInk(namespaced)
    marks.set(file, { svg, ink, tile: TILE_SOURCES.has(file), constName: constOf(file) })
  }

  const lines = []
  lines.push(HEADER.trimEnd())
  lines.push("")
  for (const file of files) {
    const mark = marks.get(file)
    lines.push(`const ${mark.constName} = ${JSON.stringify(mark.svg)}`)
    lines.push("")
  }
  for (const id of BITMAP_IDS) {
    lines.push(`const ${constOf(id)} = ${JSON.stringify(bitmaps.get(id))}`)
    lines.push("")
  }

  const entries = []
  const meta = []
  for (const [id, file] of Object.entries(MARK_SOURCES)) {
    const mark = marks.get(file)
    entries.push(`  ${JSON.stringify(id)}: ${mark.constName},`)
    meta.push(
      `  ${JSON.stringify(id)}: { ink: ${JSON.stringify(mark.ink)}, tile: ${mark.tile} },`
    )
  }
  for (const id of BITMAP_IDS) {
    entries.push(`  ${JSON.stringify(id)}: ${constOf(id)},`)
    meta.push(`  ${JSON.stringify(id)}: { ink: "color", tile: ${TILE_BITMAPS.has(id)} },`)
  }

  lines.push("/** id → 标记源码（SVG 字符串或 data: URI）。 */")
  lines.push("export const AGENT_BRAND_MARKS: Record<string, string> = {")
  lines.push(...entries)
  lines.push("}")
  lines.push("")
  lines.push("/**")
  lines.push(" * 每个标记的墨色与形态：")
  lines.push(" * - `ink: \"color\"` 官方彩色版，颜色恒定，不随主题变化；")
  lines.push(" * - `ink: \"mono\"` 官方只有单色墨，跟随 currentColor；")
  lines.push(" * - `tile: true` 图形铺满到盒子边缘，渲染时按 82% 绘制以与线性标等大。")
  lines.push(" */")
  lines.push("export interface AgentBrandMarkMeta {")
  lines.push('  ink: "color" | "mono"')
  lines.push("  tile: boolean")
  lines.push("}")
  lines.push("")
  lines.push("export const AGENT_BRAND_MARK_META: Record<string, AgentBrandMarkMeta> = {")
  lines.push(...meta)
  lines.push("}")
  lines.push("")

  const stats = {
    ids: Object.keys(MARK_SOURCES).length + BITMAP_IDS.length,
    color: [...marks.values()].filter((mark) => mark.ink === "color").length,
    mono: [...marks.values()].filter((mark) => mark.ink === "mono").length,
    tiles: [...marks.values()].filter((mark) => mark.tile).length + TILE_BITMAPS.size,
  }
  return { text: lines.join("\n"), stats }
}

const args = parseArgs(process.argv.slice(2))
const iconsDir = args.icons || DEFAULT_ICONS
if (!existsSync(iconsDir)) {
  console.error(
    `找不到图标目录：${iconsDir}\n用 --icons <目录> 指向一套 LobeHub icons（与 magpie 的 internal/gui/assets/icons 同源）。`
  )
  process.exit(1)
}

const { text, stats } = build(iconsDir)
if (args.check) {
  const current = readFileSync(OUT, "utf8")
  if (current !== text) {
    console.error("agent-brand-marks.ts 与图标源不同步，请运行 node scripts/build-agent-brand-marks.mjs")
    process.exit(1)
  }
  console.log("agent-brand-marks.ts 与图标源一致")
} else {
  writeFileSync(OUT, text)
  console.log(
    `已写入 ${path.relative(process.cwd(), OUT)}：${stats.ids} 个 id，彩色 ${stats.color} 份、单色 ${stats.mono} 份、铺满型 ${stats.tiles} 份`
  )
}
