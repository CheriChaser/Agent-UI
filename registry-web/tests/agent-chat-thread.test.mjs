import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { createRequire, registerHooks } from 'node:module'
import { fileURLToPath, pathToFileURL } from 'node:url'
import test from 'node:test'
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { renderToStaticMarkup } from 'react-dom/server'
import { JSDOM } from 'jsdom'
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
const { AgentChatThread } = require('../registry/blocks/agent-ui/agent-chat-thread.tsx')
const render = (props) => renderToStaticMarkup(React.createElement(AgentChatThread, props))
const message = (id, role, parts) => ({ id, role, parts })

function installDom(t) {
  const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', { pretendToBeVisual: true })
  const previous = new Map()
  for (const key of ['window', 'document', 'navigator', 'HTMLElement', 'Element', 'Node', 'Event', 'MouseEvent', 'getComputedStyle', 'IS_REACT_ACT_ENVIRONMENT', 'requestAnimationFrame', 'cancelAnimationFrame']) {
    previous.set(key, Object.getOwnPropertyDescriptor(globalThis, key))
    Object.defineProperty(globalThis, key, { configurable: true, writable: true, value: key === 'getComputedStyle' ? dom.window.getComputedStyle.bind(dom.window) : dom.window[key] })
  }
  Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', { configurable: true, writable: true, value: true })
  const raf = callback => setTimeout(callback, 0)
  const caf = id => clearTimeout(id)
  Object.defineProperty(globalThis, 'requestAnimationFrame', { configurable: true, writable: true, value: raf })
  Object.defineProperty(globalThis, 'cancelAnimationFrame', { configurable: true, writable: true, value: caf })
  for (const key of ['requestAnimationFrame', 'cancelAnimationFrame']) {
    Object.defineProperty(globalThis, key, { configurable: true, writable: true, value: key === 'requestAnimationFrame' ? raf : caf })
  }
  Object.defineProperty(dom.window, 'matchMedia', { configurable: true, value: () => ({ matches: true, addEventListener() {}, removeEventListener() {} }) })
  const observers = []
  class TestResizeObserver {
    constructor(callback) { this.callback = callback; this.targets = []; observers.push(this) }
    observe(target) { this.targets.push(target) }
    disconnect() { this.targets = [] }
    trigger() { this.callback(this.targets.map(target => ({ target })), this) }
  }
  const previousResizeObserver = Object.getOwnPropertyDescriptor(globalThis, 'ResizeObserver')
  Object.defineProperty(globalThis, 'ResizeObserver', { configurable: true, writable: true, value: TestResizeObserver })
  const root = createRoot(dom.window.document.getElementById('root'))
  t.after(async () => {
    await act(async () => root.unmount())
    dom.window.close()
    for (const [key, descriptor] of previous) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor)
      else delete globalThis[key]
    }
    if (previousResizeObserver) Object.defineProperty(globalThis, 'ResizeObserver', previousResizeObserver)
    else delete globalThis.ResizeObserver
  })
  return { dom, root, observers }
}


test('assistant renders interleaved text and process parts in their original order', () => {
  const html = render({ messages: [message('turn', 'assistant', [
    { type: 'text', text: 'before' },
    { id: 'tool-1', type: 'tool-call', toolName: 'read', status: 'completed' },
    { type: 'text', text: 'middle' },
    { id: 'tool-2', type: 'tool-call', toolName: 'write', status: 'completed' },
    { type: 'text', text: 'after' },
  ])] })
  const positions = ['before', '读取文件', 'middle', '编辑文件', 'after'].map((text) => html.indexOf(text))
  assert.ok(positions.every((position) => position >= 0))
  assert.deepEqual(positions, [...positions].sort((a, b) => a - b))
  assert.equal((html.match(/data-slot="fx-agent-task-list"/g) ?? []).length, 2)
})

test('running icon wins while streaming; terminal failure and completion show final icons', async (t) => {
  const { dom, root } = installDom(t)
  const renderGroup = async (parts, streaming = false) => {
    await act(async () => root.render(React.createElement(AgentChatThread, {
      detail: 'concise', messages: [{ ...message('turn', 'assistant', parts), streaming }],
    })))
    return dom.window.document.body.innerHTML
  }
  const running = await renderGroup([{ id: 'tool', type: 'tool-call', toolName: 'read', status: 'running' }], true)
  const completed = await renderGroup([{ id: 'tool', type: 'tool-call', toolName: 'read', status: 'completed' }])
  const failed = await renderGroup([{ id: 'tool', type: 'tool-call', toolName: 'read', status: 'error' }])
  const mixed = await renderGroup([{ id: 'tool', type: 'tool-call', toolName: 'read', status: 'error' }], true)
  assert.match(running, /lucide-loader-circle[^>]*text-glow[^>]*animate-spin/)
  assert.match(completed, /lucide-check[^>]*text-success/)
  assert.match(failed, /lucide-circle-alert[^>]*text-destructive/)
  assert.match(mixed, /lucide-loader-circle[^>]*text-glow[^>]*animate-spin/)
  assert.doesNotMatch(mixed, /lucide-circle-alert[^>]*text-destructive/)
})

