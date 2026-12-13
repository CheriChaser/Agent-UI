/** Data contract for the topic list. A topic owns its own sessions, objects and canvas. */
export interface TopicSummary {
  id: string
  /** Topic name the researcher gave it. */
  title: string
  /** The core scientific question. Empty until the question card is confirmed. */
  question?: string | null
  sessionCount: number
  objectCount: number
  /** ISO timestamp of the last time this topic was opened. */
  lastOpenedAt?: string | null
  /** Whether the root question card has been confirmed by the researcher. */
  questionConfirmed?: boolean
}

export const DEFAULT_TOPICS: TopicSummary[] = [
  {
    id: "t-heat",
    title: "城市夜跑热暴露与睡眠恢复",
    question: "晚间夜跑时段的热暴露差异，是否会推迟入睡并降低次日的睡眠恢复感？",
    sessionCount: 6,
    objectCount: 4,
    lastOpenedAt: "2026-12-11T22:40:00+08:00",
    questionConfirmed: true,
  },
  {
    id: "t-shade",
    title: "街道遮阴与热舒适",
    question: "不同树冠覆盖率的街段，午后体感温度有何差异？",
    sessionCount: 11,
    objectCount: 7,
    lastOpenedAt: "2026-12-11T19:05:00+08:00",
    questionConfirmed: true,
  },
  {
    id: "t-diary",
    title: "睡眠日记的回忆偏差",
    question: "即时记录与次日回忆的入睡时间有多大偏差？",
    sessionCount: 3,
    objectCount: 2,
    lastOpenedAt: "2026-12-09T10:12:00+08:00",
    questionConfirmed: false,
  },
  {
    id: "t-tide",
    title: "河口潮位的缺测窗口",
    question: null,
    sessionCount: 1,
    objectCount: 0,
    lastOpenedAt: "2026-12-08T16:30:00+08:00",
    questionConfirmed: false,
  },
]
