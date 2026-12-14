import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { createRequire, registerHooks } from 'node:module'
import { fileURLToPath, pathToFileURL } from 'node:url'
import test from 'node:test'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import ts from 'typescript'

// Load the shipped TSX, including relative workbench files, without generating a second application.
const require = createRequire(import.meta.url)
registerHooks({
  resolve(specifier, context, next) {
    const base = specifier.startsWith('@/registry/')
      ? new URL('../' + specifier.slice(2), import.meta.url)
      : specifier.startsWith('.') && context.parentURL?.includes('/registry/')
        ? new URL(specifier, context.parentURL)
        : undefined
    if (base) {
      const path = ['.tsx', '.ts'].map(ext => fileURLToPath(base) + ext).find(existsSync)
      if (path) return { url: pathToFileURL(path).href, shortCircuit: true }
    }
    return next(specifier, context)
  },
  load(url, context, next) {
    if (url.includes('/registry/') && /\.tsx?$/.test(url)) {
      const source = ts.transpileModule(readFileSync(new URL(url), 'utf8'), {
        fileName: fileURLToPath(url),
        compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022 },
      }).outputText
      return { source, format: 'commonjs', shortCircuit: true }
    }
    return next(url, context)
  },
})
const { createElement: h } = React
const render = (component, props) => renderToStaticMarkup(h(component, props))
const { StageTabs, RichText, ProseBlock } = require('@/registry/blocks/agent-ui/research-workbench/research-reading')
const { RecordBar, RecordBody } = require('@/registry/blocks/agent-ui/research-workbench/research-surface')
const { SheetPreview } = require('@/registry/blocks/agent-ui/research-workbench/document-sheet')
const { MarkdownView, readMarkdownSelection } = require('@/registry/ui/markdown-view')
const { ApprovalPanel } = require('@/registry/ui/approval-panel')
const { ComposerPanel, electComposerTakeover } = require('@/registry/blocks/agent-ui/composer-panel')
const { ResearchDetail } = require('@/registry/blocks/agent-ui/research-workbench/research-detail')
const { ResearchWorkbench } = require('@/registry/blocks/agent-ui/research-workbench/research-workbench')

const options = [{ id: 'plan', label: '方案' }, { id: 'runs', label: '运行记录' }]
const tab = { id: 'reading', kind: 'read', address: 'werden:experiment/e', title: '重复测量' }
const detail = {
  open: true, mode: 'side', tabs: [tab], guides: [],
  renderActiveHeader: () => '旧标题', renderBody: () => '旧外部正文',
}

test('a single header and version trigger, only the current tab controls the reusable panel', () => {
  const heading = { type: '实验', title: '同一研究对象的长标题', actions: '提问', status: '共享只读' }
  const nav = h(StageTabs, { panelId: 'read', label: '实验内容', value: 'runs', options, onChange() {} })
  const html = render(RecordBar, { heading, aside: h('button', {}, '当前稿'), children: nav })
    + render(RecordBody, { panelId: 'read', children: '记录' })
  assert.equal(html.match(/当前稿/g)?.length, 1)
  assert.equal(html.match(/提问/g)?.length, 1)
  assert.match(html, /共享只读/)
  assert.equal(html.match(/aria-controls="read"/g)?.length, 1)
  assert.match(html, /id="read-tab" aria-controls="read" aria-selected="true" tabindex="0"/)
  assert.match(html, /id="read" role="tabpanel" aria-labelledby="read-tab"/)
  assert.doesNotMatch(html, /-mb-px/)
  const single = render(RecordBar, { heading, children: null, aside: '历史稿 1' })
  assert.match(single, /历史稿 1/)
  assert.doesNotMatch(single, /tablist|row-start-2/)
})

