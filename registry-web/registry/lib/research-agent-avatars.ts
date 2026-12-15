export const RESEARCH_AGENT_AVATAR_VERSION = "1.0.1"
export const RESEARCH_AGENT_AVATAR_SIZES = [32, 64, 128, 256, 512] as const
export const RESEARCH_AGENT_AVATAR_ASSET_BASE =
  "/assets/research-agent-avatars/png"
export const RESEARCH_AGENT_AVATAR_SOURCE = "Werden 自研头像设计"
export const RESEARCH_AGENT_AVATAR_LICENSE =
  "自有原创设计资产（All Rights Reserved，授权内部及关联项目使用）"

export type ResearchAgentAvatarSize =
  (typeof RESEARCH_AGENT_AVATAR_SIZES)[number]

export type ResearchAgentAvatarGroup = "research-agent" | "brand" | "custom"

export const RESEARCH_AGENT_AVATAR_GROUP_LABEL: Record<
  ResearchAgentAvatarGroup,
  string
> = {
  "research-agent": "科研智能体",
  brand: "品牌角色",
  custom: "自定义系列",
}

export interface ResearchAgentAvatarDefinition {
  id: string
  name: string
  group: ResearchAgentAvatarGroup
  aliases: readonly string[]
}

export const RESEARCH_AGENT_AVATARS = [
  { id: "coordinator", name: "课题总控", group: "research-agent", aliases: ["coordinator", "统筹", "规划", "调度"] },
  { id: "literature-search", name: "文献检索", group: "research-agent", aliases: ["literature search", "检索", "文献", "发现"] },
  { id: "paper-reading", name: "论文阅读", group: "research-agent", aliases: ["paper reading", "阅读", "论文", "理解"] },
  { id: "experiment-design", name: "实验设计", group: "research-agent", aliases: ["experiment design", "flask", "实验", "方法", "验证"] },
  { id: "data-analysis", name: "数据分析", group: "research-agent", aliases: ["data analysis", "数据", "统计", "分析"] },
  { id: "academic-writing", name: "学术写作", group: "research-agent", aliases: ["academic writing", "写作", "论文", "表达"] },
  { id: "peer-review", name: "同行评审", group: "research-agent", aliases: ["peer review", "评审", "质疑", "质量"] },
  { id: "ideation", name: "灵感构想", group: "research-agent", aliases: ["ideation", "灵感", "创意", "构想"] },
  { id: "math-reasoning", name: "数学推导", group: "research-agent", aliases: ["math reasoning", "数学", "推导", "证明"] },
  { id: "code-development", name: "代码开发", group: "research-agent", aliases: ["code development", "代码", "开发", "工具"] },
  { id: "evidence-verification", name: "证据核验", group: "research-agent", aliases: ["evidence verification", "证据", "引用", "核验"] },
  { id: "knowledge-curation", name: "知识管理", group: "research-agent", aliases: ["knowledge curation", "知识", "整理", "归档"] },
  { id: "chart-visualization", name: "图表可视化", group: "research-agent", aliases: ["chart visualization", "图表", "可视化", "展示"] },
  { id: "project-planning", name: "项目规划", group: "research-agent", aliases: ["project planning", "项目", "计划", "进度"] },
  { id: "presentation", name: "演示汇报", group: "research-agent", aliases: ["presentation", "演示", "汇报", "表达"] },
  { id: "academic-translation", name: "学术翻译", group: "research-agent", aliases: ["academic translation", "翻译", "语言", "润色"] },
] as const satisfies readonly ResearchAgentAvatarDefinition[]

export type ResearchAgentAvatarId =
  (typeof RESEARCH_AGENT_AVATARS)[number]["id"]

const AVATAR_BY_ID = new Map<string, ResearchAgentAvatarDefinition>(
  RESEARCH_AGENT_AVATARS.map((avatar) => [avatar.id, avatar])
)

export function getResearchAgentAvatar(
  id: string
): ResearchAgentAvatarDefinition | undefined {
  return AVATAR_BY_ID.get(id.trim().toLowerCase())
}

export function researchAgentAvatarUrl(
  id: string,
  size: ResearchAgentAvatarSize = 128,
  assetBaseUrl = RESEARCH_AGENT_AVATAR_ASSET_BASE
): string {
  return `${assetBaseUrl.replace(/\/+$/, "")}/${size}/${id}.png`
}

export function researchAgentAvatarSrcSet(
  id: string,
  assetBaseUrl = RESEARCH_AGENT_AVATAR_ASSET_BASE
): string {
  return RESEARCH_AGENT_AVATAR_SIZES.map(
    (size) => `${researchAgentAvatarUrl(id, size, assetBaseUrl)} ${size}w`
  ).join(", ")
}

export function matchResearchAgentAvatar(
  avatar: ResearchAgentAvatarDefinition,
  query: string
): boolean {
  const needle = query.trim().toLowerCase()
  if (!needle) return true
  return [avatar.id, avatar.name, ...avatar.aliases].some((entry) =>
    entry.toLowerCase().includes(needle)
  )
}
