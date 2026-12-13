"use client"

import * as React from "react"

import { usePortalContainer } from "@/registry/ui/portal-container"

export interface LayerFrame {
  position: "fixed" | "absolute"
  originLeft: number
  originTop: number
  width: number
  height: number
}

/** 浮层挂到门户容器；没有门户时挂到 document.body。服务端返回 null。 */
export function useLayerHost(): HTMLElement | null {
  const container = usePortalContainer()
  const [body, setBody] = React.useState<HTMLElement | null>(null)
  React.useEffect(() => {
    setBody(document.body)
  }, [])
  return container ?? body
}

/** 视口或门户容器的坐标系。只在客户端布局阶段调用。 */
export function layerFrame(host: HTMLElement): LayerFrame {
  if (host === document.body) {
    return {
      position: "fixed",
      originLeft: 0,
      originTop: 0,
      width: window.innerWidth,
      height: window.innerHeight,
    }
  }
  const rect = host.getBoundingClientRect()
  return {
    position: "absolute",
    originLeft: rect.left,
    originTop: rect.top,
    width: rect.width,
    height: rect.height,
  }
}
