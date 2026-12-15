import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { createRequire, registerHooks } from 'node:module'
import { fileURLToPath } from 'node:url'
import test from 'node:test'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import ts from 'typescript'

// Load the published TSX directly, including local block files and the actual UI primitives.
const require = createRequire(import.meta.url)
registerHooks({
  resolve(specifier, context, next) {
    const base = specifier.startsWith('@/registry/')
      ? new URL('../' + specifier.slice(2), import.meta.url)
      : specifier.startsWith('./') && context.parentURL?.includes('/registry/')
        ? new URL(specifier, context.parentURL) : null
    if (base) {
      const path = ['.tsx', '.ts'].map(ext => new URL(base.href + ext)).find(existsSync)
      if (path) return { url: path.href, shortCircuit: true }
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
const { ResearchSidebar } = require('../registry/blocks/agent-ui/research-workbench/research-sidebar.tsx')
const { TopicCreateWizard } = require('../registry/blocks/agent-ui/topic-create-wizard/topic-create-wizard.tsx')
const { SessionList } = require('../registry/blocks/session/session-list.tsx')
const { SessionRow } = require('../registry/blocks/session/session-row.tsx')
const { AGENT_BRAND_MARKS } = require('../registry/lib/agent-brand-marks.ts')
const { agentBrandTone } = require('../registry/lib/agent-brands.ts')
const render = (component, props) => renderToStaticMarkup(React.createElement(component, props))
const sidebar = { collapsed: false, screen: 'canvas', topics: [], userName: '研究者', showHeaderToggle: true }

test('without topic actions the original four entries remain and collapsed hides sidebar completely', () => {
  const html = render(ResearchSidebar, sidebar)
  assert.deepEqual([...html.matchAll(/data-screen="(.*?)"/g)].map(m => m[1]), ['home', 'capabilities', 'library', 'skills'])
  assert.doesNotMatch(html, /research-sidebar-topic|会话库/)
  assert.match(html, /aria-label="对话" aria-current="page"/)
  const hidden = render(ResearchSidebar, { ...sidebar, collapsed: true })
  assert.equal(hidden, '', 'collapsed sidebar hides all content completely without leaving an icon rail')
})

test('topic library follows agents, is not a global screen and owns the only active state', () => {
  const html = render(ResearchSidebar, { ...sidebar, collapsed: false, workspaceHint: '工作区说明', onOpenTopics() {},
    topicSessionLibrary: { active: true, onOpen() {} } })
  assert.match(html, /research-sidebar-topics/)
  assert.match(html, /data-screen="capabilities".*aria-label="会话库" aria-current="page".*research-sidebar-topic-session-library.*data-screen="library"/s)
  assert.equal(html.match(/research-sidebar-item/g).length, 4)
  assert.equal(html.match(/aria-current="page"/g).length, 1)
  assert.equal(render(ResearchSidebar, { ...sidebar, collapsed: true, onOpenTopics() {}, topicSessionLibrary: { active: true, onOpen() {} } }), '')
  const inactive = render(ResearchSidebar, { ...sidebar, topicSessionLibrary: { active: false, label: '只读历史', onOpen() {} } })
  assert.match(inactive, /aria-label="对话" aria-current="page"/)
  assert.match(inactive, /aria-label="只读历史"/)
})

test('host content replaces the stage, not navigation or exit, and the original inputs become inert', () => {
  const { ResearchWorkbench } = require('../registry/blocks/agent-ui/research-workbench/research-workbench.tsx')
  for (const shellVariant of ['inset', 'unified-host']) {
    const page = active => render(ResearchWorkbench, {
      shellVariant, screen: 'stream', composer: React.createElement('input', { name: 'draft' }),
      topicSessionLibrary: { active, onOpen() {}, content: '只读历史来源' },
    })
    const active = page(true)
    assert.match(active, /data-slot="research-stage-surface" hidden="" inert="".*name="draft".*data-slot="research-topic-session-library".*只读历史来源/s)
    assert.match(active, /data-slot="research-sidebar-user-trigger"/)
    assert.match(active, /data-slot="research-window-close"/)
    assert.match(active, /data-slot="research-sidebar-topic-session-library"/)
    const inactive = page(false)
    assert.doesNotMatch(inactive, /research-topic-session-library|只读历史来源|research-stage-surface" hidden/)
    assert.match(inactive, /name="draft"/)
  }
})

test('brand marks keep official colours: no theme variables, gradients still local', () => {
  assert.equal(Object.keys(AGENT_BRAND_MARKS).length, 36)
  for (const [id, mark] of Object.entries(AGENT_BRAND_MARKS)) {
    if (['teleagent', 'zcode'].includes(id)) {
      assert.match(mark, /^data:image\/png;base64,/)
      continue
    }
    assert.match(mark, /<svg.*viewBox=.*<path/)
    assert.doesNotMatch(mark, /var\(--/)
    for (const [, ref] of mark.matchAll(/url\(#([^)]+)\)/g)) assert.ok(mark.includes(`id="${ref}"`), id)
  }
  // 彩色标保留官方十六进制原色；完整的颜色策略见 tests/agent-brand-marks.test.mjs
  assert.match(AGENT_BRAND_MARKS.codex, /fill="#fff"/)
  assert.equal(agentBrandTone(4), 'var(--chart-4)')
  assert.equal(agentBrandTone(NaN), 'var(--chart-1)')
})

test('session search forwards optional highlights and open actions under exactOptionalPropertyTypes', () => {
  const root = fileURLToPath(new URL('../', import.meta.url))
  const file = fileURLToPath(new URL('../registry/blocks/session/session-search.tsx', import.meta.url))
  const config = ts.readConfigFile(`${root}/tsconfig.json`, ts.sys.readFile)
  const { options } = ts.parseJsonConfigFileContent(config.config, ts.sys, root, { exactOptionalPropertyTypes: true })
  const program = ts.createProgram([file], options)
  const source = program.getSourceFile(file)
  assert.ok(source)
  assert.deepEqual(program.getSemanticDiagnostics(source).map(d => ts.flattenDiagnosticMessageText(d.messageText, '\n')), [])

  const { SessionSearch } = require('../registry/blocks/session/session-search.tsx')
  const hit = { sessionId: 'one', title: '历史讨论', snippet: '一处命中', role: 'user' }
  const props = { query: '命中', onQueryChange() {} }
  const readOnly = render(SessionSearch, { ...props, results: [hit] })
  assert.match(readOnly, /一处命中/)
  assert.doesNotMatch(readOnly, /<mark|aria-label="打开会话/)
  const interactive = render(SessionSearch, { ...props, results: [{ ...hit, match: { start: 2, length: 2 } }], onOpenSession() {} })
  assert.match(interactive, /<mark[^>]*>命中<\/mark>/)
  assert.match(interactive, /aria-label="打开会话 历史讨论"/)
})

test('unknown and archive statuses are not presented as idle or running', () => {
  for (const [status, label] of [['unknown', '未知'], ['archive', '只读']]) {
    const session = { id: 'historic', title: '历史', status, dayKey: 'day', dayLabel: '今天' }
    for (const html of [render(SessionList, { items: [session] }), render(SessionRow, { session })]) {
      assert.ok(html.includes(`data-state="${status}"`))
      assert.ok(html.includes(label))
      assert.doesNotMatch(html, /空闲|animate-pulse/)
    }
  }
})

// Radix mounts the dialog in a portal on the client. Inspect the real children and
// invoke their handlers inside the same server-render probe as other registry tests.
function wizard(props) {
  const elements = []
  function collect(element) {
    if (!React.isValidElement(element)) return
    elements.push(element.props)
    React.Children.forEach(element.props.children, collect)
  }
  function Probe() {
    collect(TopicCreateWizard({ open: true, ...props }))
    return null
  }
  render(Probe)
  return elements
}
const draft = { name: '保留我的输入', question: 'Q', goal: '', subject: '' }
const folders = [{ id: 'one', name: '同名' }, { id: 'two', name: '同名' }, { name: '旧目录' }]
const button = (nodes, text) => nodes.find(n => n.children === text && n.onClick)

test('wizard starts empty, never offers a fake organizer and removes same-name folders by distinct id', () => {
  const blank = wizard({ onSaveOnly() {}, onOrganize() {} })
  assert.equal(blank.find(n => n.id === 'topic-name').value, '')
  assert.equal(button(blank, '创建课题').disabled, true)
  assert.equal(button(blank, '整理'), undefined)
  assert.ok(blank.some(n => n.children === '暂未选择来源，可稍后添加。'))
  const removed = []
  const form = wizard({ draft, folders, onRemoveFolder: id => removed.push(id) })
  form.filter(n => n['aria-label']?.startsWith('移除目录')).forEach(n => n.onClick())
  assert.deepEqual(removed, ['one', 'two', '旧目录'])
  assert.equal(button(form, '整理'), undefined)
})

test('organization rejection returns to the draft, successful controlled tasks wait for the host', async () => {
  for (const fail of [true, false]) {
    const phases = []
    const form = wizard({ draft, folders, phase: 'form', onPhaseChange: phase => phases.push(phase),
      onOrganize: async () => { if (fail) throw new Error('未授权') } })
    await button(form, '整理').onClick()
    assert.deepEqual(phases, fail ? ['organizing', 'form'] : ['organizing'])
  }
})

test('save-only does not run organization, ignores duplicate submissions and allows a retry', async () => {
  const saves = []
  let organized = false
  const form = wizard({ draft, folders, onOrganize: () => { organized = true },
    onSaveOnly: async value => { saves.push(value); throw new Error('保存失败') } })
  const submit = button(form, '仅创建并关联').onClick
  await Promise.all([submit(), submit()])
  assert.deepEqual(saves, [draft])
  await submit()
  assert.deepEqual(saves, [draft, draft])
  assert.equal(organized, false)
})

test('failed save leaves the controlled card open with all field sources and an explicit error', async () => {
  const fields = []
  const effects = []
  const card = wizard({ draft, phase: 'card', error: '请再次核对', renderFieldSources: field => { fields.push(field) },
    onSave: async value => { effects.push(value); throw new Error('保存失败') },
    onPhaseChange: phase => effects.push(phase), onOpenChange: open => effects.push(open) })
  await button(card, '确认并开始').onClick()
  assert.deepEqual(fields, ['name', 'question', 'goal', 'subject'])
  assert.equal(card.find(n => n.id === 'card-name').value, draft.name)
  assert.equal(card.find(n => n.role === 'alert').children, '请再次核对')
  assert.deepEqual(effects, [draft])
})

test('dismissing a job and explicitly stopping it are separate intents', async () => {
  const effects = []
  const job = wizard({ phase: 'organizing', onOpenChange: open => effects.push(open),
    onCancelOrganize: async () => { effects.push('stop') }, onPhaseChange: phase => effects.push(phase) })
  button(job, '稍后回来').onClick()
  assert.deepEqual(effects, [false])
  await button(job, '停止整理').onClick()
  assert.deepEqual(effects, [false, 'stop', 'form'])
})