test('only a non-null external renderer takes over the header; built-ins, ghosts and legacy callers keep precedence', () => {
  const html = render(ResearchDetail, { ...detail, renderEmbeddedBody: () => '内嵌正文' })
  assert.match(html, /内嵌正文/)
  assert.doesNotMatch(html, /旧标题|旧外部正文/)
  assert.match(html, /data-slot="research-detail-body"[^>]+overflow-hidden/)
  for (const renderEmbeddedBody of [undefined, () => undefined, () => null]) {
    const legacy = render(ResearchDetail, { ...detail, renderEmbeddedBody })
    assert.match(legacy, /旧标题旧外部正文/)
  }
  for (const builtin of [{ ...tab, kind: 'file' }, { ...tab, ghost: { topicId: 'other', topicTitle: '来源' } }]) {
    const body = render(ResearchDetail, { ...detail, tabs: [builtin], renderEmbeddedBody: () => assert.fail('must not be called'), renderGhostPreview: () => '来源预览' })
    assert.match(body, /旧标题/)
    assert.doesNotMatch(body, /旧外部正文/)
  }
})

test('overlay and temporary full width have one meaningful return action, normal full width keeps the original controls', () => {
  const overlay = render(ResearchDetail, { ...detail, forceOverlay: true, narrowBackLabel: '返回画布' })
  assert.match(overlay, /data-layout="overlay"/)
  assert.match(overlay, /aria-label="返回画布"/)
  assert.doesNotMatch(overlay, /占满舞台|恢复一半宽度|收起详情栏/)
  const temporary = render(ResearchDetail, { ...detail, mode: 'full', detailReturn: { label: '返回看图', onReturn() {} }, renderEmbeddedBody: () => '工作室' })
  assert.match(temporary, /aria-label="返回看图"/)
  assert.doesNotMatch(temporary, /恢复一半宽度/)
  assert.match(render(ResearchDetail, { ...detail, mode: 'full' }), /恢复一半宽度/)
})

test('a covered workbench keeps the main view mounted but inert, a single dock and a scope-matched action', () => {
  const props = {
    screen: 'stream', detailOpen: true, detailMode: 'full', detailTabs: [tab], activeTopicId: 't',
    composer: '输入舱', thread: '会话', onAskWithReference() {},
    graphNodes: [{ id: 'e', topicId: 't', kind: 'experiment', title: tab.title, state: 'idle', x: 0, y: 0 }],
    renderEmbeddedDetail: (_, { actions }) => h(RecordBar, { heading: { type: '实验', title: tab.title, actions } }),
  }
  const html = render(ResearchWorkbench, props)
  assert.equal(html.match(/data-slot="research-dock-composer"/g)?.length, 1)
  assert.match(html, /data-slot="research-main-column" inert=""/)
  assert.equal(html.match(/aria-label="围绕此对象提问"/g)?.length, 1)
  assert.doesNotMatch(render(ResearchWorkbench, { ...props, activeTopicId: 'other' }), /围绕此对象提问/)
  assert.doesNotMatch(render(ResearchWorkbench, { ...props, onAskWithReference: undefined }), /围绕此对象提问/)
})

