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
    const base = specifier.startsWith('@/registry/')
      ? new URL('../' + specifier.slice(2), import.meta.url)
      : (specifier.startsWith('./') || specifier.startsWith('../')) && context.parentURL?.includes('/registry/')
        ? new URL(specifier, context.parentURL)
        : null
    if (base) {
      const path = ['.tsx', '.ts'].map(ext => fileURLToPath(new URL(base.href + ext))).find(existsSync)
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
const {
  ResearchFirstRunModal,
  ResearchProfileRailContent,
  PROFILE_CARDS,
  profileItems,
} = require('../registry/blocks/agent-ui/research-workbench/research-first-run-flow.tsx')
const never = async () => assert.fail('rendering must not change anything')
const setup = {
  model: { state: 'missing', current: '', options: [], onSave: never },
  settings: [],
  onDraft: never,
  onConfirm: never,
  onSkipProfile: never,
  onFinish: never,
}

test('ConnectAppDialog renders accessible connection panel with unique aria-labelledby', () => {
  const dialog = renderToStaticMarkup(React.createElement(ConnectAppDialog, { appName: 'Ledger' }))
  assert.match(dialog, /连接 Ledger/)
  assert.match(dialog, /data-slot="connect-app-panel"/)
  const pair = renderToStaticMarkup(React.createElement(React.Fragment, {},
    React.createElement(ConnectAppDialog), React.createElement(ConnectAppDialog)))
  assert.equal(new Set(Array.from(pair.matchAll(/aria-labelledby="([^"]+)"/g), row => row[1])).size, 2)
})

test('4-stage ResearchFirstRunModal renders showcase, setup, profile, and topic stages', () => {
  const html = renderToStaticMarkup(React.createElement(ResearchFirstRunModal, { setup }))
  assert.match(html, /认识工作台/)
  assert.match(html, /账号与环境配置/)
  assert.match(html, /研究者画像/)
  assert.match(html, /新建第一个课题/)
})

test('eight independent profile cards restore choices and multiline answers inside ResearchProfileRailContent', () => {
  assert.equal(new Set(PROFILE_CARDS.map(c => c.id)).size, 8)
  for (const card of PROFILE_CARDS) {
    const html = renderToStaticMarkup(React.createElement(ResearchProfileRailContent, {
      setup,
      activeStep: card.id,
      answers: { [card.id]: { selected: [card.tags[0]], lines: ['一', '二'] } },
      extras: {},
      onAnswersChange() {},
      onExtrasChange() {},
      onSelectStep() {},
    }))
    assert.ok(html.includes(card.question))
    assert.equal((html.match(/aria-pressed="true"/g) ?? []).length, 1)
    assert.match(html, /一\n二/)
  }
  assert.deepEqual(profileItems({ selected: ['本科生'], lines: [' 本科生 ', ' ', '读文献'] }), ['本科生', '读文献'])
  const review = renderToStaticMarkup(React.createElement(ResearchProfileRailContent, {
    setup: {
      ...setup,
      onAssist: never,
      model: {
        state: 'available',
        current: 'm1',
        options: [{ id: 'm1', label: 'model' }],
        renderPicker: ({ key }) => React.createElement('span', {}, `picker:${key}`),
        onSave: never,
      },
    },
    activeStep: 'review',
    answers: { background: { selected: ['本科生'], lines: [] } },
    extras: { summary: '你正在学习统计。', followups: [{ question: '举例？', answer: '实际数据' }] },
    onAnswersChange() {},
    onExtrasChange() {},
    onSelectStep() {},
  }))
  assert.match(review, /重写速写/)
  assert.match(review, /你正在学习统计。/)
  assert.match(review, /picker:m1/)
})
