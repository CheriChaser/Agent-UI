/** Data contract for the imported-session library. One row per agent session found on this machine. */

export type LibrarySourceStatus =
  /** Field mapping verified against the agent's own format. */
  | "verified"
  /** Parsed by a shared family whose exact format has not been confirmed. */
  | "experimental"
  /** Index is still walking the source; rows shown so far are real. */
  | "indexing"
  /** Found the agent but cannot read it (storage, schema or permission). */
  | "unreadable"
  /** Installed but has no sessions yet. */
  | "empty"

export interface LibrarySession {
  id: string
  title: string
  /** Working directory the session ran in; sessions group by this, not by topic. */
  directory: string
  updatedAt?: string | null
  updatedApproximate?: boolean
  readable: boolean
  /** Stable reason code when `readable` is false. */
  reason?: string | null
  turnCount?: number | null
}

export interface LibrarySource {
  id: string
  label: string
  status: LibrarySourceStatus
  /** Reason code for `unreadable`. */
  reason?: string | null
  /** Directories walked so far, for the `indexing` label. */
  scanned?: number
  sessions: LibrarySession[]
}

export interface SessionPart {
  role: "user" | "assistant"
  text: string
}

/** Unknown codes are shown verbatim rather than hidden behind a generic message. */
export const REASON_LABEL: Record<string, string> = {
  NO_TEXT: "无正文/无提示词",
  HEADER_MISSING: "会话头缺失",
  UNSUPPORTED_FORMAT: "格式不支持",
  UNSUPPORTED_STORAGE: "存储不支持",
  UNRECOGNIZED_FORMAT: "未识别格式",
  SCHEMA_MISMATCH: "库结构与已知版本不符",
  DB_LOCKED: "数据库被占用",
  SOURCE_NOT_FOUND: "来源不存在",
  PARTIAL_SCAN: "仅扫描部分",
  DAMAGED_RECORD: "记录损坏",
  DUPLICATE_OF_ANTIGRAVITY: "与 Antigravity 同一存储",
  NO_TRANSCRIPT: "没有可读对话",
}

export function reasonLabel(reason: string | null | undefined) {
  if (!reason) return ""
  return REASON_LABEL[reason] ?? reason
}

const DOCS = "E:/workspace/heat-exposure"

export const DEFAULT_SOURCES: LibrarySource[] = [
  {
    id: "codex",
    label: "Codex",
    status: "verified",
    sessions: [
      {
        id: "cdx-1",
        title: "解析热暴露队列的逐分钟传感器数据",
        directory: DOCS,
        updatedAt: "2026-12-11T21:10:00+08:00",
        readable: true,
        turnCount: 18,
      },
      {
        id: "cdx-2",
        title: "把街段遮阴率对齐到气象站时段",
        directory: DOCS,
        updatedAt: "2026-12-10T09:42:00+08:00",
        readable: true,
        turnCount: 7,
      },
      {
        id: "cdx-3",
        title: "（无标题）",
        directory: DOCS,
        updatedAt: "2026-12-09T23:05:00+08:00",
        readable: false,
        reason: "NO_TEXT",
      },
    ],
  },
  {
    id: "claude",
    label: "Claude Code",
    status: "verified",
    sessions: [
      {
        id: "cc-1",
        title: "睡眠日记量表的编码复核",
        directory: "E:/workspace/sleep-diary",
        updatedAt: "2026-12-11T18:20:00+08:00",
        readable: true,
        turnCount: 12,
      },
      {
        id: "cc-2",
        title: "回忆偏差的预注册草稿",
        directory: "E:/workspace/sleep-diary",
        updatedAt: "2026-12-08T15:02:00+08:00",
        readable: true,
        turnCount: 5,
      },
    ],
  },
  {
    id: "dsh",
    label: "DeepSeek Harness",
    status: "indexing",
    scanned: 1200,
    sessions: [
      {
        id: "dsh-1",
        title: "课题画布的对象关系梳理",
        directory: DOCS,
        updatedAt: "2026-12-11T22:55:00+08:00",
        readable: true,
        turnCount: 24,
      },
    ],
  },
  {
    id: "opencode",
    label: "OpenCode",
    status: "experimental",
    sessions: [
      {
        id: "oc-1",
        title: "潮位缺测窗口的插补脚本",
        directory: "E:/workspace/tide-gap",
        updatedAt: "2026-12-07T11:30:00+08:00",
        readable: true,
        turnCount: 9,
      },
    ],
  },
  {
    id: "hermes",
    label: "Hermes",
    status: "unreadable",
    reason: "DB_LOCKED",
    sessions: [],
  },
]

export const DEFAULT_SELECTED_PARTS: SessionPart[] = [
  {
    role: "user",
    text: "这批逐分钟传感器数据里，凌晨两点到四点的缺失段是怎么产生的？",
  },
  {
    role: "assistant",
    text: "缺失段集中在三个街段，且都发生在设备换电之后的第一个小时。我倾向于是重启后的时钟同步问题，而不是传感器断电。",
  },
  {
    role: "user",
    text: "先按这个假设分组，把换电时间作为协变量加上。",
  },
]
