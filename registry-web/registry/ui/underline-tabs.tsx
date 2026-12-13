"use client"

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  type ComponentType,
  type ReactNode,
  type Ref,
} from "react"
import {
  Tab as AriaTab,
  TabList as AriaTabList,
  TabPanel as AriaTabPanel,
  Tabs as AriaTabs,
} from "react-aria-components"
import type {
  TabListProps as AriaTabListProps,
  TabPanelProps as AriaTabPanelProps,
  TabProps as AriaTabProps,
  TabsProps as AriaTabsProps,
} from "react-aria-components"

import { useMotionConfig } from "@/registry/hooks/use-motion-config"
import { cn } from "@/registry/lib/utils"
import { useDirection } from "@/registry/ui/direction"

/**
 * Underline tabs with an optional icon and count, and a bar that slides
 * to the selected tab. Built on React Aria for arrow-key navigation.
 *
 * The official `tabs` primitive stays the shadcn / Radix control.
 * This is the BoardUI underline treatment. The active ink and bar use
 * `glow`, so Studio stays indigo and Mono stays silver.
 */

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect

type TabIcon = ComponentType<{
  className?: string
  "aria-hidden"?: boolean | "true"
}>

type AriaClassName<T> = string | ((values: T) => string) | undefined

function mergeClass<T extends { defaultClassName?: string | undefined }>(
  className: AriaClassName<T>,
  state: T,
  ...base: Array<string | false | null | undefined>
) {
  return cn(
    state.defaultClassName,
    ...base,
    typeof className === "function" ? className(state) : className,
  )
}

export interface UnderlineTabsProps extends AriaTabsProps {
  ref?: Ref<HTMLDivElement>
}

export function UnderlineTabs({ className, ref, ...props }: UnderlineTabsProps) {
  return (
    <AriaTabs
      ref={ref}
      data-slot="underline-tabs"
      {...props}
      className={(state) =>
        mergeClass(
          className,
          state,
          "flex w-full min-w-0 flex-col gap-4",
          state.orientation === "vertical" && "flex-row",
        )
      }
    />
  )
}

export interface UnderlineTabListProps<T extends object> extends AriaTabListProps<T> {
  ref?: Ref<HTMLDivElement>
}

