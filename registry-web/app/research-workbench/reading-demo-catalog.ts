"use client"

import type { ResearchDetailTab } from "@/registry/blocks/agent-ui/research-workbench/research-types"
import type { ObjectFinderNode } from "@/registry/blocks/agent-ui/research-workbench/research-surface"

export type DemoObjectKind =
  | "survey"
  | "idea"
  | "experiment"
  | "table"
  | "figure"
  | "dataset"
  | "manuscript"

export type DemoObjectId =
  | "survey-whale-1"
  | "survey-fish-1"
  | "survey-work-1"
  | "idea-refine-1"
  | "idea-explore-1"
  | "idea-early-1"
  | "exp-conf-1"
  | "exp-run-1"
  | "exp-repro-1"
  | "exp-plan-1"
  | "tbl-main-1"
  | "tbl-abl-1"
  | "tbl-lit-1"
  | "fig-live-1"
  | "fig-skel-1"
  | "fig-draft-1"
  | "fig-schematic-1"
  | "fig-microscopy-1"
  | "ds-clean-1"
  | "ds-raw-1"
  | "ds-broken-1"
  | "ms-clean-1"
  | "ms-blocked-1"
  | "ms-rebuttal-1"

export interface DemoObjectSpec {
  readonly id: DemoObjectId
  readonly kind: DemoObjectKind
  readonly mode: string
  readonly kindLabel: string
  /** 仅 3 级对象（文献调研 / 科研构想 / 实验 / 科研图表）声明纯本质子类型；表格 / 数据集 / 论文手稿为 2 级平铺（Rule T01 v2）。 */
  readonly subLabel?: string
  /** 可选动态/异常状态标签，仅渲染于目录叶子右侧，不充当二级分类。 */
  readonly statusTag?: string
  readonly title: string
  readonly tabTitle: string
  readonly address: string
}

