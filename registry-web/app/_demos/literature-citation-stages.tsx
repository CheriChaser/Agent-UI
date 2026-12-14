"use client"

import * as React from "react"

import {
  describeReferences,
  numberingOf,
  type CitationDetail,
  type CitationResolution,
} from "@/registry/lib/citation-marks"
import { CitationPassage } from "@/registry/ui/citation-mark"
import { CitationHoverFrame } from "./studio-ports.demo"
import {
  PaperHoverCard,
  usePaperHoverDisclosure,
  type PaperHoverDetail,
} from "@/registry/ui/paper-hover-card"
import { PaperTable, type PaperTableItem } from "@/registry/ui/paper-table"
import { ReferenceList, type ReferenceListItem } from "@/registry/ui/reference-list"
import { SelectionFloat } from "@/registry/ui/selection-float"
import type { SingleComponentItem } from "./types"

const PASSAGE =
  "钝化后驻点热流下降 [[paper:anderson-2024|2024]]。库里已经没有 [[paper:ghost-2021|2021]]。未入库 [@doi:10.2514/1.J062100]。"

const ANDERSON: CitationDetail = {
  title: "Waverider leading-edge heating and L/D trade-off",
  authors: ["Anderson", "Li"],
  journal: "AIAA Journal",
  year: 2024,
  doi: "10.2514/1.J062100",
}

const RESOLUTIONS = new Map<string, CitationResolution>([
  ["paper:anderson-2024", { state: "ready", detail: ANDERSON }],
  ["paper:ghost-2021", { state: "invalid-source", reason: "not-found" }],
])

const HOVER_DETAIL: PaperHoverDetail = {
  title: "Waverider leading-edge heating and L/D trade-off",
  authors: "Anderson, Li",
  meta: "AIAA Journal · 2024",
  abstract:
    "前缘半径从 0.5 mm 增至 2.0 mm 时，驻点热流下降，升阻比损失需要和发汗冷却分开核对。",
}

const CITATION_TEXT = "Anderson, Li. Waverider leading-edge heating and L/D trade-off. AIAA Journal, 2024. DOI: 10.2514/1.J062100"

function CitationMarkStage() {
  const [opened, setOpened] = React.useState("")
  const numbering = numberingOf([PASSAGE])
  return (
    <div className="w-full text-left text-sm leading-relaxed">
      <CitationPassage
        text={PASSAGE}
        numbering={numbering}
        resolutions={RESOLUTIONS}
        onOpen={(ref) => setOpened(ref.value)}
      />
      {opened !== "" ? (
        <p className="mt-2 text-xs text-muted-foreground">已打开论文 {opened}</p>
      ) : (
        <p className="mt-2 text-xs text-muted-foreground">悬停编号查看题录。失效来源不会给出打开。</p>
      )}
    </div>
  )
}

function ReferenceListStage() {
  const [jumped, setJumped] = React.useState("")
  const [rows, setRows] = React.useState<ReferenceListItem[]>(() => {
    const described = describeReferences(
      [
        { key: "paper:anderson-2024", index: 1, kind: "paper", value: "anderson-2024", year: "2024" },
        { key: "paper:ghost-2021", index: 2, kind: "paper", value: "ghost-2021", year: "2021" },
        { key: "doi:10.2514/1.J062100", index: 3, kind: "doi", value: "10.2514/1.J062100" },
      ],
      RESOLUTIONS,
    )
    return described.map((row) => ({ ...row }))
  })

  return (
    <div className="w-full text-left">
      <ReferenceList
        items={rows}
        onJump={setJumped}
        onOpen={(item) => setJumped(item.value)}
        onImport={(item) => {
          setRows((current) => current.map((row) => (
            row.key === item.key ? { ...row, importState: { status: "importing" } } : row
          )))
          window.setTimeout(() => {
            setRows((current) => current.map((row) => (
              row.key === item.key
                ? { ...row, importState: { status: "failed", error: "文献库暂时没有这条 DOI" } }
                : row
            )))
          }, 400)
        }}
      />
      {jumped !== "" ? <p className="mt-2 text-xs text-muted-foreground">定位到 {jumped}</p> : null}
    </div>
  )
}

