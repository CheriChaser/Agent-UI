import test from "node:test"
import assert from "node:assert/strict"
import {
  buckets, colors, dayOf, dispatchFlow, groupsFor, heatmap, inRange, measure, rank,
} from "../registry/blocks/agent-ui/research-workbench/research-ledger-model.ts"

// Test local midnight on both sides of a daylight-saving change. No test data ships in the registry.
process.env.TZ = "America/New_York"
const date = (day, hour = 0) => new Date(2025, 2, day, hour).getTime()
const run = (agentId, day = 10, patch = {}) => ({
  agentId, agentName: agentId, startedAt: date(day), parentAgentId: null, model: null,
  status: "completed", tokensIn: null, tokensOut: null, durationMs: null, ...patch,
})

test("zero, missing, and partial usage are distinct; averages use measured rows only", () => {
  const rows = [run("a"), run("b", 10, { tokensIn: 0, tokensOut: 0, durationMs: 0 })]
  assert.equal(measure(rows.slice(0, 1), "tokens").value, null)
  assert.deepEqual(measure(rows, "tokens"), { value: 0, partial: true, count: 1 })
  assert.deepEqual(measure([run("c", 10, { tokensIn: 20 })], "tokens"), { value: 20, partial: true, count: 1 })
  assert.equal(measure([...rows, run("d", 10, { durationMs: 40 })], "duration", true).value, 20)
})

test("local calendar windows cross DST, include day 7 at midnight, and exclude later days", () => {
  const today = dayOf(date(10))
  const rows = [3, 4, 8, 9, 10, 11].map((day) => run("a", day))
  assert.equal(dayOf(date(10)) - dayOf(date(9)), 1)
  assert.equal(dayOf(date(9, 23)), today - 1)
  assert.deepEqual(inRange(rows, today, "week"), rows.slice(1, 5))
  const map = heatmap(rows, today)
  assert.equal(map.cells.length, 53 * 7)
  assert.equal(map.week, 1)
  assert.equal(map.month, 5)
  assert.equal(map.best, 3)
})

test("all-time buckets conserve old rows, top five and others, and focused drill-downs", () => {
  const rows = Array.from({ length: 8 }, (_, i) => run(String(i), i === 0 ? -1100 : i + 3))
  const sorted = rank(rows, "agent", "runs", colors(rows))
  assert.equal(sorted.length, 6)
  assert.equal(sorted[5].total.value, 3)
  const today = dayOf(date(10))
  const { list } = buckets(rows, today, "all", "runs", sorted)
  assert.equal(list.reduce((sum, item) => sum + item.total.value, 0), rows.length)
  const focused = buckets(rows, today, "all", "runs", [sorted[5]])
  assert.equal(focused.list.reduce((sum, item) => sum + item.runs, 0), 3)
  assert.equal(heatmap(rows, today).active, 7)
})

test("agent and model grouping uses identity rather than names or composite separators", () => {
  const rows = [run("a·b", 10, { model: "c" }), run("a", 10, { model: "b·c" }), run("a")]
  assert.equal(groupsFor(rows, "agentModel", colors(rows)).length, 3)
  assert.equal(groupsFor(rows, "agent", colors(rows)).length, 2)
})

test("flow preserves actual parents, re-delegations, missing parents, cycles and outcome", () => {
  const rows = [run("b", 10, { parentAgentId: "a" }), run("c", 10, { parentAgentId: "b" }), run("orphan")]
  assert.equal(dispatchFlow(rows).columns.length, 3)
  const flow = dispatchFlow([...rows, run("a", 10, { parentAgentId: "c", status: "unknown" })])
  assert.equal(flow.total, 3)
  assert.equal(flow.completed, 2)
  assert.equal(flow.columns.length, 2)
  assert.deepEqual(flow.links.map(({ a, b }) => [a.key, b.key]), [["a", "b"], ["b", "c"], ["c", "a"]])
})