export const DEMO_OBJECTS: Record<DemoObjectId, DemoObjectSpec> = {
  "survey-whale-1": {
    id: "survey-whale-1",
    kind: "survey",
    mode: "whale",
    kindLabel: "文献调研",
    subLabel: "鲸吞调研",
    title: "钝化半径对高超声速钝体转捩起始与峰值热流的影响",
    tabTitle: "钝化半径全景",
    address: "werden:survey/survey-whale-1",
  },
  "survey-fish-1": {
    id: "survey-fish-1",
    kind: "survey",
    mode: "fishing",
    kindLabel: "文献调研",
    subLabel: "钓鱼调研",
    title: "钝化半径 ~12 mm 饱和阈值与横流主导机制",
    tabTitle: "12mm 饱和阈值",
    address: "werden:survey/survey-fish-1",
  },
  "survey-work-1": {
    id: "survey-work-1",
    kind: "survey",
    mode: "working",
    kindLabel: "文献调研",
    subLabel: "钓鱼调研",
    statusTag: "进行中",
    title: "展向周期微扰对边界层模态竞争的文献追踪",
    tabTitle: "展向微扰追踪",
    address: "werden:survey/survey-work-1",
  },
  "idea-explore-1": {
    id: "idea-explore-1",
    kind: "idea",
    mode: "explore",
    kindLabel: "科研构想",
    subLabel: "选题探索",
    title: "高超声速钝体热流与转捩解耦的创新方向",
    tabTitle: "选题母节点",
    address: "werden:idea/idea-explore-1",
  },
  "idea-refine-1": {
    id: "idea-refine-1",
    kind: "idea",
    mode: "refine",
    kindLabel: "科研构想",
    subLabel: "独立构想",
    statusTag: "R2",
    title: "展向非均匀钝化：把峰值热流与转捩起始解耦",
    tabTitle: "展向非均匀钝化",
    address: "werden:idea/idea-refine-1",
  },
  "idea-early-1": {
    id: "idea-early-1",
    kind: "idea",
    mode: "early",
    kindLabel: "科研构想",
    subLabel: "独立构想",
    statusTag: "初稿",
    title: "壁面局域吹吸流与前缘波纹耦合构想",
    tabTitle: "吹吸流耦合初稿",
    address: "werden:idea/idea-early-1",
  },
  "exp-conf-1": {
    id: "exp-conf-1",
    kind: "experiment",
    mode: "confirmatory",
    kindLabel: "实验",
    subLabel: "验证性实验",
    title: "等平均半径对照：热流下降来自相位还是半径",
    tabTitle: "等平均半径对照",
    address: "werden:experiment/exp-conf-1",
  },
  "exp-run-1": {
    id: "exp-run-1",
    kind: "experiment",
    mode: "running",
    kindLabel: "实验",
    subLabel: "验证性实验",
    statusTag: "运行中",
    title: "Ma 6.5 与攻角扫参外推验证",
    tabTitle: "Ma 6.5 外推验证",
    address: "werden:experiment/exp-run-1",
  },
  "exp-plan-1": {
    id: "exp-plan-1",
    kind: "experiment",
    mode: "planning",
    kindLabel: "实验",
    subLabel: "消融实验",
    statusTag: "方案草稿",
    title: "Ma 5–6.5 攻角扰动敏感性消融",
    tabTitle: "攻角敏感性消融",
    address: "werden:experiment/exp-plan-1",
  },
  "exp-repro-1": {
    id: "exp-repro-1",
    kind: "experiment",
    mode: "reproduction",
    kindLabel: "实验",
    subLabel: "复现实验",
    statusTag: "有偏差",
    title: "Chen 2019 风洞 12 mm 饱和阈值复现",
    tabTitle: "Chen 2019 复现",
    address: "werden:experiment/exp-repro-1",
  },
  "tbl-main-1": {
    id: "tbl-main-1",
    kind: "table",
    mode: "main",
    kindLabel: "表格数据",
    statusTag: "Tab.1",
    title: "主工况峰值热流与转捩对比表",
    tabTitle: "Tab.1 主工况表",
    address: "werden:table/tbl-main-1",
  },
  "tbl-abl-1": {
    id: "tbl-abl-1",
    kind: "table",
    mode: "ablation",
    kindLabel: "表格数据",
    statusTag: "Tab.2 · 待刷新",
    title: "相位幅值与攻角消融结果表",
    tabTitle: "Tab.2 消融对照",
    address: "werden:table/tbl-abl-1",
  },
  "tbl-lit-1": {
    id: "tbl-lit-1",
    kind: "table",
    mode: "manual",
    kindLabel: "表格数据",
    statusTag: "Tab.3 · 手工",
    title: "高超声速钝体转捩代表文献口径对照表",
    tabTitle: "Tab.3 文献对照",
    address: "werden:table/tbl-lit-1",
  },
  "fig-live-1": {
    id: "fig-live-1",
    kind: "figure",
    mode: "live",
    kindLabel: "科研图表",
    subLabel: "定量数据图",
    title: "相位调制对峰值热流的影响",
    tabTitle: "Fig.3 主热流图",
    address: "werden:figure/fig-live-1",
  },
  "fig-skel-1": {
    id: "fig-skel-1",
    kind: "figure",
    mode: "skeleton",
    kindLabel: "科研图表",
    subLabel: "定量数据图",
    statusTag: "待刷新",
    title: "攻角与相位消融边界图",
    tabTitle: "Fig.4 消融边界",
    address: "werden:figure/fig-skel-1",
  },
  "fig-draft-1": {
    id: "fig-draft-1",
    kind: "figure",
    mode: "draft",
    kindLabel: "科研图表",
    subLabel: "定量数据图",
    statusTag: "未出图",
    title: "热流降幅与防热增重 Pareto 权衡前沿",
    tabTitle: "Fig.5 权衡前沿",
    address: "werden:figure/fig-draft-1",
  },
  "fig-schematic-1": {
    id: "fig-schematic-1",
    kind: "figure",
    mode: "schematic",
    kindLabel: "科研图表",
    subLabel: "概念示意图",
    title: "展向非均匀钝化热流与转捩解耦机理",
    tabTitle: "Fig.1 机理总览",
    address: "werden:figure/fig-schematic-1",
  },
  "fig-microscopy-1": {
    id: "fig-microscopy-1",
    kind: "figure",
    mode: "microscopy",
    kindLabel: "科研图表",
    subLabel: "实拍图像拼版",
    title: "Ma 6 风洞纹影流场对比拼版",
    tabTitle: "Fig.2 纹影拼版",
    address: "werden:figure/fig-microscopy-1",
  },
  "ds-clean-1": {
    id: "ds-clean-1",
    kind: "dataset",
    mode: "built",
    kindLabel: "数据集",
    statusTag: "Agent 构建",
    title: "钝化展向渐变风洞测热数据集",
    tabTitle: "风洞测热数据集",
    address: "werden:dataset/ds-clean-1",
  },
  "ds-raw-1": {
    id: "ds-raw-1",
    kind: "dataset",
    mode: "uploaded",
    kindLabel: "数据集",
    statusTag: "本地上传",
    title: "Ma 6 纹影高速相机原始影像包",
    tabTitle: "纹影原始影像包",
    address: "werden:dataset/ds-raw-1",
  },
  "ds-broken-1": {
    id: "ds-broken-1",
    kind: "dataset",
    mode: "broken",
    kindLabel: "数据集",
    statusTag: "校验异常",
    title: "高焓激波风洞热流测点数据集",
    tabTitle: "激波风洞测点集",
    address: "werden:dataset/ds-broken-1",
  },
  "ms-clean-1": {
    id: "ms-clean-1",
    kind: "manuscript",
    mode: "clean",
    kindLabel: "论文手稿",
    statusTag: "润色中",
    title: "展向非均匀钝化对峰值热流与转捩起始的解耦",
    tabTitle: "非均匀钝化论文",
    address: "werden:manuscript/ms-clean-1",
  },
  "ms-blocked-1": {
    id: "ms-blocked-1",
    kind: "manuscript",
    mode: "blocked",
    kindLabel: "论文手稿",
    statusTag: "审计阻断",
    title: "AIAA Journal 攻角外推补充投稿稿",
    tabTitle: "AIAA 补充稿",
    address: "werden:manuscript/ms-blocked-1",
  },
  "ms-rebuttal-1": {
    id: "ms-rebuttal-1",
    kind: "manuscript",
    mode: "rebuttal",
    kindLabel: "论文手稿",
    statusTag: "R1 返修",
    title: "JFM 展向调制边界层稳定性返修稿",
    tabTitle: "JFM R1 返修稿",
    address: "werden:manuscript/ms-rebuttal-1",
  },
}