function PaperHoverStage() {
  const hover = usePaperHoverDisclosure()
  const [note, setNote] = React.useState("悬停「Anderson 2024」")
  return (
    <div className="flex w-full flex-col items-center gap-2 text-center">
      <button
        type="button"
        className="rounded-md bg-primary/15 px-2 py-1 text-xs font-medium text-primary outline-none focus-visible:ring-2 focus-visible:ring-ring"
        {...hover.triggerProps}
      >
        Anderson 2024
      </button>
      <p className="text-xs text-muted-foreground">{note}</p>
      {hover.anchor ? (
        <PaperHoverCard
          contentRef={hover.cardRef}
          state="known"
          detail={HOVER_DETAIL}
          anchor={hover.anchor}
          citationText={CITATION_TEXT}
          onOpen={() => setNote("已打开详情")}
          onPointerEnter={hover.cancelHide}
          onPointerLeave={hover.scheduleHide}
          onDismiss={hover.dismiss}
        />
      ) : null}
    </div>
  )
}

function SelectionFloatStage() {
  const paragraph = React.useRef<HTMLParagraphElement | null>(null)
  const [anchor, setAnchor] = React.useState<{ left: number; top: number; bottom: number; text: string } | null>(null)
  const [cited, setCited] = React.useState("")

  const sync = () => {
    const selection = window.getSelection()
    const node = paragraph.current
    if (selection === null || selection.isCollapsed || selection.rangeCount === 0 || node === null) {
      setAnchor(null)
      return
    }
    const range = selection.getRangeAt(0)
    if (!node.contains(range.commonAncestorContainer)) {
      setAnchor(null)
      return
    }
    const rect = range.getBoundingClientRect()
    const text = selection.toString().trim()
    if (rect.width === 0 || text === "") {
      setAnchor(null)
      return
    }
    setAnchor({ left: rect.left + rect.width / 2, top: rect.top, bottom: rect.bottom, text })
  }

  return (
    <div className="w-full text-left" onMouseUp={sync} onKeyUp={sync}>
      <p ref={paragraph} className="text-sm leading-relaxed">
        前缘半径从 0.5 mm 增至 2.0 mm 后，驻点热流下降，升阻比损失需要单独核对。
      </p>
      <p className="mt-2 text-xs text-muted-foreground">
        {cited === "" ? "选中一句，再点引用到对话。" : `已引用：${cited}`}
      </p>
      {anchor ? (
        <SelectionFloat
          left={anchor.left}
          top={anchor.top}
          bottom={anchor.bottom}
          onSelect={() => {
            setCited(anchor.text)
            setAnchor(null)
            window.getSelection()?.removeAllRanges()
          }}
        />
      ) : null}
    </div>
  )
}

const PAPER_ROWS: PaperTableItem[] = [
  {
    id: "anderson-2024",
    title: "Waverider leading-edge heating and L/D trade-off",
    authors: "Anderson, J.; Li, M.",
    journal: "AIAA Journal",
    year: 2024,
    citedBy: 18,
    fullText: "md",
    hasPdf: true,
    hasMd: true,
    jcr: "Q1",
  },
  {
    id: "scan-2019",
    title: "Blunted waveriders at Mach 6",
    authors: "Wang, H.; Zhou, Q.",
    journal: "Acta Astronautica",
    year: 2019,
    citedBy: 4,
    fullText: "pdf",
    hasPdf: true,
  },
  {
    id: "ghost-2021",
    title: "Infrared thermography in hypersonic tunnels",
    authors: "Chen, L.",
    journal: "Exp. Fluids",
    year: 2021,
    citedBy: null,
    fullText: "none",
  },
]

function PaperTableStage() {
  const [note, setNote] = React.useState("单击打开解析稿，双击打开 PDF。待补全文的行可以获取全文。")
  return (
    <div className="w-full text-left">
      <PaperTable
        items={PAPER_ROWS}
        onSelect={(item) => setNote(`解析稿：${item.title}`)}
        onOpenPdf={(item) => setNote(`PDF：${item.title}`)}
        onOpenArtifact={(item, kind) => setNote(`${kind.toUpperCase()}：${item.title}`)}
        onFetchFullText={(item) => setNote(`正在获取全文：${item.title}`)}
      />
      <p className="mt-2 text-xs text-muted-foreground">{note}</p>
    </div>
  )
}