export function UnderlineTabList<T extends object>({
  className,
  ref,
  ...props
}: UnderlineTabListProps<T>) {
  const direction = useDirection()
  const { ref: motionRef, shouldAnimate } = useMotionConfig<HTMLDivElement>()
  const wrapperRef = useRef<HTMLDivElement | null>(null)
  const barRef = useRef<HTMLSpanElement | null>(null)
  const shownRef = useRef(false)

  const setWrapperRef = useCallback(
    (node: HTMLDivElement | null) => {
      wrapperRef.current = node
      motionRef(node)
    },
    [motionRef],
  )

  useIsomorphicLayoutEffect(() => {
    const el = wrapperRef.current
    const bar = barRef.current
    if (!el || !bar) return

    const place = () => {
      const selected = el.querySelector<HTMLElement>('[role="tab"][data-selected]')
      const list = el.querySelector<HTMLElement>('[role="tablist"]')
      if (!selected || selected.offsetWidth === 0) {
        bar.style.opacity = "0"
        shownRef.current = false
        return
      }
      const vertical = list?.getAttribute("aria-orientation") === "vertical"
      const rtl = getComputedStyle(el).direction === "rtl"
      const instant = !shouldAnimate || !shownRef.current
      bar.style.transition = instant ? "none" : ""
      bar.style.opacity = "1"
      if (vertical) {
        // Same edge as border-e: the inline end, which is left in RTL.
        bar.style.left = rtl ? "0" : "auto"
        bar.style.right = rtl ? "auto" : "0"
        bar.style.top = "0"
        bar.style.bottom = "auto"
        bar.style.width = "2px"
        bar.style.height = `${selected.offsetHeight}px`
        bar.style.transform = `translateY(${selected.offsetTop}px)`
      } else {
        bar.style.left = "0"
        bar.style.right = "auto"
        bar.style.top = "auto"
        bar.style.bottom = "0"
        bar.style.height = "2px"
        bar.style.width = `${selected.offsetWidth}px`
        bar.style.transform = `translateX(${selected.offsetLeft}px)`
      }
      if (instant) void bar.offsetHeight
      bar.style.transition = shouldAnimate ? "" : "none"
      shownRef.current = true
    }

    place()
    const ro = new ResizeObserver(place)
    ro.observe(el)
    const observeTabs = () => {
      el.querySelectorAll('[role="tab"]').forEach((tab) => ro.observe(tab))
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
      attributeFilter: ["data-selected", "aria-orientation"],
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
      ref={setWrapperRef}
      data-slot="underline-tab-list"
      className="relative w-full min-w-0 overflow-x-auto overscroll-x-contain"
    >
      <AriaTabList
        ref={ref}
        {...props}
        className={(state) =>
          mergeClass(
            className,
            state,
            "flex w-full items-center gap-1",
            state.orientation === "vertical"
              ? "h-fit flex-col items-stretch border-e border-border"
              : "border-b border-border",
          )
        }
      />
      <span
        ref={barRef}
        aria-hidden
        data-slot="underline-tab-indicator"
        className="pointer-events-none absolute bg-glow opacity-0 transition-[transform,width,height] duration-200 ease-out motion-reduce:transition-none"
      />
    </div>
  )
}

export interface UnderlineTabProps extends Omit<AriaTabProps, "children"> {
  children?: ReactNode
  /** Leading icon. Inherits the label color. */
  icon?: TabIcon
  /** Trailing count. */
  count?: ReactNode
  ref?: Ref<HTMLDivElement>
}

export function UnderlineTab({
  className,
  children,
  icon: Icon,
  count,
  ref,
  ...props
}: UnderlineTabProps) {
  return (
    <AriaTab
      ref={ref}
      data-slot="underline-tab"
      {...props}
      className={(state) =>
        mergeClass(
          className,
          state,
          "relative inline-flex cursor-pointer items-center gap-2.5 px-2.5 py-2 whitespace-nowrap",
          "outline-none transition-colors duration-150 ease-out motion-reduce:transition-none",
          "focus-visible:rounded-sm focus-visible:ring-2 focus-visible:ring-ring",
          state.isDisabled && "cursor-not-allowed opacity-50",
        )
      }
    >
      {({ isSelected }) => (
        <>
          <span
            className={cn(
              "inline-flex min-w-0 items-center gap-1.5",
              isSelected ? "text-sm font-medium text-glow" : "text-sm text-foreground",
            )}
          >
            {Icon ? <Icon className="size-4 shrink-0" aria-hidden /> : null}
            <span className="truncate">{children}</span>
          </span>
          {count != null ? (
            <span
              className={cn(
                "inline-flex shrink-0 items-center justify-center rounded-sm px-1 py-px text-xs font-medium whitespace-nowrap tabular-nums",
                isSelected ? "bg-glow/15 text-glow" : "bg-foreground/10 text-foreground",
              )}
            >
              {count}
            </span>
          ) : null}
        </>
      )}
    </AriaTab>
  )
}

export interface UnderlineTabPanelProps extends AriaTabPanelProps {
  ref?: Ref<HTMLDivElement>
}

export function UnderlineTabPanel({ className, ref, ...props }: UnderlineTabPanelProps) {
  return (
    <AriaTabPanel
      ref={ref}
      data-slot="underline-tab-panel"
      {...props}
      className={(state) =>
        mergeClass(
          className,
          state,
          "min-w-0 outline-none focus-visible:rounded-sm focus-visible:ring-2 focus-visible:ring-ring",
        )
      }
    />
  )
}
