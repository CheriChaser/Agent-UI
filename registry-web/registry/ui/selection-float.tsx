"use client"

import * as React from "react"
import { createPortal } from "react-dom"

import { layerFrame, useLayerHost } from "@/registry/hooks/use-layer-host"
import { cn } from "@/registry/lib/utils"

export interface SelectionFloatProps {
  /** 选区锚点的视口坐标。按钮在锚点上方居中。 */
  left: number
  top: number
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
  label = "引用到对话",
  onSelect,
  className,
}: SelectionFloatProps) {
  const host = useLayerHost()
  const [placed, setPlaced] = React.useState<{
    position: "fixed" | "absolute"
    left: number
    top: number
  } | null>(null)

  React.useLayoutEffect(() => {
    if (host === null) return
    const frame = layerFrame(host)
    setPlaced({
      position: frame.position,
      left: left - frame.originLeft,
      top: top - frame.originTop,
    })
  }, [host, left, top])

  if (host === null || placed === null) return null

  return createPortal(
    <button
      type="button"
      data-slot="selection-float"
      aria-label={label}
      style={{ position: placed.position, left: placed.left, top: placed.top }}
      className={cn(
        "pointer-events-auto z-50 -translate-x-1/2 -translate-y-[calc(100%+0.5rem)]",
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
