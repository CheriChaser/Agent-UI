import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import { createRequire, registerHooks } from "node:module"
import { fileURLToPath, pathToFileURL } from "node:url"
import test from "node:test"
import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import ts from "typescript"

// 品牌标记曾经把官方颜色改写成 currentColor / var(--chart-*)，于是同一个 logo
// 在九套皮肤、亮暗两种模式下是十种颜色。这组测试把「官方原色恒定」钉死：
// 任何标记里再出现主题变量、彩色标里再出现 currentColor，都会在这里失败。

const require = createRequire(import.meta.url)
registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith("@/registry/")) {
      const base = fileURLToPath(new URL("../" + specifier.slice(2), import.meta.url))
      const path = [".tsx", ".ts"].map(ext => base + ext).find(existsSync)
      if (path) return { url: pathToFileURL(path).href, shortCircuit: true }
    }
    return next(specifier, context)
  },
  load(url, context, next) {
    if (url.includes("/registry/") && /\.tsx?$/.test(url)) {
      const source = ts.transpileModule(readFileSync(new URL(url), "utf8"), {
        compilerOptions: {
          module: ts.ModuleKind.CommonJS,
          jsx: ts.JsxEmit.ReactJSX,
          target: ts.ScriptTarget.ES2022,
        },
      }).outputText
      return { source, format: "commonjs", shortCircuit: true }
    }
    return next(url, context)
  },
})

const { AGENT_BRAND_MARKS, AGENT_BRAND_MARK_META } = require("../registry/lib/agent-brand-marks.ts")
const { AGENT_BRANDS } = require("../registry/lib/agent-brands.ts")
const {
  MODEL_PROVIDER_CATEGORY,
  MODEL_PROVIDER_MARKS,
  modelProviderSvg,
} = require("../registry/ui/model-providers.ts")
const { AgentMark } = require("../registry/ui/agent-mark.tsx")

const render = props => renderToStaticMarkup(React.createElement(AgentMark, props))
const svgMarks = Object.entries(AGENT_BRAND_MARKS).filter(([, mark]) => !mark.startsWith("data:"))
const bitmapMarks = Object.entries(AGENT_BRAND_MARKS).filter(([, mark]) => mark.startsWith("data:"))

