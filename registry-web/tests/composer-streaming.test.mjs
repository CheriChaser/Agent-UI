import assert from 'node:assert/strict'
import { createRequire, registerHooks } from 'node:module'
import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import test from 'node:test'
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { JSDOM } from 'jsdom'
import { renderToStaticMarkup } from 'react-dom/server'
import ts from 'typescript'
const require = createRequire(import.meta.url)
registerHooks({ resolve(specifier, context, next) { if (specifier.startsWith('@/registry/')) { const base=fileURLToPath(new URL('../'+specifier.slice(2),import.meta.url)); const p=['.tsx','.ts'].map(e=>base+e).find(existsSync); if(p)return {url:pathToFileURL(p).href,shortCircuit:true} } return next(specifier,context) }, load(url,context,next) { if(url.includes('/registry/')&&/\.tsx?$/.test(url)){ return {source:ts.transpileModule(readFileSync(new URL(url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2022}}).outputText,format:'commonjs',shortCircuit:true} } return next(url,context) } })
const { ComposerPanel } = require('../registry/blocks/agent-ui/composer-panel.tsx')
const render = props => renderToStaticMarkup(React.createElement(ComposerPanel, { defaultValue:'queue this', ...props }))
test('streaming can opt into submit while retaining stop control', () => {
  const normal = render({ status:'streaming', onStop(){} })
  assert.match(normal, /停止生成/)
  assert.doesNotMatch(normal, /aria-label="发送消息"/)
  const steering = render({ status:'streaming', allowSubmitWhileStreaming:true, onStop(){} })
  assert.match(steering, /aria-label="发送消息"/)
  assert.match(steering, /停止生成/)
})
test('streaming defaults to the existing send lock', () => {
  assert.doesNotMatch(render({ status:'streaming' }), /aria-label="发送消息"/)
})

function mount(t) {
  const dom = new JSDOM('<div id="root"></div>', { pretendToBeVisual: true })
  const globals = {
    window: dom.window, document: dom.window.document, navigator: dom.window.navigator,
    HTMLElement: dom.window.HTMLElement, Element: dom.window.Element, Node: dom.window.Node,
    CustomEvent: dom.window.CustomEvent, getComputedStyle: dom.window.getComputedStyle.bind(dom.window),
    requestAnimationFrame: dom.window.requestAnimationFrame.bind(dom.window),
    cancelAnimationFrame: dom.window.cancelAnimationFrame.bind(dom.window),
    IS_REACT_ACT_ENVIRONMENT: true,
  }
  const previous = Object.entries(globals).map(([key, value]) => {
    const descriptor = Object.getOwnPropertyDescriptor(globalThis, key)
    Object.defineProperty(globalThis, key, { configurable: true, writable: true, value })
    return [key, descriptor]
  })
  const root = createRoot(dom.window.document.getElementById('root'))
  t.after(async () => {
    await act(async () => root.unmount())
    dom.window.close()
    for (const [key, descriptor] of previous) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor)
      else delete globalThis[key]
    }
  })
  return { root, document: dom.window.document }
}

test('composer shows two todo rows and expands the remainder without losing updated items', async (t) => {
  const { root, document } = mount(t)
  const todos = ['Draft', 'Review', 'Publish', 'Archive'].map((label, index) => ({ id: String(index), label, status: 'pending' }))
  const update = items => act(async () => root.render(React.createElement(ComposerPanel, { todos: items })))
  const strip = () => document.querySelector('[data-slot="todo-strip"]')
  await update(todos)
  const toggle = strip().querySelector('button')
  assert.equal(strip().querySelectorAll('li').length, 2)
  assert.equal(toggle.getAttribute('aria-expanded'), 'false')
  assert.equal(strip().querySelector('ul').id, toggle.getAttribute('aria-controls'))
  await act(async () => toggle.click())
  assert.equal(toggle.getAttribute('aria-expanded'), 'true')
  await update([...todos, { id: 'new', label: 'New task', status: 'active' }])
  assert.equal(strip().querySelectorAll('li').length, 5)
  await act(async () => toggle.click())
  assert.equal(strip().querySelectorAll('li').length, 2)
})

test('context precedes the microphone and microphone activation explains availability', async (t) => {
  const { root, document } = mount(t)
  await act(async () => root.render(React.createElement(ComposerPanel, { conversation: true, contextPercent: 40 })))
  const mic = document.querySelector('button[aria-label="语音输入尚未接入"]')
  const context = document.querySelector('button[aria-label="上下文占用 40%"]')
  assert.ok(mic && context)
  assert.ok(context.compareDocumentPosition(mic) & 4)
  await act(async () => mic.click())
  assert.match(document.body.textContent, /语音输入尚未接入，请使用键盘输入/)
  assert.equal(mic.hasAttribute('aria-pressed'), false)
  assert.ok(mic.querySelector('.lucide-mic'))
})

test('compact toolbar triggers retain names and container-responsive captions', () => {
  const html = render({ knowledge: { state: 'off' } })
  assert.match(html, /aria-label="执行权限 [^"]+"/)
  assert.match(html, /aria-label="领域知识 · 关"/)
  assert.ok((html.match(/@max-\[520px\]\/composer:hidden/g) ?? []).length >= 3)
})

test('tool card renders readable title before preserved path and query', async (t) => {
  const { root, document } = mount(t)
  const { ToolCallCard } = require('../registry/ui/tool-call-card.tsx')
  await act(async () => root.render(React.createElement(ToolCallCard, {
    toolName: 'grep', title: 'Find usage in notes', status: 'completed', filePath: 'notes.md', searchQuery: 'usage',
  })))
  const title = document.querySelector('[data-slot="tool-call-summary"]')
  const detail = document.querySelector('[data-slot="tool-call-detail"]')
  assert.equal(title.textContent, 'Find usage in notes')
  assert.equal(detail.textContent, 'notes.md · usage')
  assert.ok(title.compareDocumentPosition(detail) & 4)
})