test('no inferred column metadata, declared duplicate headers remain keyboard buttons, row numbers stay outside the data', () => {
  const props = { title: '取样', text: '温度,温度,\n"两行\n样本",21,22', delimiter: ',', onColumnInspect() {} }
  const plain = render(SheetPreview, props)
  assert.doesNotMatch(plain, /sheet-row-number|sheet-column-inspect|scope="col"/)
  const sample = render(SheetPreview, { ...props, headerMode: 'first-row', stickyRowNumbers: true })
  assert.equal(sample.match(/data-slot="sheet-column-inspect"/g)?.length, 3)
  assert.equal(sample.match(/data-slot="sheet-row-number"/g)?.length, 2)
  assert.match(sample, /查看第 2 列说明：温度/)
  assert.match(sample, /查看第 3 列说明"/)
  assert.match(sample, /scope="row"[^>]+>2<\/th>/)
  assert.match(sample, /两行\n样本/)
  assert.doesNotMatch(render(SheetPreview, { ...props, onColumnInspect: undefined, headerMode: 'first-row' }), /sheet-column-inspect/)
})

const citations = { a: { id: 'a', index: 1, paperTitle: '手册', state: 'located' }, b: { id: 'b', index: 2, paperTitle: '原始记录', state: 'unverified' } }

test('reading citations number by first appearance and keep place in the accessible name', () => {
  const cites = {
    heat: { id: 'heat', shortName: 'Zhang 2021', line: 86, page: 4, address: 'werden:paper/a', state: 'located', quote: '热流下降' },
    wang: { id: 'wang', shortName: 'Wang 2019', address: 'werden:paper/b', state: 'unverified' },
  }
  const html = render(RichText, { text: '甲[[cite:heat]]乙[[cite:wang]]甲又[[cite:heat]]', cites, onOpen() {} })
  assert.equal(html.match(/>\[1 · P\.4\]</g)?.length, 2)
  assert.equal(html.match(/>\[2\]</g)?.length, 1)
  assert.match(html, /aria-label="文献引用 \[1 · P\.4\]：Zhang 2021（原文已定位，Zhang 2021 · 第 4 页 · 第 86 行）"/)
  assert.match(html, /aria-label="文献引用 \[2\]：Wang 2019（待核实原文）"/)
  const prose = render(ProseBlock, { paragraphs: ['甲[[cite:heat]]', '乙[[cite:wang]]'], cites, onOpen() {} })
  assert.equal(prose.match(/>\[1 · P\.4\]</g)?.length, 1)
  assert.equal(prose.match(/>\[2\]</g)?.length, 1)
})

test('inline mode excludes math, fenced and inline code and link labels, with a distinct badge per occurrence', () => {
  const source = '首处[[cite:a,werden:anchor/b]]。\n\n同一引文[[cite:a]]。\n\n`[[cite:a]]` [注[[cite:b]]](https://example.org) $[[cite:a]]$\n\n```text\n[[cite:a]]\n```'
  const inline = render(MarkdownView, { source, citations, renderCitationDetail: () => assert.fail('closed by default') })
  assert.equal(inline.match(/data-slot="citation"/g)?.length, 3)
  assert.equal(inline.match(/aria-expanded="false"/g)?.length, 3)
  assert.match(inline, /注\[\[cite:b\]\]<\/a>/)
  assert.doesNotMatch(inline, /markdown-citation-detail/)
  const legacy = render(MarkdownView, { source: '正文[[cite:a]]。', citations, onOpenCitation() {} })
  assert.match(legacy, /data-slot="citation"/)
  assert.doesNotMatch(legacy, /markdown-reading-block|data-md-source-start/)
})

test('restoring a controlled disclosure targets the right occurrence only, immediately after its text block', () => {
  const source = '第一次[[cite:a,b]]。\n\n第二次[[cite:a]]。\n\n后续正文'
  const props = { source, citations, renderCitationDetail: (item, at) => `原文 ${item.id} ${at.occurrence}` }
  const html = render(MarkdownView, { ...props, expandedCitation: 2 })
  assert.equal(html.match(/aria-expanded="true"/g)?.length, 1)
  assert.equal(html.match(/data-slot="markdown-citation-detail"/g)?.length, 1)
  assert.ok(html.indexOf('第二次') < html.indexOf('原文 a 2'))
  assert.ok(html.indexOf('原文 a 2') < html.indexOf('后续正文'))
  const id = html.match(/aria-controls="([^"]+)"/)?.[1]
  assert.ok(id && html.includes(`<aside id="${id}"`))
  assert.doesNotMatch(render(MarkdownView, { ...props, expandedCitation: null }), /markdown-citation-detail/)
})