const ids = svg => [...svg.matchAll(/\sid="([^"]+)"/g)].map(match => match[1])
const urlRefs = svg => [...svg.matchAll(/url\(#([^)]+)\)/g)].map(match => match[1])
const literalColors = svg =>
  [...svg.matchAll(/(?:fill|stroke|stop-color)="(#[0-9a-fA-F]{3,8})"/g)].map(match => match[1])
const hexToRgb = hex => {
  let value = hex.slice(1)
  if (value.length === 3) value = value.split("").map(c => c + c).join("")
  if (value.length === 8) value = value.slice(0, 6)
  return [0, 2, 4].map(i => Number.parseInt(value.slice(i, i + 2), 16))
}

test("每个客户端 id 都有标记，且标记表里没有多余的 key", () => {
  const brandIds = AGENT_BRANDS.map(brand => brand.id)
  for (const id of brandIds) {
    assert.ok(AGENT_BRAND_MARKS[id], `${id} 缺少标记`)
    assert.ok(AGENT_BRAND_MARK_META[id], `${id} 缺少墨色元数据`)
  }
  for (const id of Object.keys(AGENT_BRAND_MARKS)) {
    assert.ok(brandIds.includes(id), `标记表里的 ${id} 不是已知客户端 id`)
  }
})

test("标记里不出现任何主题变量——logo 的颜色不能跟着皮肤走", () => {
  for (const [id, mark] of Object.entries(AGENT_BRAND_MARKS)) {
    assert.ok(!mark.includes("var("), `${id} 的标记里还有主题变量`)
  }
})

test("彩色标自带官方原色，且不含 currentColor", () => {
  const color = svgMarks.filter(([id]) => AGENT_BRAND_MARK_META[id].ink === "color")
  assert.ok(color.length >= 10, "彩色标数量异常")
  for (const [id, mark] of color) {
    assert.ok(!mark.includes("currentColor"), `${id} 是彩色标，却跟着文字颜色走`)
    const colors = literalColors(mark)
    const hasGradient = mark.includes("url(#")
    assert.ok(colors.length > 0 || hasGradient, `${id} 的彩色标里找不到任何颜色`)
  }
})

test("单色标只用 currentColor，不带任何写死的颜色", () => {
  const mono = svgMarks.filter(([id]) => AGENT_BRAND_MARK_META[id].ink === "mono")
  assert.ok(mono.length >= 10, "单色标数量异常")
  for (const [id, mark] of mono) {
    assert.ok(mark.includes("currentColor"), `${id} 是单色标，却没有 currentColor`)
    assert.deepEqual(literalColors(mark), [], `${id} 是单色标，却写死了颜色`)
  }
})

test("没有「整张图只有一种近黑或近白墨色」的彩色标——那种图在深色底上会消失", () => {
  for (const [id, mark] of svgMarks) {
    if (AGENT_BRAND_MARK_META[id].ink !== "color") continue
    if (mark.includes("url(#")) continue
    const rgb = literalColors(mark).map(hexToRgb)
    if (rgb.length === 0) continue
    const allDark = rgb.every(c => Math.max(...c) <= 72)
    const allLight = rgb.every(c => Math.min(...c) >= 224)
    assert.ok(!allDark && !allLight, `${id} 是单色深/浅图，应改写成 currentColor`)
  }
})

test("彩色标在亮底和暗底上都看得见", () => {
  // magpie 的 icon-one-tone 测试在截图上量「与底色拉开差距的墨」；这里在源码上做同样的判断：
  // 彩色标至少要有一个颜色同时远离纯白与近黑底，否则换主题就等于消失。
  const LIGHT = [255, 255, 255]
  const DARK = [11, 11, 12]
  const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
  for (const [id, mark] of svgMarks) {
    if (AGENT_BRAND_MARK_META[id].ink !== "color") continue
    const colors = literalColors(mark).map(hexToRgb)
    assert.ok(
      colors.some(c => distance(c, LIGHT) >= 60 && distance(c, DARK) >= 60),
      `${id} 的所有颜色都贴在亮底或暗底上`
    )
  }
})

test("标记已净化：没有脚本、样式、事件属性与外部引用", () => {
  for (const [id, mark] of svgMarks) {
    assert.ok(!/<script|<style|<foreignObject/i.test(mark), `${id} 含有可执行内容`)
    assert.ok(!/\son[a-z]+\s*=/i.test(mark), `${id} 含有事件属性`)
    const hrefs = [...mark.matchAll(/(?:xlink:href|href)="([^"]*)"/g)].map(match => match[1])
    for (const href of hrefs) {
      assert.ok(href.startsWith("#"), `${id} 引用了外部资源 ${href}`)
    }
    assert.ok(!mark.includes("xlink:"), `${id} 残留 xlink 命名空间`)
  }
})

test("渐变与裁剪 id 都带品牌前缀，引用都能在同一个标记里找到", () => {
  for (const [id, mark] of svgMarks) {
    const own = ids(mark)
    for (const ref of urlRefs(mark)) {
      assert.ok(ref.startsWith("abm-"), `${id} 的 ${ref} 没有品牌前缀`)
      assert.ok(own.includes(ref), `${id} 引用了不存在的 id ${ref}`)
    }
    for (const ownId of own) {
      assert.ok(ownId.startsWith("abm-"), `${id} 的 ${ownId} 没有品牌前缀`)
    }
  }
})

test("矢量标记的根节点归一为 100% 且带 viewBox", () => {
  for (const [id, mark] of svgMarks) {
    const root = mark.match(/^<svg\b[^>]*>/)[0]
    assert.ok(root.includes('width="100%"') && root.includes('height="100%"'), `${id} 根节点未归一`)
    assert.ok(/viewBox="[^"]+"/.test(root), `${id} 根节点缺少 viewBox`)
  }
})

test("位图标记是 data URI，且按铺满型绘制", () => {
  for (const [id, mark] of bitmapMarks) {
    assert.ok(mark.startsWith("data:image/png;base64,"), `${id} 不是 PNG data URI`)
    assert.equal(AGENT_BRAND_MARK_META[id].ink, "color")
    assert.equal(AGENT_BRAND_MARK_META[id].tile, true)
  }
})

test("渲染出来的彩色标带官方原色，不带主题变量", () => {
  const html = render({ brand: "claude", size: "md" })
  assert.ok(html.includes("#D97757"), "Claude Code 的标记不是官方橙")
  assert.ok(!html.includes("var(--"), "渲染结果里出现了主题变量")
  assert.ok(html.includes('data-ink="color"'))
  assert.ok(!html.includes("text-foreground"), "彩色标不该被强制文字色")

  const deepseek = render({ brand: "deepseek" })
  assert.ok(deepseek.includes("#4D6BFE"), "DeepSeek 的标记不是官方蓝")

  const glm = render({ brand: "glm" })
  assert.ok(glm.includes("#3859FF"), "GLM 的标记不是官方蓝")
})

test("单色标跟随 currentColor，铺满型徽标按 82% 绘制", () => {
  const cursor = render({ brand: "cursor" })
  assert.ok(cursor.includes('data-ink="mono"'))
  assert.ok(cursor.includes("currentColor"))
  assert.ok(!cursor.includes("size-[82%]"))

  const codex = render({ brand: "codex" })
  assert.ok(codex.includes('data-tile="true"'))
  assert.ok(codex.includes("size-[82%]"))
  assert.ok(codex.includes("#fff"), "Codex 的白色底板应保留官方原色")

  const zcode = render({ brand: "zcode" })
  assert.ok(zcode.includes('data-tile="true"'))
  assert.ok(zcode.includes("size-[82%]"))
})

test("同一页里多次出现的标记不会撞 id", () => {
  // useId 在同一棵树里给每个实例不同的值；分两次渲染是两条独立的树，不能用来比。
  const html = renderToStaticMarkup(
    React.createElement(
      "div",
      null,
      React.createElement(AgentMark, { brand: "workbuddy" }),
      React.createElement(AgentMark, { brand: "workbuddy" })
    )
  )
  const all = ids(html)
  assert.ok(all.length >= 2, "workbuddy 标记里没有 id")
  assert.equal(new Set(all).size, all.length, `同一页里出现了重复 id：${all.join(", ")}`)
})

test("未收录的 id 仍退回自绘单字标记，不凭空发明品牌图形", () => {
  const html = render({ brand: "legacy-client" })
  assert.ok(html.includes("<text"), "未知 id 没有走自绘回退")
  assert.ok(html.includes("var(--chart-"), "未知 id 的回退应继续使用图表色阶")
})

test("model-providers 的彩色标里不允许出现 currentColor，且全部标记纯净、分类齐全", () => {
  for (const [id, mark] of Object.entries(MODEL_PROVIDER_MARKS)) {
    assert.ok(MODEL_PROVIDER_CATEGORY[id], `${id} 缺少厂商分类标签`)
    assert.ok(mark.viewBox && mark.body, `${id} 缺少 viewBox 或 body`)
    for (const part of [mark.body, mark.color].filter(Boolean)) {
      assert.ok(!/<script|<style|<foreignObject/i.test(part), `${id} 含有可执行内容`)
      assert.ok(!/\son[a-z]+\s*=/i.test(part), `${id} 含有事件属性`)
      assert.ok(!part.includes("var("), `${id} 里出现了主题变量`)
    }
    if (mark.color) {
      assert.ok(!mark.color.includes("currentColor"), `${id} 的彩色标跟着文字颜色走`)
      const own = ids(mark.color)
      for (const ref of urlRefs(mark.color)) {
        assert.ok(ref.startsWith("mp-"), `${id} 的 ${ref} 缺少 mp- 前缀`)
        assert.ok(own.includes(ref), `${id} 引用了不存在的 id ${ref}`)
      }
    }
    const exported = modelProviderSvg(id, "auto")
    assert.ok(exported?.startsWith("<svg ") && exported.endsWith("</svg>"), `${id} 导出 SVG 异常`)
  }
})