test('attachment escaping and disclosure errors remain visible independent of message role', async (t) => {
  const { dom, root } = installDom(t)
  const hostile = '<unsafe>'
  const attachmentOnly = [{ type: 'attachment', files: [{ id: 'pic', kind: 'image', name: 'diagram.png', meta: 'image/png' }] }]
  const contextOnly = [{ type: 'context-injection', source: 'project', form: 'relay', summary: 'Loaded note', details: [hostile] }]
  await act(async () => root.render(React.createElement(AgentChatThread, { messages: [
    message('user-attachment', 'user', attachmentOnly),
    message('assistant-attachment', 'assistant', attachmentOnly),
    message('user-context', 'user', contextOnly),
    message('assistant-context', 'assistant', contextOnly),
  ], detail: 'verbose', errorBanner: 'connection lost' })))
  const contextButtons = dom.window.document.querySelectorAll('[data-slot="context-injection"] button')
  assert.equal(contextButtons.length, 2)
  await act(async () => contextButtons.forEach(button => button.click()))
  const html = dom.window.document.body.innerHTML
  assert.equal((html.match(/&lt;unsafe&gt;/g) ?? []).length, 2)
  assert.match(html, /diagram\.png/)
  assert.equal(dom.window.document.querySelectorAll('[data-slot="attachment-title"]').length, 2)
  assert.match(html, /Loaded note/)
  assert.match(html, /role="alert"[^>]*>connection lost/)
})

test('tool approval decision buttons require id and handler', async (t) => {
  const { dom, root } = installDom(t)
  const approval = (id) => ({ id: 'call', type: 'tool-call', toolName: 'test', status: 'approval-requested', approvalId: id, defaultOpen: true })
  const renderApproval = async (part, onToolDecision) => {
    await act(async () => root.render(React.createElement(AgentChatThread, {
      messages: [message('1', 'assistant', [part])], onToolDecision,
    })))
    return dom.window.document.body.innerHTML
  }
  const enabled = await renderApproval(approval('approval-42'), () => {})
  assert.match(enabled, /允许执行/)
  const noId = await renderApproval(approval(undefined), () => {})
  assert.doesNotMatch(noId, /允许执行/)
  const noHandler = await renderApproval(approval('approval-42'), undefined)
  assert.doesNotMatch(noHandler, /允许执行/)
})

test('library callbacks make internal hits actionable and external hits inert', async (t) => {
  const { dom, root } = installDom(t)
  const hits = [
    { paperId: 'internal', title: 'Library record' },
    { sourceId: 'external', title: 'External hit' },
  ]
  const selected = []
  await act(async () => root.render(React.createElement(AgentChatThread, {
    messages: [message('1', 'assistant', [{ id: 'tool', type: 'tool-call', toolName: 'literature_search', status: 'completed', literatureHits: hits, defaultOpen: true }])],
    onSelectPaper: id => selected.push(id),
  })))
  const internal = [...dom.window.document.querySelectorAll('button')].find(button => button.textContent.includes('Library record'))
  assert.ok(Boolean(internal), "internal hit must render as a button")
  assert.equal(internal.disabled, false)
  const external = [...dom.window.document.querySelectorAll('button')].find(button => button.textContent.includes('External hit'))
  await act(async () => { internal.click(); external?.click() })
  assert.deepEqual(selected, ['internal'])
  assert.match(dom.window.document.body.textContent, /External hit/)
})

