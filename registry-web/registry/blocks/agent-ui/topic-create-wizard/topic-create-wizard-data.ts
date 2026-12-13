/** Draft state of a topic being created. Every field may stay empty until the researcher fills it. */

export interface TopicDraft {
  name: string
  /** Core scientific question. Empty is a valid state, not an error. */
  question: string
  /** What the topic is trying to establish. */
  goal: string
  /** What is actually being studied (population, site, dataset). */
  subject: string
}

export interface DraftFolder {
  /** Stable, opaque source id. Legacy name-only entries remain supported. */
  id?: string
  /** Folder name for display; the block never reads the filesystem. */
  name: string
  fileCount?: number
}

export interface DraftSession {
  id: string
  title: string
  /** Which agent the session came from, e.g. Codex. */
  source: string
}

export const EMPTY_DRAFT: TopicDraft = {
  name: "",
  question: "",
  goal: "",
  subject: "",
}

/** Opt-in gallery fixtures; never selected or submitted by default. */
export const DEFAULT_DRAFT: TopicDraft = {
  name: "城市夜跑热暴露与睡眠恢复",
  question: "晚间夜跑时段的热暴露差异，是否会推迟入睡并降低次日的睡眠恢复感？",
  goal: "比较两条夜跑路线的热暴露，并追踪当晚入睡时间与次日睡眠恢复。",
  subject: "夜间跑者 · 两个街段 · 逐分钟传感器记录",
}

export const DEFAULT_FOLDERS: DraftFolder[] = [
  { name: "街段观测", fileCount: 128 },
  { name: "睡眠日记", fileCount: 46 },
]

export const DEFAULT_SESSIONS: DraftSession[] = [
  { id: "cdx-1", title: "解析热暴露队列的逐分钟传感器数据", source: "Codex" },
  { id: "cc-1", title: "睡眠日记量表的编码复核", source: "Claude Code" },
]
