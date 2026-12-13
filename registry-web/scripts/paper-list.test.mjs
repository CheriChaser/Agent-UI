import assert from "node:assert/strict"
import test from "node:test"

import {
  authorNames,
  citedByText,
  comparePaperTable,
  creatorDisplay,
  firstAuthor,
  fullTextHint,
  fullTextWord,
  nextPaperTableSort,
  paperMetaLine,
  sortPaperTable,
} from "../registry/lib/paper-list.ts"

test("作者按分号或逗号拆开，et al. 不算一位", () => {
  assert.deepEqual(authorNames("Smith, R.; Jones, P."), ["Smith, R.", "Jones, P."])
  assert.deepEqual(authorNames("Liu, Sun, Zhang"), ["Liu", "Sun", "Zhang"])
  assert.deepEqual(authorNames("Zhang, Y., Wang, H., & Li, K."), ["Zhang, Y.", "Wang, H.", "Li, K."])
  assert.deepEqual(authorNames("Wang et al."), ["Wang et al."])
  assert.equal(firstAuthor("Smith, R.; Jones, P."), "Smith 等")
  assert.equal(firstAuthor("Chen, L."), "Chen")
  assert.equal(creatorDisplay("Liu, Sun, Zhang, Wang"), "Liu, Sun, Zhang, et al.")
})

test("题名下一行把作者、刊物和年份接在一起", () => {
  assert.equal(
    paperMetaLine({ authors: "Liu, Sun", journal: "AIAA Journal", year: 2024 }),
    "Liu, Sun · AIAA Journal · 2024",
  )
  assert.equal(citedByText(null), "—")
  assert.equal(citedByText(18), "18")
})

test("全文状态词覆盖每一种形态", () => {
  assert.equal(fullTextWord("none"), "待补全文")
  assert.equal(fullTextWord("pdf"), "待转换")
  assert.equal(fullTextWord("readable"), "已就绪")
  assert.equal(fullTextWord("md"), "已就绪")
  assert.equal(fullTextWord("wiki"), "已就绪")
  assert.equal(fullTextHint("pdf"), "已有 PDF，还没有转成可阅读的全文。")
  assert.equal(fullTextHint("none"), "还没有全文：没有 PDF，也没有 MD 或 Wiki。")
})

test("表头排序：年份默认从新到旧，再点一次反过来；缺被引的沉底", () => {
  const rows = [
    { id: "a", title: "旧", authors: "A", journal: "J", year: 2019, citedBy: null, fullText: "none" },
    { id: "b", title: "新", authors: "B", journal: "J", year: 2024, citedBy: 2, fullText: "md" },
    { id: "c", title: "中", authors: "C", journal: "J", year: 2021, citedBy: 9, fullText: "pdf" },
  ]
  const year = nextPaperTableSort(null, "year")
  assert.deepEqual(year, { id: "year", dir: "desc" })
  assert.deepEqual(sortPaperTable(rows, year).map((row) => row.id), ["b", "c", "a"])
  assert.deepEqual(sortPaperTable(rows, nextPaperTableSort(year, "year")).map((row) => row.id), ["a", "c", "b"])
  const cited = { id: "cited", dir: "desc" }
  assert.deepEqual(sortPaperTable(rows, cited).map((row) => row.id), ["c", "b", "a"])
  assert.ok(comparePaperTable(rows[0], rows[1], cited) > 0)
})
