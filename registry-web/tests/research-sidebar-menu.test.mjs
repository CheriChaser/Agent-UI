import assert from 'node:assert/strict'
import { createRequire, registerHooks } from 'node:module'
import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import test from 'node:test'
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { JSDOM } from 'jsdom'
import ts from 'typescript'
const require = createRequire(import.meta.url)
registerHooks({ resolve(specifier, context, next) { if (specifier.startsWith('@/registry/')) { const base=fileURLToPath(new URL('../'+specifier.slice(2),import.meta.url)); const p=['.tsx','.ts'].map(e=>base+e).find(existsSync); if(p)return {url:pathToFileURL(p).href,shortCircuit:true} } return next(specifier,context) }, load(url,context,next) { if(url.includes('/registry/')&&/\.tsx?$/.test(url)){ return {source:ts.transpileModule(readFileSync(new URL(url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2022}}).outputText,format:'commonjs',shortCircuit:true} } return next(url,context) } })
function mount(t) {
  const dom = new JSDOM('<div id="root"></div>', { pretendToBeVisual: true })
  const globals = {
    window: dom.window, document: dom.window.document, navigator: dom.window.navigator,
    HTMLElement: dom.window.HTMLElement, Element: dom.window.Element, Node: dom.window.Node,
    NodeFilter: dom.window.NodeFilter, HTMLInputElement: dom.window.HTMLInputElement,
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


test('drawer user menu is inside its sidebar and can open settings', async (t) => {
  const { root, document } = mount(t)
  const { ResearchSidebar } = require('../registry/blocks/agent-ui/research-workbench/research-sidebar.tsx')
  const opened = []
  await act(async () => root.render(React.createElement(ResearchSidebar, {
    collapsed: false, screen: 'home', userName: 'Researcher', topics: [],
    onOpenSettings: tab => opened.push(tab), onScreenChange() {}, onExit() {},
  })))
  const sidebar = document.querySelector('[data-slot="research-sidebar"]')
  await act(async () => sidebar.querySelector('[data-slot="research-sidebar-user-trigger"]').click())
  const settings = sidebar.querySelector('[data-slot="research-user-menu-settings"]')
  assert.ok(Boolean(settings), 'settings is mounted in the sidebar portal')
  await act(async () => settings.click())
  assert.deepEqual(opened, ['workflow'])
})
