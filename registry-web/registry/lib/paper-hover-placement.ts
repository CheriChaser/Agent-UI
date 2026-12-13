/**
 * 论文悬浮卡的落点。只做几何：锚点、卡片尺寸、视口，得到坐标。
 * 上方放得下就放上方，否则翻到下方；左右夹在视口内。
 */

export interface HoverAnchor {
  left: number
  top: number
  right: number
  bottom: number
  width: number
  /** 打开时的锚点元素。滚动时用它重新量，而不是用当时的坐标。 */
  element?: HTMLElement
}

export interface HoverCardSize {
  width: number
  height: number
}

export interface HoverViewport {
  width: number
  height: number
}

export interface HoverCardPlacement {
  left: number
  top: number
  placement: "above" | "below"
  /** 箭头相对卡片左边缘的位置。箭头宽 10px。 */
  arrowLeft: number
  width: number
}

export const HOVER_CARD_WIDTH = 352
export const HOVER_CARD_GAP = 10
export const HOVER_CARD_MARGIN = 12

export function placePaperHoverCard(
  anchor: HoverAnchor,
  size: HoverCardSize,
  viewport: HoverViewport,
): HoverCardPlacement {
  const width = Math.min(HOVER_CARD_WIDTH, Math.max(200, viewport.width - HOVER_CARD_MARGIN * 2))
  const center = anchor.left + anchor.width / 2
  const left = Math.min(
    Math.max(center - width / 2, HOVER_CARD_MARGIN),
    Math.max(HOVER_CARD_MARGIN, viewport.width - width - HOVER_CARD_MARGIN),
  )
  const above = anchor.top - size.height - HOVER_CARD_GAP
  const below = anchor.bottom + HOVER_CARD_GAP
  const placement = above >= HOVER_CARD_MARGIN ? "above" : "below"
  const top = placement === "above"
    ? above
    : Math.min(below, Math.max(HOVER_CARD_MARGIN, viewport.height - size.height - HOVER_CARD_MARGIN))
  const arrowLeft = Math.min(Math.max(center - left - 5, 14), Math.max(14, width - 24))
  return { left, top, placement, arrowLeft, width }
}

export interface SelectionFloatBox {
  left: number
  top: number
  placement: "above" | "below"
}

/**
 * 选区浮条的落点。上方放得下就贴在选区上沿，否则翻到选区下沿。左右夹在容器内。
 * 坐标都已经换成容器自己的原点。
 */
export function placeSelectionFloat({
  left,
  top,
  bottom,
  width,
  height,
  frameWidth,
  frameHeight,
  gap = 8,
  margin = 8,
}: {
  left: number
  top: number
  bottom: number
  width: number
  height: number
  frameWidth: number
  frameHeight: number
  gap?: number
  margin?: number
}): SelectionFloatBox {
  const aboveTop = top - height - gap
  const placement = aboveTop >= margin ? "above" : "below"
  const rawTop = placement === "above" ? aboveTop : bottom + gap
  const maxTop = Math.max(margin, frameHeight - height - margin)
  const rawLeft = left - width / 2
  const maxLeft = Math.max(margin, frameWidth - width - margin)
  return {
    placement,
    left: Math.min(Math.max(rawLeft, margin), maxLeft),
    top: Math.min(Math.max(rawTop, margin), maxTop),
  }
}
