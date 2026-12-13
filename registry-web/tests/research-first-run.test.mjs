import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { createRequire, registerHooks } from 'node:module'
import { fileURLToPath, pathToFileURL } from 'node:url'
import test from 'node:test'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import ts from 'typescript'

// Exercise the published TSX and its actual registry dependencies without Next or a build.
const require = createRequire(import.meta.url)
registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith('@/registry/')) {
      const base = fileURLToPath(new URL('../' + specifier.slice(2), import.meta.url))
      const path = ['.tsx', '.ts'].map(ext => base + ext).find(existsSync)
      if (path) return { url: pathToFileURL(path).href, shortCircuit: true }
    }
    return next(specifier, context)
  },
  load(url, context, next) {
    if (url.includes('/registry/') && /\.tsx?$/.test(url)) {
      const source = ts.transpileModule(readFileSync(new URL(url), 'utf8'), { compilerOptions: {
        module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022,
      } }).outputText
      return { source, format: 'commonjs', shortCircuit: true }
    }
    return next(url, context)
  },
})

const { ConnectAppDialog } = require('../registry/ui/connect-app-dialog.tsx')
const { ResearchSetup, PROFILE_CARDS, profileItems } = require('../registry/blocks/agent-ui/research-workbench/research-onboarding.tsx')
const never = async () => assert.fail('rendering must not change anything')
const setup = {
  model: { state: 'missing', current: '', options: [], onSave: never },
  settings: [{ id: 'notifyLongTasks', label: '提醒', question: '需要提醒吗？', hint: '按需选择', title: '完成提醒', detail: '后台任务', value: true, onSave: never }],
  onDraft: never, onConfirm: never, onSkipProfile: never, onFinish: never,
}
const render = (overrides) => renderToStaticMarkup(React.createElement(ResearchSetup, { setup: { ...setup, ...overrides } }))

test('the first page is a single profile question, using the connection panel without its demo login', () => {
  const dialog = renderToStaticMarkup(React.createElement(ConnectAppDialog, { appName: 'Ledger' }))
  assert.match(dialog, /连接 Ledger/)
  assert.match(dialog, /data-slot="connect-app-panel"/)
  const html = render({})
  assert.match(html, /data-slot="connect-app-panel"/)
  assert.match(html, /研究背景/)
  assert.match(html, /本科生/)
  assert.doesNotMatch(html, /Ledger|mina@|创建课题|课题名|打开设置|默认对话模型|长任务/)
  assert.equal((html.match(/<textarea/g) ?? []).length, 1)
  const pair = renderToStaticMarkup(React.createElement(React.Fragment, {},
    React.createElement(ConnectAppDialog), React.createElement(ConnectAppDialog)))
  assert.equal(new Set(Array.from(pair.matchAll(/aria-labelledby="([^"]+)"/g), row => row[1])).size, 2)
})

test('eight independent cards restore choices and multiline answers; review is not a settings list', () => {
  assert.equal(new Set(PROFILE_CARDS.map(c => c.id)).size, 8)
  for (const card of PROFILE_CARDS) {
    const html = render({ initialStep: card.id, answers: { [card.id]: { selected: [card.tags[0]], lines: ['一', '二'] } } })
    assert.ok(html.includes(card.question))
    assert.equal((html.match(/aria-pressed="true"/g) ?? []).length, 1)
    assert.match(html, /一\n二/)
    assert.doesNotMatch(html, /role="switch"|research-settings/)
  }
  assert.deepEqual(profileItems({ selected: ['本科生'], lines: [' 本科生 ', ' ', '读文献'] }), ['本科生', '读文献'])
  assert.doesNotMatch(render({ initialStep: 'review' }), /确认画像/)
  const review = render({ initialStep: 'review', answers: { background: { selected: ['本科生'], lines: [] } } })
  assert.match(review, /确认画像/)
  assert.doesNotMatch(review, /对话时使用哪个模型|创建课题/)
})

test('each setting is inline and the failed state never pretends to have loaded', () => {
  const model = render({ initialStep: 'model' })
  assert.match(model, /尚未提供可用模型/)
  assert.doesNotMatch(model, /完成提醒|research-settings/)
  const row = render({ initialStep: 'notifyLongTasks' })
  assert.equal((row.match(/role="switch"/g) ?? []).length, 1)
  assert.match(row, /aria-label="完成提醒"/)
  const id = row.match(/<label for="([^"]+)"/)[1]
  assert.ok(row.includes(`id="${id}"`))
  assert.doesNotMatch(row, /<textarea|research-settings|课题名/)
  assert.match(render({ status: 'failed' }), /暂时读不到画像/)
  assert.match(render({ status: 'loading' }), /正在读取研究者画像/)
})

test('a blank revision does not claim to erase an existing confirmed profile', () => {
  const fresh = render({ initialStep: 'review', answers: {} })
  assert.match(fresh, /暂不建立画像/)
  const retained = render({ profileConfirmed: true, initialStep: 'review', answers: {} })
  assert.match(retained, /仍会使用上次确认的版本/)
  assert.match(retained, /保留原画像/)
  assert.doesNotMatch(retained, /暂不建立画像/)
})

test('the final optional question always names the next destination', () => {
  assert.match(render({ initialStep: 'boundaries' }), /查看画像/)
  assert.match(render({ initialStep: 'boundaries', answers: { boundaries: { selected: ['使用中文'], lines: [] } } }), /查看画像/)
})

test('inline AI controls use the supplied picker, and never make a request on mount', () => {
  const ai = {
    onAssist: never,
    model: { state: 'available', current: 'm1', options: [{ id: 'm1', label: 'model' }], renderPicker: ({ key }) => React.createElement('span', {}, `picker:${key}`), onSave: never },
  }
  assert.doesNotMatch(render(ai), /帮我理成一条/)
  const answers = { background: { selected: [], lines: ['本科阶段学习统计'] } }
  const card = render({ ...ai, answers })
  assert.match(card, /帮我理成一条/)
  assert.match(card, /仅发送本题补充文字/)
  assert.match(card, /picker:m1/)
  const review = render({ ...ai, answers, initialStep: 'review', extras: { summary: '你正在学习统计。', followups: [{ question: '举例？', answer: '实际数据' }] } })
  assert.match(review, /重写速写/)
  assert.match(review, /你正在学习统计。/)
  assert.match(review, /整理补问为草稿/)
  assert.match(review, /直接确认将舍弃补问回答/)
  assert.match(review, /data-slot="connect-app-actions" class="[^"]*sticky bottom-0/)
  assert.match(render({ ...ai, initialStep: 'model' }), /picker:m1/)
  assert.doesNotMatch(review, /research-settings|创建课题/)
})
