import { BATCH_A1_ENTRIES } from "./batch-a1.demo"
import { BATCH_A2_ENTRIES } from "./batch-a2.demo"
import { BATCH_BRAND_ENTRIES, BATCH_BRAND_ITEMS } from "./batch-brand.demo"
import { BATCH_M1_ITEMS } from "./batch-m1.demo"
import { BATCH_M2_ITEMS } from "./batch-m2.demo"
import { BATCH_Q1_ENTRIES } from "./batch-q1.demo"
import { BATCH_Q2_ENTRIES } from "./batch-q2.demo"
import { BATCH_R1_ENTRIES } from "./batch-r1.demo"
import { BATCH_R2_ENTRIES } from "./batch-r2.demo"
import { BATCH_S1_ENTRIES } from "./batch-s1.demo"
import { BATCH_S2_ENTRIES } from "./batch-s2.demo"
import { BATCH_SESSION_AGENT_ENTRIES } from "./batch-session-agent.demo"
import { BATCH_SESSION_TREE_ENTRIES } from "./batch-session-tree.demo"
import { BATCH_U1_ENTRIES } from "./batch-u1.demo"
import { BATCH_U2_ENTRIES } from "./batch-u2.demo"
import { BATCH_VISUAL_ASSET_ENTRIES } from "./batch-visual-assets.demo"
import type { ShowcaseEntry, SingleComponentItem } from "./types"

/**
 * 批量画廊的切片表。
 *
 * 之前这份数据只服务 /batch 这一页；总览页把「组合组件」与「批量块」合成一个
 * 入口之后，两个页面读同一份切片，避免出现「总览里有、批量页里没有」的漂移。
 */
export interface BatchSlice {
  id: string
  label: string
  hint: string
  /** 复合块展位；单件片可以没有 */
  entries?: ShowcaseEntry[]
  /** 单件卡片；纯复合块片可以没有 */
  items?: SingleComponentItem[]
}

export const BLOCK_SLICES: BatchSlice[] = [
  { id: "q1", label: "配额卡组", hint: "单账户卡 / 密集表 / 历史折线 / 重置额度 / 窗口条", entries: BATCH_Q1_ENTRIES },
  { id: "q2", label: "计划与预算", hint: "档位价值 / 余额 / 花费上限 / 供应商预算 / 告警横幅", entries: BATCH_Q2_ENTRIES },
  { id: "u1", label: "用量图表", hint: "token 堆叠 / 日历热图 / 小时热图 / 占比环 / 模型排行", entries: BATCH_U1_ENTRIES },
  { id: "u2", label: "用量总览", hint: "筛选条 / 成本卡 / 缓存命中 / 趋势卡 / 覆盖说明", entries: BATCH_U2_ENTRIES },
  { id: "s1", label: "会话列表", hint: "分组列表 / 单行 / 控件 / 状态徽标 / 今日汇总", entries: BATCH_S1_ENTRIES },
  { id: "s2", label: "会话详情", hint: "头部 / 指标格 / 轮次柱 / 上下文折线 / 调用表 / 历史正文", entries: BATCH_S2_ENTRIES },
  { id: "a1", label: "子 Agent 与活动", hint: "时间线 / 份额卡 / 事件流 / 速度排行 / 状态灯", entries: BATCH_A1_ENTRIES },
  { id: "a2", label: "Agent 配置", hint: "切换行 / 模型选择 / 账户卡 / 供应商额度 / 权限档位", entries: BATCH_A2_ENTRIES },
  { id: "r1", label: "请求账本", hint: "账本表 / 单行 / 控件 / 状态 chip / 详情卡 / 筛选条", entries: BATCH_R1_ENTRIES },
  { id: "r2", label: "请求分析", hint: "延迟分布 / token 拆分 / 错误率 / MCP 排行 / 用途占比", entries: BATCH_R2_ENTRIES },
]

export const SINGLE_SLICES: BatchSlice[] = [
  { id: "m1", label: "指标动效原语", hint: "fx-delta-badge / mini-bars / progress-ring / legend-list / stat-tile", items: BATCH_M1_ITEMS },
  { id: "m2", label: "状态与骨架原子", hint: "metric-skeleton / data-empty-state / inline-error / freshness-label / section-heading", items: BATCH_M2_ITEMS },
]

/** 品牌库同时有两类：看板是复合块，6 个标记件是单件原子 */
export const BRAND_SLICES: BatchSlice[] = [
  {
    id: "brand",
    label: "Agent Logo 库",
    hint: "36 个客户端品牌 · 官方打包标记（署名与移除方式见 docs/brand-icons-notice.md），未知 id 回退几何 monogram · 标记 / 头像 / 叠层 / 网格 / chip / 行 / 看板",
    entries: BATCH_BRAND_ENTRIES,
    items: BATCH_BRAND_ITEMS,
  },
]

/** 会话历史管理：两位作者各出两个展位，合到同一片里读起来才是一个页面 */
export const SESSION_MGMT_SLICES: BatchSlice[] = [
  {
    id: "session-mgmt",
    label: "会话历史管理",
    hint: "按 Agent 的历史页 / 全文检索 / 会话家族树 / 回收站",
    entries: [...BATCH_SESSION_AGENT_ENTRIES, ...BATCH_SESSION_TREE_ENTRIES],
  },
]

/** 统一资源板有独立顶级板块，在批量页只作交互验收，不再并入组合组件。 */
export const VISUAL_ASSET_SLICES: BatchSlice[] = [
  {
    id: "visual-assets",
    label: "统一图像资源",
    hint: "角色头像 / LLM 与服务商 / 客户端 · 搜索 / 分类 / 网格 / 列表 / 亮暗详情",
    entries: BATCH_VISUAL_ASSET_ENTRIES,
  },
]

export const BATCH_SLICES: BatchSlice[] = [
  ...BLOCK_SLICES,
  ...SESSION_MGMT_SLICES,
  ...SINGLE_SLICES,
  ...BRAND_SLICES,
  ...VISUAL_ASSET_SLICES,
]
