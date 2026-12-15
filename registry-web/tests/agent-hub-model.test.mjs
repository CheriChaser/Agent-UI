import test from "node:test"
import assert from "node:assert/strict"
import {
  agentSeal,
  formatCompactTokens,
  hasPromptSnippet,
  insertPromptSnippet,
  mergePack,
  parsePromptDocument,
  promptPreview,
  removePromptSnippet,
  serializePromptDocument,
  updatePromptBlock,
  withPlugins,
} from "../registry/lib/agent-hub-model.ts"

const catalog = [
  { id: "lookup", label: "检索", category: "文献", description: "检索原文" },
  { id: "audit", label: "审校", category: "文献", description: "核对出处" },
]

test("adding a pack keeps order and unavailable existing members, skipping duplicate or unavailable additions", () => {
  const before = ["legacy", "lookup"]
  const additions = ["audit", "missing", "lookup", "audit"]
  assert.deepEqual(mergePack(before, additions, catalog), [
    "legacy",
    "lookup",
    "audit",
  ])
  assert.deepEqual(before, ["legacy", "lookup"])
})

test("permissions survive retained mounts; new and reattached plugins ask before running", () => {
  const draft = {
    plugins: ["a", "b"],
    permissions: { a: "allow", b: "restrict" },
  }
  const next = withPlugins(draft, ["b", "c"])
  assert.deepEqual(next, {
    plugins: ["b", "c"],
    permissions: { b: "restrict", c: "ask" },
  })
  assert.equal(withPlugins(next, ["b", "a"]).permissions.a, "ask")
  assert.deepEqual(draft.permissions, { a: "allow", b: "restrict" })
})

test("preview includes the draft, only mounted skill index and only active permissions", () => {
  const value = promptPreview(
    {
      prompt: "# 当前草稿",
      skills: ["lookup", "legacy"],
      plugins: ["a", "b"],
      permissions: { a: "restrict", inactive: "allow" },
    },
    catalog,
  )
  assert.match(value, /^# 当前草稿/)
  assert.match(value, /检索 \[文献\]：检索原文/)
  assert.match(value, /- legacy/)
  assert.match(value, /a：只读/)
  assert.match(value, /b：执行前确认/)
  assert.doesNotMatch(value, /审校|inactive/)
})

test("agentSeal maps built-in presets and derives clean single-glyph stamps for custom members", () => {
  const builtins = [
    ["werden-supervisor", "准"],
    ["werden-literature", "文"],
    ["werden-ideation", "构"],
    ["werden-experiment", "实"],
    ["werden-figures", "图"],
    ["werden-manuscript", "写"],
    ["werden-patent", "专"],
    ["werden-presentation", "演"],
    ["werden-math", "数"],
    ["werden-math-explorer", "探"],
    ["werden-math-referee", "审"],
  ]
  for (const [id, seal] of builtins) {
    assert.equal(agentSeal({ id, name: "任意名称" }), seal)
  }
  assert.equal(agentSeal({ id: "custom-1", name: "气动笔记" }), "气")
  assert.equal(agentSeal({ id: "custom-2", name: "Codex 算例助手" }), "算")
  assert.equal(agentSeal({ id: "custom-3", name: "reviewer" }), "R")
  assert.equal(agentSeal({ id: "custom-4", name: "   " }), "智")
})

test("formatCompactTokens formats Chinese Wan units without trailing zeros", () => {
  assert.equal(formatCompactTokens(0), "0 Token")
  assert.equal(formatCompactTokens(950), "950 Token")
  assert.equal(formatCompactTokens(128500), "12.85 万 Token")
  assert.equal(formatCompactTokens(334000), "33.4 万 Token")
})

test("parsePromptDocument and serializePromptDocument round-trip Markdown losslessly including nested lists, fences and margin snippets", () => {
  const snippetLabels = ["出处铁律", "批判审查模式"]
  const sample = [
    "## 我的角色：科研图表分身",
    "我是团队的科学可视化与学术制图专家。",
    "",
    "- **严守实测与示意图边界**：",
    "  1. 实测数据图必须由真实脚本生成；",
    "  2. 概念结构图逐模块核对正文。",
    "- **出版级尺寸与无障碍色板**：单栏 85 mm。",
    "",
    "```python",
    "# comment inside fence",
    "wp.preflight(fig)",
    "```",
    "",
    "## 出处铁律",
    "所有学术结论须列出来源与原文页码。不确定的内容标注为待核实。",
  ].join("\n")

  const doc = parsePromptDocument(sample, snippetLabels)
  assert.equal(doc.blocks.length, 5)
  assert.equal(doc.blocks[0]?.kind, "heading")
  assert.equal(doc.blocks[1]?.kind, "paragraph")
  assert.equal(doc.blocks[2]?.kind, "list")
  assert.equal(doc.blocks[3]?.kind, "code")
  assert.equal(doc.blocks[4]?.kind, "snippet")
  assert.equal(serializePromptDocument(doc), sample)
})

test("insertPromptSnippet, updatePromptBlock and removePromptSnippet mutate clauses cleanly", () => {
  const labels = ["出处铁律", "物理量纲检查"]
  const snip = { label: "出处铁律", text: "所有学术结论须列出来源与原文页码。" }
  let md = "## 工作方式\n1. 先写清检索范围。\n2. 记录排除理由。"
  assert.equal(hasPromptSnippet(md, snip, labels), false)

  md = insertPromptSnippet(md, snip)
  assert.equal(hasPromptSnippet(md, snip, labels), true)

  const doc = parsePromptDocument(md, labels)
  const listBlock = doc.blocks.find((b) => b.kind === "list")
  assert.ok(listBlock && listBlock.kind === "list")
  md = updatePromptBlock(md, labels, listBlock.id, "先写清数据库与年份范围。", listBlock.items[0]?.id)
  assert.match(md, /1\. 先写清数据库与年份范围。/)

  md = removePromptSnippet(md, labels, "出处铁律")
  assert.equal(hasPromptSnippet(md, snip, labels), false)
  assert.equal(md, "## 工作方式\n1. 先写清数据库与年份范围。\n2. 记录排除理由。")
})