test('scroll follow intent survives scroll/resize race, large growth, scroll-up pause and bottom resume', async (t) => {
  const { dom, root, observers } = installDom(t)
  const assistant = message('turn', 'assistant', [{ type: 'text', text: 'initial' }])
  await act(async () => root.render(React.createElement(AgentChatThread, { messages: [assistant] })))
  const viewport = dom.window.document.querySelector('[data-slot="message-scroller-viewport"]')
  const content = dom.window.document.querySelector('[data-slot="message-scroller-content"]')
  let scrollHeight = 1200
  let scrollTop = 800
  let scrollWrites = 0
  Object.defineProperties(viewport, {
    clientHeight: { configurable: true, value: 400 },
    scrollHeight: { configurable: true, get: () => scrollHeight },
    scrollTop: { configurable: true, get: () => scrollTop, set: value => { scrollTop = Math.min(value, scrollHeight - viewport.clientHeight); scrollWrites += 1 } },
  })
  const contentObserver = observers.find(observer => observer.targets.includes(content))
  assert.ok(contentObserver)
  // Initialize the observer with the original layout before delivering the race.
  await act(async () => contentObserver.trigger())
  scrollTop = 800
  await act(async () => viewport.dispatchEvent(new dom.window.Event('scroll')))
  scrollHeight = 2600
  scrollTop = 2000
  await act(async () => viewport.dispatchEvent(new dom.window.Event('scroll')))
  scrollWrites = 0
  await act(async () => contentObserver.trigger())
  assert.equal(scrollTop, 2200)
  assert.ok(scrollWrites > 0)

  scrollTop = 600
  await act(async () => viewport.dispatchEvent(new dom.window.Event('scroll')))
  scrollWrites = 0
  scrollHeight = 5000
  await act(async () => contentObserver.trigger())
  assert.equal(scrollTop, 600)
  assert.equal(scrollWrites, 0)

  scrollTop = scrollHeight - viewport.clientHeight
  await act(async () => viewport.dispatchEvent(new dom.window.Event('scroll')))
  scrollHeight = 6200
  await act(async () => contentObserver.trigger())
  assert.equal(scrollTop, 5800)
})

test('process group retains disclosure choice across category change and stream completion', async (t) => {
  const { dom, root } = installDom(t)
  const msg = (parts, streaming) => ({ ...message('turn', 'assistant', parts), streaming })
  const first = msg([{ type: 'reasoning', id: 'reason', text: 'thinking', status: 'streaming' }], true)
  await act(async () => root.render(React.createElement(AgentChatThread, { messages: [first], detail: 'standard' })))
  let groupButton = dom.window.document.querySelector('[data-slot="fx-agent-task-list"] button[aria-expanded]')
  assert.ok(groupButton)
  await act(async () => groupButton.click())
  assert.equal(groupButton.getAttribute('aria-expanded'), 'false')

  const preference = dom.window.document.querySelector('[data-slot="process-auto-collapse"]')
  assert.equal(preference.getAttribute('aria-pressed'), 'false')
  await act(async () => preference.click())
  assert.equal(preference.getAttribute('aria-pressed'), 'true')

  const changed = msg([
    { type: 'reasoning', id: 'reason', text: 'thinking', status: 'streaming' },
    { id: 'tool', type: 'tool-call', toolName: 'read', status: 'running' },
  ], true)
  await act(async () => root.render(React.createElement(AgentChatThread, { messages: [changed], detail: 'standard' })))
  groupButton = dom.window.document.querySelector('[data-slot="fx-agent-task-list"] button[aria-expanded]')
  assert.equal(groupButton.getAttribute('aria-expanded'), 'false')

  const settled = msg([
    { type: 'reasoning', id: 'reason', text: 'thinking', status: 'done' },
    { id: 'tool', type: 'tool-call', toolName: 'read', status: 'completed' },
  ], false)
  await act(async () => root.render(React.createElement(AgentChatThread, { messages: [settled], detail: 'standard' })))
  groupButton = dom.window.document.querySelector('[data-slot="fx-agent-task-list"] button[aria-expanded]')
  assert.equal(groupButton.getAttribute('aria-expanded'), 'false')

  const expanded = msg([
    { type: 'reasoning', id: 'reason', text: 'thinking', status: 'streaming' },
    { id: 'tool', type: 'tool-call', toolName: 'read', status: 'running' },
  ], true)
  await act(async () => root.render(React.createElement(AgentChatThread, { messages: [expanded], detail: 'standard' })))
  groupButton = dom.window.document.querySelector('[data-slot="fx-agent-task-list"] button[aria-expanded]')
  await act(async () => groupButton.click())
  const completedExpanded = msg([
    { type: 'reasoning', id: 'reason', text: 'thinking', status: 'done' },
    { id: 'tool', type: 'tool-call', toolName: 'read', status: 'completed' },
  ], false)
  await act(async () => root.render(React.createElement(AgentChatThread, { messages: [completedExpanded], detail: 'standard' })))
  groupButton = dom.window.document.querySelector('[data-slot="fx-agent-task-list"] button[aria-expanded]')
  assert.equal(groupButton.getAttribute('aria-expanded'), 'true')
})
test('untouched process groups only collapse at settlement when opted in', async (t) => {
  const { dom, root } = installDom(t)
  const groupButton = () => dom.window.document.querySelector('[data-slot="fx-agent-task-list"] button[aria-expanded]')
  const renderTurn = async (id, streaming) => {
    const parts = [{ id: `${id}-read`, type: 'tool-call', toolName: 'read', status: streaming ? 'running' : 'completed' }]
    await act(async () => root.render(React.createElement(AgentChatThread, {
      messages: [{ ...message(id, 'assistant', parts), streaming }],
      detail: 'standard',
    })))
  }
  await renderTurn('default', true)
  assert.equal(groupButton().getAttribute('aria-expanded'), 'true')
  await renderTurn('default', false)
  assert.equal(groupButton().getAttribute('aria-expanded'), 'true')

  await renderTurn('opt-in', true)
  const preference = dom.window.document.querySelector('[data-slot="process-auto-collapse"]')
  await act(async () => preference.click())
  assert.equal(preference.getAttribute('aria-pressed'), 'true')
  assert.equal(groupButton().getAttribute('aria-expanded'), 'true')
  await renderTurn('opt-in', false)
  assert.equal(groupButton().getAttribute('aria-expanded'), 'false')
})

