import type * as React from "react"
import type { PreviewBoothProps } from "@/app/_components/gallery-shell"

export type SingleComponentCategory =
  | "agent"
  | "motion"
  | "form-glue"
  | "feedback-display"
  | "nav-overlay"

export const SINGLE_CATEGORY_LABELS: Record<SingleComponentCategory, string> = {
  agent: "智能体与对话",
  motion: "动效原语 (fx-*)",
  "form-glue": "表单与粘合剂",
  "feedback-display": "展示与状态反馈",
  "nav-overlay": "导航与浮层容器",
}

/** 走廊卡片一次只放一版。右上角按钮按这个列表循环。 */
export interface ComponentPreviewVariant {
  id: string
  label: string
  render: () => React.ReactNode
}

export interface SingleComponentItem {
  id: string
  /** 中文主标题，如 "通知"、"思考指示器" */
  title: string
  /** 注册表标识名，如 "alert"、"fx-agent-thinking" */
  registryName: string
  category: SingleComponentCategory
  sourceOrigin: "official-v4" | "custom-fx"
  sourcePath: string
  /** 参考图左下角的一句话精炼功能说明 */
  description: string
  keywords: string
  usageSnippet: string
  render: () => React.ReactNode
  /**
   * 一张预览会撑满卡片时，把各变体放在这里。
   * 卡片右上角用一个按钮循环，舞台里始终只渲染当前这一版。
   * 少于两项时不显示按钮，卡片仍用 `render`。
   */
  variants?: readonly ComponentPreviewVariant[]
}

export interface ShowcaseEntry extends Omit<PreviewBoothProps, "children"> {
  group: string
  navTitle: string
  badge?: string
  keywords: string
  render: () => React.ReactNode
}