export const LITERATURE_CITATION_ITEMS: SingleComponentItem[] = [
  {
    id: "single-citation-mark",
    title: "行内文献引用",
    registryName: "citation-mark",
    category: "agent",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/ui/citation-mark.tsx",
    description: "有页码的段落写成 [n · P.页]，卡片给摘录。只有篇目时胶囊是 [n]，卡片给题录。",
    keywords: "citation mark badge reference hover 引用 角标 文献 题录 核验",
    usageSnippet: `import { Citation, CitationPassage } from "@/components/ui/citation-mark"
import { numberingOf } from "@/lib/citation-marks"

<CitationPassage text={answer} numbering={numberingOf([answer])} resolutions={resolved} onOpen={openPaper} />
<Citation index={1} title={paper.title} passage={{ page: 4, quote: excerpt }} tone="ready" onOpen={openDetail} />`,
    render: () => (
      <div className="flex w-full flex-col gap-3">
        <CitationMarkStage />
        <CitationHoverFrame />
      </div>
    ),
  },
  {
    id: "single-reference-list",
    title: "文末参考文献",
    registryName: "reference-list",
    category: "agent",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/ui/reference-list.tsx",
    description: "与正文同号的参考文献。失效、解析中和 DOI 导入各自标明，不把失败画成一条假文献。",
    keywords: "reference list bibliography doi 参考文献 文献 导入",
    usageSnippet: `import { ReferenceList } from "@/components/ui/reference-list"

<ReferenceList items={rows} onJump={scrollToMark} onOpen={openPaper} onImport={importDoi} />`,
    render: () => <ReferenceListStage />,
  },
  {
    id: "single-paper-hover-card",
    title: "论文悬浮卡",
    registryName: "paper-hover-card",
    category: "agent",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/ui/paper-hover-card.tsx",
    description: "悬停约 180ms 后展开和角标同一张卡：在库徽章、题录、摘要、复制和打开。",
    keywords: "paper hover card abstract 论文 悬浮 题录 摘要",
    usageSnippet: `import { PaperHoverCard, usePaperHoverDisclosure } from "@/components/ui/paper-hover-card"

const hover = usePaperHoverDisclosure()
<button type="button" {...hover.triggerProps}>Anderson 2024</button>
{hover.anchor ? <PaperHoverCard contentRef={hover.cardRef} state="known" detail={detail} anchor={hover.anchor} citationText={line} onOpen={openPaper} onPointerEnter={hover.cancelHide} onPointerLeave={hover.scheduleHide} onDismiss={hover.dismiss} /> : null}`,
    render: () => <PaperHoverStage />,
  },
  {
    id: "single-selection-float",
    title: "选区引用浮条",
    registryName: "selection-float",
    category: "agent",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/ui/selection-float.tsx",
    description: "选中正文后，在选区上方出现「引用到对话」。点击前不会把选区清掉。",
    keywords: "selection float cite quote 选区 引用 悬浮 菜单",
    usageSnippet: `import { SelectionFloat } from "@/components/ui/selection-float"

{anchor ? <SelectionFloat left={anchor.left} top={anchor.top} bottom={anchor.bottom} onSelect={citeSelection} /> : null}`,
    render: () => <SelectionFloatStage />,
  },
  {
    id: "single-paper-table",
    title: "论文列表",
    registryName: "paper-table",
    category: "agent",
    sourceOrigin: "custom-fx",
    sourcePath: "registry-web/registry/ui/paper-table.tsx",
    description: "题名下挂作者、刊物和年份。全文用圆点和 PDF / MD 标记，没有全文的行可以获取。",
    keywords: "paper table library bibliography 论文列表 文献 全文 被引",
    usageSnippet: `import { PaperTable } from "@/components/ui/paper-table"

<PaperTable items={papers} onSelect={openParsed} onOpenPdf={openPdf} onFetchFullText={fetchFullText} />`,
    render: () => <PaperTableStage />,
  },
]