export function toDetailTab(id: DemoObjectId): ResearchDetailTab {
  const spec = DEMO_OBJECTS[id]
  return {
    id: spec.id,
    kind: "reading-demo",
    title: spec.tabTitle,
    address: spec.address,
  }
}

export function buildFinderRoots(openIds: readonly string[]): readonly ObjectFinderNode[] {
  const leaf = (id: DemoObjectId): ObjectFinderNode => {
    const spec = DEMO_OBJECTS[id]
    return {
      id: spec.id,
      label: spec.title,
      ...(spec.statusTag ? { meta: spec.statusTag } : {}),
      isOpen: openIds.includes(spec.id),
    }
  }
  return [
    {
      id: "kind:survey",
      label: "文献调研",
      meta: "3",
      children: [
        { id: "sub:survey:whale", label: "鲸吞调研", meta: "1", children: [leaf("survey-whale-1")] },
        {
          id: "sub:survey:fish",
          label: "钓鱼调研",
          meta: "2",
          children: [leaf("survey-fish-1"), leaf("survey-work-1")],
        },
      ],
    },
    {
      id: "kind:idea",
      label: "科研构想",
      meta: "3",
      children: [
        { id: "sub:idea:explore", label: "选题探索", meta: "1", children: [leaf("idea-explore-1")] },
        {
          id: "sub:idea:refine",
          label: "独立构想",
          meta: "2",
          children: [leaf("idea-refine-1"), leaf("idea-early-1")],
        },
      ],
    },
    {
      id: "kind:experiment",
      label: "实验",
      meta: "4",
      children: [
        {
          id: "sub:exp:conf",
          label: "验证性实验",
          meta: "2",
          children: [leaf("exp-conf-1"), leaf("exp-run-1")],
        },
        { id: "sub:exp:abl", label: "消融实验", meta: "1", children: [leaf("exp-plan-1")] },
        { id: "sub:exp:repro", label: "复现实验", meta: "1", children: [leaf("exp-repro-1")] },
      ],
    },
    {
      id: "kind:table",
      label: "表格数据",
      meta: "3",
      children: [leaf("tbl-main-1"), leaf("tbl-abl-1"), leaf("tbl-lit-1")],
    },
    {
      id: "kind:figure",
      label: "科研图表",
      meta: "5",
      children: [
        {
          id: "sub:fig:quant",
          label: "定量数据图",
          meta: "3",
          children: [leaf("fig-live-1"), leaf("fig-skel-1"), leaf("fig-draft-1")],
        },
        { id: "sub:fig:sch", label: "概念示意图", meta: "1", children: [leaf("fig-schematic-1")] },
        { id: "sub:fig:mic", label: "实拍图像拼版", meta: "1", children: [leaf("fig-microscopy-1")] },
      ],
    },
    {
      id: "kind:dataset",
      label: "数据集",
      meta: "3",
      children: [leaf("ds-clean-1"), leaf("ds-raw-1"), leaf("ds-broken-1")],
    },
    {
      id: "kind:manuscript",
      label: "论文手稿",
      meta: "3",
      children: [leaf("ms-clean-1"), leaf("ms-blocked-1"), leaf("ms-rebuttal-1")],
    },
  ]
}
