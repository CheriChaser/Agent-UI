"use client"

import * as React from "react"
import { createPortal } from "react-dom"

import { layerFrame, useLayerHost } from "@/registry/hooks/use-layer-host"
import { placeSelectionFloat } from "@/registry/lib/paper-hover-placement"
import { cn } from "@/registry/lib/utils"

export interface SelectionFloatProps {
  /** 选区锚点的视口坐标。按钮优先放在选区上方。 */
  left: number
  top: number
  /** 选区底边。上方放不下时，按钮翻到这条边的下面。缺省时把 top 当成一个点。 */
  bottom?: number
  label?: string
  onSelect: () => void
  className?: string
}

/**
 * 选中正文后出现的「引用到对话」浮条。
 * 按下时阻止默认行为，避免选区在点击前被清掉。
 */
function SelectionFloat({
  left,
  top,
  bottom,
  label = "引用到对话",
  onSelect,
  className,
}: SelectionFloatProps) {
  const host = useLayerHost()
  const buttonRef = React.useRef<HTMLButtonElement | null>(null)
  const [placed, setPlaced] = React.useState<{
    position: "fixed" | "absolute"
    left: number
    top: number
    placement: "above" | "below"
  } | null>(null)

  React.useLayoutEffect(() => {
    const node = buttonRef.current
    if (host === null || node === null) return
    const frame = layerFrame(host)
    const box = placeSelectionFloat({
      left: left - frame.originLeft,
      top: top - frame.originTop,
      bottom: (bottom ?? top) - frame.originTop,
      width: node.offsetWidth,
      height: node.offsetHeight,
      frameWidth: frame.width,
      frameHeight: frame.height,
    })
    setPlaced({ position: frame.position, ...box })
  }, [host, left, top, bottom, label])

  if (host === null) return null

  return createPortal(
    <button
      ref={buttonRef}
      type="button"
      data-slot="selection-float"
      data-placement={placed?.placement ?? "above"}
      aria-label={label}
      style={{
        position: placed?.position ?? "fixed",
        left: placed?.left ?? 0,
        top: placed?.top ?? 0,
        visibility: placed === null ? "hidden" : "visible",
      }}
      className={cn(
        "pointer-events-auto z-50",
        "cursor-pointer rounded-lg border border-glow/45 bg-popover px-2.5 py-1.5",
        "text-xs font-medium whitespace-nowrap text-popover-foreground shadow-lg outline-none",
        "transition-colors hover:bg-accent hover:text-accent-foreground",
        "focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
        className,
      )}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onSelect}
    >
      {label}
    </button>,
    host,
  )
}

export { SelectionFloat }