test('literal source offsets follow CRLF, surrogate pairs, formulas and repeated phrases; no selection mapping in editor', () => {
  const source = '标题\r\n\r\n重复📝 $x+y$ 重复📝[[cite:a]]尾部\r\n同段第二行\r\n第三行\r\n\r\n重复📝\n\n`代码` [超链接](https://example.org)'
  const html = render(MarkdownView, { source, citations, onTextSelection() {} })
  const positions = [...html.matchAll(/data-md-source-start="(\d+)">([^<]+)<\/span>/g)]
  assert.ok(positions.length >= 5)
  for (const [, offset, text] of positions) assert.equal(source.slice(+offset, +offset + text.length), text)
  assert.ok(positions.some(([, offset]) => Number(offset) === source.lastIndexOf('重复📝')))
  assert.ok(positions.some(([, offset]) => Number(offset) === source.indexOf('尾部')))
  assert.ok(positions.some(([, offset]) => Number(offset) === source.indexOf('同段第二行')))
  assert.ok(positions.some(([, offset]) => Number(offset) === source.indexOf('第三行')))
  assert.ok(!positions.some(([, , text]) => /超链接|代码|x\+y/.test(text)))
  assert.doesNotMatch(render(MarkdownView, { source, sourceToggle: true, onTextSelection() {} }), /data-md-source-start/)
  const marked = '前缘 ==热流== 下降。'
  const highlighted = render(MarkdownView, { source: marked, onTextSelection() {} })
  const spans = [...highlighted.matchAll(/data-md-source-start="(\d+)">([^<]*)<\/span>/g)]
  assert.ok(spans.length >= 2)
  for (const [, offset, text] of spans) assert.equal(marked.slice(+offset, +offset + text.length), text)
  assert.ok(spans.some(([, offset, text]) => text === '热流' && Number(offset) === marked.indexOf('热流')))
  assert.ok(spans.some(([, offset, text]) => text.includes('前缘') && Number(offset) === 0))
})

test('selection reads the original bounded range, not the first equal string or a neighboring block', () => {
  const source = '重复📝\n\n重复📝'
  const node = { nodeType: 3, TEXT_NODE: 3 }
  const range = { startContainer: node, endContainer: node, startOffset: 0, endOffset: 4, toString: () => '重复📝' }
  const root = { contains: n => n === node, ownerDocument: { getSelection: () => ({ rangeCount: 1, getRangeAt: () => range }) } }
  node.parentElement = { closest: () => root, childNodes: [node], dataset: { mdSourceStart: '6' } }
  assert.deepEqual(readMarkdownSelection(root, source), { start: 6, end: 10, quote: '重复📝' })
  assert.equal(readMarkdownSelection(root, '旧文已替换'), null)
  range.endContainer = {}
  assert.equal(readMarkdownSelection(root, source), null)
  range.endContainer = node
  range.endOffset = 3
  range.toString = () => source.slice(6, 9)
  assert.equal(readMarkdownSelection(root, source), null)
})

test('a one-off confirmation never grants session permission, including while pending; default tools retain their choices', () => {
  const takeover = { type: 'approval', title: '版本差异', summary: '检查变更', waitingLabel: '待本人确认', confirmLabel: '确认变更', allowSession: true }
  const tool = { type: 'approval', title: '工具请求', summary: '运行', precedence: 2 }
  assert.equal(electComposerTakeover([tool, takeover]), tool)
  const defaults = render(ApprovalPanel, tool)
  assert.match(defaults, /允许一次/)
  assert.match(defaults, /本会话始终允许/)
  const html = render(ComposerPanel, { takeover })
  assert.match(html, /待本人确认/)
  assert.match(html, /确认变更/)
  assert.doesNotMatch(html, /本会话始终允许/)
  const pending = render(ApprovalPanel, { ...takeover, pending: true })
  assert.equal(pending.match(/disabled=""/g)?.length, 2)
  assert.match(pending, /aria-busy="true"/)
  assert.match(pending, /正在提交/)
})
