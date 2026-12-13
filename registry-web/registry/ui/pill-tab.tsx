"use client"

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  type ComponentType,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
} from "react"

import { useMotionConfig } from "@/registry/hooks/use-motion-config"
import { cn } from "@/registry/lib/utils"
import { useDirection } from "@/registry/ui/direction"

/**
 * Pill switcher for local view state. Not a tab panel: each pill is a button.
 *
 * The selection background slides between pills. Blue uses `glow` so the
 * highlight stays indigo on Studio and silver on Mono. Gray uses muted.
 * Ported from BoardUI PillTab. The hover wash is `group/pill`, not `group`,
 * so a parent card with `group` does not light every pill at once.
 */

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect

export type PillTabVariant = "blue" | "gray"

type PillIcon = ComponentType<{
  className?: string
  "aria-hidden"?: boolean | "true"
}>

const radius: Record<PillTabVariant, string> = {
  blue: "rounded-full",
  gray: "rounded-lg",
}

const hoverFill: Record<PillTabVariant, string> = {
  blue: "bg-glow/10",
  gray: "bg-accent",
}

const selectedInk: Record<PillTabVariant, string> = {
  blue: "text-glow",
  gray: "text-foreground",
}

export interface PillTabListProps extends HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement>
}

export function PillTabList({ children, className, ref, ...props }: PillTabListProps) {
  const direction = useDirection()
  const { ref: motionRef, shouldAnimate } = useMotionConfig<HTMLDivElement>(ref)
  const innerRef = useRef<HTMLDivElement | null>(null)
  const thumbRef = useRef<HTMLSpanElement | null>(null)
  const shownRef = useRef(false)

  const setRef = useCallback(
    (node: HTMLDivElement | null) => {
      innerRef.current = node
      motionRef(node)
    },
    [motionRef],
  )

  useIsomorphicLayoutEffect(() => {
    const el = innerRef.current
    const thumb = thumbRef.current
    if (!el || !thumb) return

    const place = () => {
      const selected = el.querySelector<HTMLElement>("[data-pill-selected]")
      if (!selected || selected.offsetWidth === 0) {
        thumb.style.opacity = "0"
        shownRef.current = false
        return
      }
      // offsetLeft is physical, so the thumb anchors at left: 0 in both directions.
      // A logical start edge would pin the thumb to the right in RTL and then
      // translate it further right, off the selected pill.
      const instant = !shouldAnimate || !shownRef.current
      thumb.style.transition = instant ? "none" : ""
      thumb.dataset.variant = selected.dataset.pillVariant === "gray" ? "gray" : "blue"
      thumb.style.opacity = "1"
      thumb.style.transform = `translate(${selected.offsetLeft}px, ${selected.offsetTop}px)`
      thumb.style.width = `${selected.offsetWidth}px`
      thumb.style.height = `${selected.offsetHeight}px`
      if (instant) void thumb.offsetHeight
      thumb.style.transition = shouldAnimate ? "" : "none"
      shownRef.current = true
    }

    place()
    const ro = new ResizeObserver(place)
    ro.observe(el)
    const observeTabs = () => {
      el.querySelectorAll("button").forEach((tab) => ro.observe(tab))
    }
    observeTabs()
    const mo = new MutationObserver(() => {
      observeTabs()
      place()
    })
    mo.observe(el, {
      attributes: true,
      childList: true,
      characterData: true,
      subtree: true,
      attributeFilter: ["data-pill-selected", "data-pill-variant"],
    })
    const onDir = new MutationObserver(place)
    const dirRoot = el.ownerDocument?.documentElement
    if (dirRoot) {
      try {
        onDir.observe(dirRoot, {
          attributes: true,
          attributeFilter: ["dir"],
        })
      } catch {
        onDir.disconnect()
      }
    }
    return () => {
      mo.disconnect()
      onDir.disconnect()
      ro.disconnect()
    }
  }, [direction, shouldAnimate])

  return (
    <div
      ref={setRef}
      role="group"
      data-slot="pill-tab-list"
      className={cn("relative inline-flex max-w-full items-center gap-1 overflow-x-auto", className)}
      {...props}
    >
      <span
        ref={thumbRef}
        aria-hidden
        data-slot="pill-tab-thumb"
        className={cn(
          "pointer-events-none absolute top-0 left-0 opacity-0",
          "transition-[transform,width,height,background-color,border-radius] duration-300 ease-out motion-reduce:transition-none",
          "data-[variant=blue]:rounded-full data-[variant=blue]:bg-glow/15",
          "data-[variant=gray]:rounded-lg data-[variant=gray]:bg-muted",
        )}
      />
      {children}
    </div>
  )
}

export function PillTab({
  variant = "blue",
  icon: Icon,
  isSelected,
  onSelect,
  children,
  className,
}: {
  variant?: PillTabVariant
  icon?: PillIcon
  isSelected: boolean
  onSelect: () => void
  children: ReactNode
  className?: string
}) {
  return (
    <button
      type="button"
      aria-pressed={isSelected}
      data-slot="pill-tab"
      data-pill-selected={isSelected ? "" : undefined}
      data-pill-variant={variant}
      onClick={onSelect}
      className={cn(
        "group/pill relative z-10 flex shrink-0 cursor-pointer items-center gap-1 px-2 py-1.5",
        "outline-none transition-colors duration-150 ease-out motion-reduce:transition-none",
        "focus-visible:z-20 focus-visible:ring-2 focus-visible:ring-ring",
        radius[variant],
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-200 ease-out motion-reduce:transition-none",
          radius[variant],
          hoverFill[variant],
          !isSelected && "group-hover/pill:opacity-100",
        )}
      />
      {Icon ? (
        <Icon
          className={cn(
            "relative z-10 size-5 shrink-0",
            isSelected ? selectedInk[variant] : "text-muted-foreground",
          )}
          aria-hidden
        />
      ) : null}
      <span
        className={cn(
          "relative z-10 text-sm font-medium whitespace-nowrap",
          isSelected ? selectedInk[variant] : "text-muted-foreground",
        )}
      >
        {children}
      </span>
    </button>
  )
}
