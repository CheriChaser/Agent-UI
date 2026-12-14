import assert from "node:assert/strict"
import test from "node:test"

import {
  classifyCitationSource,
  collectCitations,
  describeReferences,
  formatReference,
  isPaperCitationId,
  splitFormattedReference,
  numberingOf,
  referenceStatusLabel,
  splitCitationMarks,
} from "../registry/lib/citation-marks.ts"
import { placePaperHoverCard, placeSelectionFloat } from "../registry/lib/paper-hover-placement.ts"

test("编号按首次出现，同一篇共用一个号", () => {
  const text = "结论 [[paper:p1|2017]] 与 [[paper:p1|2017]]，另见 [[paper:ghost|2022]]"
  const numbering = numberingOf([text])
  assert.equal(numbering.get("paper:p1"), 1)
  assert.equal(numbering.get("paper:ghost"), 2)
  const citations = splitCitationMarks(text, numbering).filter((part) => part.type === "citation")
  assert.deepEqual(citations.map((part) => part.index), [1, 1, 2])
})

test("占位符不是引用，即使编号表里有同名 key", () => {
  const text = "占位符 [[paper:<id>|2017]]"
  assert.equal(numberingOf([text]).size, 0)
  const parts = splitCitationMarks(text, new Map([["paper:<id>", 1]]))
  assert.equal(parts.every((part) => part.type === "text"), true)
  assert.equal(parts.map((part) => part.type === "text" ? part.text : "").join(""), text)
})

test("DOI 与保留名", () => {
  const text = "见 [@doi:10.1000/xyz]"
  assert.equal(numberingOf([text]).get("doi:10.1000/xyz"), 1)
  assert.equal(isPaperCitationId("constructor"), false)
  assert.equal(isPaperCitationId("p+1"), true)
  assert.equal(collectCitations("[[paper:constructor|2020]]").length, 0)
})

test("题录格式与来源分类", () => {
  const ref = { key: "paper:a", index: 1, kind: "paper", value: "a", year: "2024" }
  assert.equal(
    formatReference(ref, {
      authors: ["Anderson", "Li"],
      title: "Waverider",
      journal: "AIAA Journal",
      year: 2024,
      doi: "10.1/a",
    }),
    "Anderson, Li. Waverider. AIAA Journal, 2024. DOI: 10.1/a",
  )
  assert.equal(classifyCitationSource(null, { notFound: true }).state, "invalid-source")
  assert.equal(classifyCitationSource(null, { network: true }).state, "unresolvable")
  assert.equal(classifyCitationSource({ title: "  " }).reason, "no-detail")
  assert.equal(classifyCitationSource({ doi: "10.1/a" }).state, "ready")
  assert.equal(referenceStatusLabel("pending"), "题录解析中")
  assert.equal(referenceStatusLabel("ready"), "")
  assert.equal(
    formatReference({ key: "paper:bare", index: 2, kind: "paper", value: "bare" }, { doi: "10.1/a" }),
    "DOI: 10.1/a",
  )
  assert.equal(
    formatReference(
      { key: "paper:marked", index: 3, kind: "paper", value: "marked", year: "2017" },
      { authors: ["Wang"], title: "Blunt" },
    ),
    "Wang. Blunt. 2017",
  )
  assert.deepEqual(
    splitFormattedReference("Anderson, Li. Waverider. AIAA Journal, 2024. DOI: 10.1/a"),
    { body: "Anderson, Li. Waverider. AIAA Journal, 2024.", doi: "10.1/a" },
  )
  assert.deepEqual(splitFormattedReference(". DOI: 10.1/a"), { body: "", doi: "10.1/a" })
  assert.deepEqual(splitFormattedReference("DOI: 10.1/a"), { body: "", doi: "10.1/a" })
})

test("文末列表：DOI 不走论文解析，未返回结果时论文是解析中", () => {
  const refs = collectCitations("A [[paper:p1|2020]] B [@doi:10.1/z]")
  const pending = describeReferences(refs, null)
  assert.deepEqual(pending.map((row) => row.state), ["pending", "doi"])
  const ready = describeReferences(refs, new Map([
    ["paper:p1", { state: "ready", detail: { title: "T" } }],
  ]))
  assert.equal(ready[0]?.state, "ready")
  assert.equal(ready[0]?.detail?.title, "T")
  assert.equal(ready[1]?.state, "doi")
})

test("悬浮卡优先放在锚点上方，放不下就翻到下方，并夹在视口内", () => {
  const anchor = { left: 100, top: 80, right: 160, bottom: 100, width: 60 }
  const above = placePaperHoverCard(anchor, { width: 352, height: 40 }, { width: 800, height: 600 })
  assert.equal(above.placement, "above")
  assert.ok(above.left >= 12)
  assert.ok(above.left + above.width <= 788)

  const cramped = placePaperHoverCard(
    { left: 20, top: 8, right: 80, bottom: 24, width: 60 },
    { width: 352, height: 120 },
    { width: 400, height: 500 },
  )
  assert.equal(cramped.placement, "below")
  assert.equal(cramped.top, 34)

  const narrow = placePaperHoverCard(
    { left: 20, top: 200, right: 80, bottom: 220, width: 60 },
    { width: 352, height: 180 },
    { width: 240, height: 500 },
  )
  assert.equal(narrow.width, 216)
})

test("选区浮条上方放不下就翻到下方，并夹住左右", () => {
  const above = placeSelectionFloat({
    left: 200,
    top: 80,
    bottom: 100,
    width: 96,
    height: 32,
    frameWidth: 800,
    frameHeight: 600,
  })
  assert.equal(above.placement, "above")
  assert.equal(above.top, 40)
  assert.equal(above.left, 152)

  const flipped = placeSelectionFloat({
    left: 200,
    top: 10,
    bottom: 30,
    width: 96,
    height: 32,
    frameWidth: 800,
    frameHeight: 600,
  })
  assert.equal(flipped.placement, "below")
  assert.equal(flipped.top, 38)

  const edge = placeSelectionFloat({
    left: 8,
    top: 80,
    bottom: 100,
    width: 96,
    height: 32,
    frameWidth: 800,
    frameHeight: 600,
  })
  assert.equal(edge.left, 8)
})
