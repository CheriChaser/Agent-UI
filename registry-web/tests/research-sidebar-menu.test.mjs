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
registerHooks({
  resolve(specifier, context, next) {
    const base = specifier.startsWith('@/registry/')
      ? new URL('../' + specifier.slice(2), import.meta.url)
      : (specifier.startsWith('./') || specifier.startsWith('../')) && context.parentURL?.includes('/registry/')
        ? new URL(specifier, context.parentURL)
        : null
    if (base) {
      const p = ['.tsx', '.ts'].map(e => fileURLToPath(new URL(base.href + e))).find(existsSync)
      if (p) return { url: pathToFileURL(p).href, shortCircuit: true }
    }
    return next(specifier, context)
  },
  load(url, context, next) {
    if (url.includes('/registry/') && /\.tsx?$/.test(url)) {
      return {
        source: ts.transpileModule(readFileSync(new URL(url), 'utf8'), {
          compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022 },
        }).outputText,
        format: 'commonjs',
        shortCircuit: true,
      }
    }
    return next(url, context)
  },
})
function mount(t) {
  const dom = new JSDOM('<div id="root"></div>', { pretendToBeVisual: true })
  const globals = {
    window: dom.window, document: dom.window.document, navigator: dom.window.navigator,
    HTMLElement: dom.window.HTMLElement, Element: dom.window.Element, Node: dom.window.Node,
    NodeFilter: dom.window.NodeFilter, HTMLInputElement: dom.window.HTMLInputElement,
    CustomEvent: dom.window.CustomEvent, MutationObserver: dom.window.MutationObserver,
    ResizeObserver: class { observe() {} unobserve() {} disconnect() {} },
    getComputedStyle: dom.window.getComputedStyle.bind(dom.window),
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

test('compact single-row user bar opens upward popover menu and can open settings', async (t) => {
  const { root, document } = mount(t)
  const { ResearchSidebar } = require('../registry/blocks/agent-ui/research-workbench/research-sidebar.tsx')
  const opened = []
  await act(async () => root.render(React.createElement(ResearchSidebar, {
    collapsed: false, screen: 'home', userName: 'Researcher', topics: [],
    onOpenSettings: tab => opened.push(tab), onScreenChange() {}, onExit() {},
  })))
  const sidebar = document.querySelector('[data-slot="research-sidebar"]')
  const trigger = sidebar.querySelector('[data-slot="research-sidebar-user-trigger"]')
  assert.ok(Boolean(trigger), 'compact single-row user trigger is rendered in footer')
  assert.equal(
    document.querySelector('[data-slot="research-user-menu"]'),
    null,
    'user popover stays closed until clicked so sidebar keeps vertical breathing room'
  )
  await act(async () => trigger.click())
  const menu = document.querySelector('[data-slot="research-user-menu"]')
  assert.ok(Boolean(menu), 'clicking user trigger opens upward popover menu')
  const settings = menu.querySelector('[data-slot="research-user-menu-settings"]')
  assert.ok(Boolean(settings), 'settings action is exposed inside popover')
  await act(async () => settings.click())
  assert.deepEqual(opened, ['workflow'])

  const navItems = [...sidebar.querySelectorAll('[data-slot="research-sidebar-item"]')]
  assert.equal(navItems.length, 4)
  for (const item of navItems) {
    assert.ok(item.querySelector(':scope > svg'), 'nav icon renders directly without a gray wrapper box')
  }
})

test('SessionList renders AgentMark logos for agent brands and client fallbacks', async (t) => {
  const { root, document } = mount(t)
  const { SessionList } = require('../registry/blocks/session/session-list.tsx')
  const selected = []
  await act(async () => root.render(React.createElement(SessionList, {
    label: '最近会话',
    onSelect: id => selected.push(id),
    items: [
      {
        id: 's1',
        title: '重构配额窗口聚合逻辑',
        status: 'running',
        agent: 'claude',
        project: 'ShadcnUI',
        dayKey: '2026-12-11',
        dayLabel: '今天',
        tokens: 12000,
        cost: 1.2,
      },
      {
        id: 's2',
        title: '排查缓存命中率',
        status: 'idle',
        client: 'Codex',
        project: 'infra',
        dayKey: '2026-12-11',
        dayLabel: '今天',
        tokens: null,
        cost: null,
      },
    ],
  })))
  const marks = [...document.querySelectorAll('[data-slot="agent-mark"]')]
  assert.equal(marks.length, 2, 'renders AgentMark for both explicit agent and matched client')
  assert.equal(marks[0].getAttribute('data-brand'), 'claude')
  assert.equal(marks[1].getAttribute('data-brand'), 'codex')
  const rows = [...document.querySelectorAll('[data-slot="block-session-list-row"]')]
  await act(async () => rows[0].click())
  assert.deepEqual(selected, ['s1'])
})

test('ResearchHome replaces session history with SessionList and opens clicked sessions', async (t) => {
  const { root, document } = mount(t)
  const { ResearchHome } = require('../registry/blocks/agent-ui/research-workbench/research-home.tsx')
  const openedTopics = []
  const openedSessions = []
  await act(async () => root.render(React.createElement(ResearchHome, {
    userName: '陈予安',
    agentName: '小准 · 课题总控',
    composer: React.createElement('div', null, 'composer'),
    quickActions: [],
    inspirations: [],
    agents: [
      { id: 'werden-ideation', name: '选题', role: '科研构想', kind: 'specialist', tone: 3, description: '' },
      { id: 'werden-literature', name: '文献', role: '文献情报', kind: 'specialist', tone: 2, description: '' },
    ],
    topics: [
      {
        id: 'topic-aero',
        title: '临近空间乘波体前缘',
        summary: '',
        nodes: [],
        sessions: [
          { id: 'sess-idea-1', title: '钝化半径和热流的关系', updatedLabel: '今天 09:40', agentId: 'werden-ideation', running: true },
          { id: 'sess-survey-1', title: '乘波体前缘该不该钝化', updatedLabel: '昨天', agentId: 'werden-literature' },
        ],
      },
    ],
    onQuickPrompt() {},
    onTopicChange: id => openedTopics.push(id),
    onOpenSession: id => openedSessions.push(id),
  })))
  const recent = document.querySelector('[data-slot="research-home-recent"]')
  const list = recent.querySelector('[data-slot="block-session-list"]')
  assert.ok(Boolean(list), 'ResearchHome uses block-session-list for session history')
  const rows = [...list.querySelectorAll('[data-slot="block-session-list-row"]')]
  assert.equal(rows.length, 2)
  const agentBadges = [...list.querySelectorAll('[data-slot="block-session-list-agent"]')]
  assert.equal(agentBadges.length, 2)
  assert.match(agentBadges[0].textContent, /选题/)
  assert.match(agentBadges[1].textContent, /文献/)
  await act(async () => rows[0].click())
  assert.deepEqual(openedTopics, ['topic-aero'])
  assert.deepEqual(openedSessions, ['sess-idea-1'])
})

test('ResearchWorkbench renders full-width topbar with brand, view pill, toggles, window controls, sidebar topics, and hides sidebar completely on collapse', async (t) => {
  const { root, document } = mount(t)
  const { ResearchWorkbench } = require('../registry/blocks/agent-ui/research-workbench/research-workbench.tsx')
  const switchedTopics = []
  await act(async () => root.render(React.createElement(ResearchWorkbench, {
    userName: '陈予安',
    composer: React.createElement('div', null, 'composer'),
    topics: [
      { id: 't1', title: '临近空间乘波体前缘', summary: '', nodes: [], sessions: [] },
      { id: 't2', title: '热流试验数据复核', summary: '', nodes: [], sessions: [] },
    ],
    activeTopicId: 't1',
    onTopicChange: id => switchedTopics.push(id),
  })))

  const topbar = document.querySelector('[data-slot="research-topbar"]')
  assert.ok(Boolean(topbar), 'full-width topbar is rendered')
  const brand = topbar.querySelector('[data-slot="research-topbar-brand"]')
  assert.ok(Boolean(brand), 'topbar renders brand logo')
  assert.ok(Boolean(brand.querySelector('[data-slot="werden-logo"]')), 'topbar renders official Werden Science Flow SVG logo')
  assert.match(brand.textContent, /Werden Science/, 'topbar brand label is Werden Science')
  assert.ok(Boolean(topbar.querySelector('[data-slot="research-view-pill"]')), 'topbar renders view pill')
  assert.ok(Boolean(topbar.querySelector('[data-slot="research-topbar-detail"]')), 'topbar renders right detail toggle')
  assert.ok(Boolean(topbar.querySelector('[data-slot="research-window-minimize"]')), 'topbar renders minimize')
  assert.ok(Boolean(topbar.querySelector('[data-slot="research-window-maximize"]')), 'topbar renders maximize')
  assert.ok(Boolean(topbar.querySelector('[data-slot="research-window-close"]')), 'topbar renders close')

  const topicButtons = [...document.querySelectorAll('[data-slot="research-sidebar-topic-item"]')]
  assert.equal(topicButtons.length, 2, 'topics live in left sidebar below nav entries')
  await act(async () => topicButtons[1].click())
  assert.deepEqual(switchedTopics, ['t2'])

  const leftToggle = topbar.querySelector('[data-slot="research-topbar-sidebar-toggle"]')
  assert.ok(Boolean(leftToggle), 'topbar renders left sidebar toggle')
  await act(async () => leftToggle.click())
  assert.equal(document.querySelector('[data-slot="research-sidebar"]'), null, 'collapsing hides left sidebar completely')
  await act(async () => leftToggle.click())
  assert.ok(Boolean(document.querySelector('[data-slot="research-sidebar"]')), 'expanding restores left sidebar')
})