test('prepending restores the visible row, not total height or the previous bottom', () => {
  const before = [message('first', 'assistant', []), message('visible', 'user', [])]
  const after = [message('older', 'user', []), ...before]
  let boundary
  function visit(element) {
    if (!React.isValidElement(element)) return
    if (element.type?.prototype?.getSnapshotBeforeUpdate) boundary = element.type
    React.Children.forEach(element.props.children, visit)
  }
  function Probe() { visit(AgentChatThread({ messages: before })); return null }
  renderToStaticMarkup(React.createElement(Probe))
  let documentTop = 190
  let notified = false
  const row = { getBoundingClientRect: () => ({ top: documentTop - viewport.scrollTop, bottom: documentTop + 70 - viewport.scrollTop }) }
  const viewport = {
    scrollTop: 200,
    getBoundingClientRect: () => ({ top: 0 }),
    querySelectorAll: () => [{ getBoundingClientRect: () => ({ bottom: -10 }) }, row],
    contains: node => node === row,
    dispatchEvent: () => { notified = true },
  }
  const instance = new boundary({ messages: after, viewportRef: { current: viewport } })
  const snapshot = instance.getSnapshotBeforeUpdate({ messages: before })
  documentTop += 470
  instance.componentDidUpdate(null, null, snapshot)
  assert.equal(row.getBoundingClientRect().top, -10)
  assert.ok(notified)
  assert.equal(instance.getSnapshotBeforeUpdate({ messages: after }), null)
  assert.equal(instance.getSnapshotBeforeUpdate({ messages: [message('other', 'user', [])] }), null)
})


test('history control appears only when the host can load, and disables while loading', () => {
  const props = { messages: [], hasMoreBefore: true }
  assert.doesNotMatch(render(props), /加载更早的消息/)
  assert.match(render({ ...props, onLoadBefore() {} }), /加载更早的消息/)
  assert.match(render({ ...props, onLoadBefore() {}, loadingBefore: true }), /<button[^>]*disabled[^>]*>正在加载历史消息/)
})

test('markdown accepts mixed qualified and bare anchor ids without inherited dictionary keys', () => {
  const { MarkdownView } = require('../registry/ui/markdown-view.tsx')
  const citations = Object.fromEntries(['a','b'].map((id,i) => [id, { id, index: i+1, paperTitle: id, state: 'located' }]))
  const html = renderToStaticMarkup(React.createElement(MarkdownView, { source: '[[cite:werden:anchor/a, b, constructor]]', citations }))
  assert.equal(html.match(/data-state-verification="located"/g)?.length, 2)
  assert.match(html, /data-slot="citation"[^>]*data-tone="muted"[^>]*data-citation-state="pending"/)
})

test('empty dock has no pretend voice control', () => {
  const { ResearchMiniComposer } = require('../registry/blocks/agent-ui/research-workbench/research-mini-composer.tsx')
  const html = renderToStaticMarkup(React.createElement(ResearchMiniComposer, {threadOpen:false, onToggleThread() {}}))
  assert.doesNotMatch(html, /research-mini-mic|语音输入/)
})
