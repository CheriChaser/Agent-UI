"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/registry/lib/utils"
import { Tabs as TabsPrimitive } from "radix-ui"

import { useMotionConfig } from "@/registry/hooks/use-motion-config"

const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? React.useEffect : React.useLayoutEffect

function Tabs({
  className,
  orientation = "horizontal",
  transition = false,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Root> & {
  /** 选中面板淡入。对应滑动内容，不引入动画运行时。 */
  transition?: boolean
}) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      data-orientation={orientation}
      data-transition={transition ? "on" : "off"}
      orientation={orientation}
      className={cn(
        "group/tabs flex gap-2 data-[orientation=horizontal]:flex-col",
        className,
      )}
      {...props}
    />
  )
}

const tabsListVariants = cva(
  "group/tabs-list inline-flex w-fit items-center justify-center rounded-lg p-1 text-muted-foreground group-data-[orientation=horizontal]/tabs:h-9 group-data-[orientation=vertical]/tabs:h-fit group-data-[orientation=vertical]/tabs:flex-col",
  {
    variants: {
      variant: {
        default: "bg-muted",
        line: "gap-1 rounded-none bg-transparent",
        solid:
          "h-auto gap-1 border bg-background p-1 group-data-[orientation=horizontal]/tabs:h-auto",
        soft: "h-auto gap-1 bg-background p-1 group-data-[orientation=horizontal]/tabs:h-auto",
        outline:
          "h-auto gap-1 bg-background p-1 group-data-[orientation=horizontal]/tabs:h-auto",
        sharp:
          "h-auto gap-0 rounded-none border-b bg-transparent p-0 group-data-[orientation=horizontal]/tabs:h-auto group-data-[orientation=vertical]/tabs:border-r group-data-[orientation=vertical]/tabs:border-b-0",
        lifted:
          "h-auto justify-start gap-1 rounded-none border-b bg-transparent p-0 group-data-[orientation=horizontal]/tabs:h-auto",
        rail: "h-auto gap-0 rounded-none bg-transparent p-0 group-data-[orientation=horizontal]/tabs:h-auto",
        "line-hover":
          "h-auto gap-0 rounded-none border-b bg-transparent p-0 group-data-[orientation=horizontal]/tabs:h-auto",
        glide:
          "relative h-auto gap-1 rounded-none border-b bg-transparent p-0 group-data-[orientation=horizontal]/tabs:h-auto",
        expand:
          "h-auto gap-1 bg-muted p-1 group-data-[orientation=horizontal]/tabs:h-auto",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
)

type TabsListVariant = NonNullable<VariantProps<typeof tabsListVariants>["variant"]>

function TabsList({
  className,
  variant = "default",
  ref,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.List> &
  VariantProps<typeof tabsListVariants>) {
  const listRef = React.useRef<HTMLDivElement | null>(null)
  const barRef = React.useRef<HTMLSpanElement | null>(null)
  const shownRef = React.useRef(false)
  const { ref: motionRef, shouldAnimate } = useMotionConfig<HTMLDivElement>()
  const resolved: TabsListVariant = variant ?? "default"

  const setListRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      listRef.current = node
      motionRef(node)
      if (typeof ref === "function") ref(node)
      else if (ref) ref.current = node
    },
    [motionRef, ref],
  )

  useIsomorphicLayoutEffect(() => {
    if (resolved !== "glide") return
    const list = listRef.current
    const bar = barRef.current
    if (!list || !bar) return

    const place = () => {
      const active = list.querySelector<HTMLElement>(
        '[data-slot="tabs-trigger"][data-state="active"]',
      )
      if (!active || active.offsetWidth === 0) {
        bar.style.opacity = "0"
        shownRef.current = false
        return
      }
      const instant = !shouldAnimate || !shownRef.current
      bar.style.transition = instant ? "none" : ""
      bar.style.opacity = "1"
      bar.style.width = `${active.offsetWidth}px`
      bar.style.transform = `translateX(${active.offsetLeft}px)`
      if (instant) void bar.offsetHeight
      bar.style.transition = shouldAnimate ? "" : "none"
      shownRef.current = true
    }

    place()
    const resize = new ResizeObserver(place)
    resize.observe(list)
    list.querySelectorAll('[data-slot="tabs-trigger"]').forEach((trigger) => {
      resize.observe(trigger)
    })
    const mutations = new MutationObserver(place)
    mutations.observe(list, {
      attributes: true,
      subtree: true,
      attributeFilter: ["data-state"],
    })
    return () => {
      mutations.disconnect()
      resize.disconnect()
    }
  }, [resolved, shouldAnimate])

  return (
    <TabsPrimitive.List
      ref={setListRef}
      {...props}
      data-slot="tabs-list"
      data-variant={resolved}
      className={cn(tabsListVariants({ variant: resolved }), className)}
    >
      {props.children}
      {resolved === "glide" ? (
        <span
          ref={barRef}
          aria-hidden
          data-slot="tabs-glide"
          className="pointer-events-none absolute bottom-0 left-0 h-0.5 bg-foreground opacity-0 transition-[transform,width] duration-200 ease-out motion-reduce:transition-none"
        />
      ) : null}
    </TabsPrimitive.List>
  )
}

function TabsTrigger({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(
        "relative inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center gap-1.5 rounded-md border border-transparent px-2 py-1 text-sm font-medium whitespace-nowrap text-foreground/60 transition-all group-data-[orientation=vertical]/tabs:w-full group-data-[orientation=vertical]/tabs:justify-start hover:text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-1 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 dark:text-muted-foreground dark:hover:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        "group-data-[variant=default]/tabs-list:data-[state=active]:bg-background group-data-[variant=default]/tabs-list:data-[state=active]:text-foreground group-data-[variant=default]/tabs-list:data-[state=active]:shadow-sm dark:group-data-[variant=default]/tabs-list:data-[state=active]:border-input dark:group-data-[variant=default]/tabs-list:data-[state=active]:bg-input/30 dark:group-data-[variant=default]/tabs-list:data-[state=active]:text-foreground",
        "group-data-[variant=line]/tabs-list:bg-transparent group-data-[variant=line]/tabs-list:shadow-none group-data-[variant=line]/tabs-list:data-[state=active]:bg-transparent group-data-[variant=line]/tabs-list:data-[state=active]:text-foreground dark:group-data-[variant=line]/tabs-list:data-[state=active]:border-transparent dark:group-data-[variant=line]/tabs-list:data-[state=active]:bg-transparent",
        "after:absolute after:bg-foreground after:opacity-0 after:transition-opacity group-data-[orientation=horizontal]/tabs:after:inset-x-0 group-data-[orientation=horizontal]/tabs:after:bottom-[-5px] group-data-[orientation=horizontal]/tabs:after:h-0.5 group-data-[orientation=vertical]/tabs:after:inset-y-0 group-data-[orientation=vertical]/tabs:after:-right-1 group-data-[orientation=vertical]/tabs:after:w-0.5 group-data-[variant=line]/tabs-list:data-[state=active]:after:opacity-100",
        "group-data-[variant=solid]/tabs-list:shadow-none group-data-[variant=solid]/tabs-list:hover:bg-muted group-data-[variant=solid]/tabs-list:data-[state=active]:border-transparent group-data-[variant=solid]/tabs-list:data-[state=active]:bg-primary group-data-[variant=solid]/tabs-list:data-[state=active]:text-primary-foreground group-data-[variant=solid]/tabs-list:data-[state=active]:hover:bg-primary",
        "group-data-[variant=soft]/tabs-list:shadow-none group-data-[variant=soft]/tabs-list:data-[state=active]:bg-primary/20 group-data-[variant=soft]/tabs-list:data-[state=active]:text-primary dark:group-data-[variant=soft]/tabs-list:data-[state=active]:border-transparent dark:group-data-[variant=soft]/tabs-list:data-[state=active]:bg-primary/20",
        "group-data-[variant=outline]/tabs-list:data-[state=active]:border-border group-data-[variant=outline]/tabs-list:data-[state=active]:bg-background group-data-[variant=outline]/tabs-list:data-[state=active]:shadow-none dark:group-data-[variant=outline]/tabs-list:data-[state=active]:border-border dark:group-data-[variant=outline]/tabs-list:data-[state=active]:bg-background",
        "group-data-[variant=sharp]/tabs-list:-mb-px group-data-[variant=sharp]/tabs-list:rounded-none group-data-[variant=sharp]/tabs-list:border group-data-[variant=sharp]/tabs-list:bg-transparent group-data-[variant=sharp]/tabs-list:shadow-none group-data-[variant=sharp]/tabs-list:after:hidden group-data-[variant=sharp]/tabs-list:data-[state=active]:border-primary group-data-[variant=sharp]/tabs-list:data-[state=active]:bg-background group-data-[orientation=vertical]/tabs:group-data-[variant=sharp]/tabs-list:mb-0 group-data-[orientation=vertical]/tabs:group-data-[variant=sharp]/tabs-list:-mr-px",
        "group-data-[variant=lifted]/tabs-list:bg-transparent group-data-[variant=lifted]/tabs-list:shadow-none group-data-[variant=lifted]/tabs-list:data-[state=active]:-mb-0.75 group-data-[variant=lifted]/tabs-list:data-[state=active]:rounded-b-none group-data-[variant=lifted]/tabs-list:data-[state=active]:border group-data-[variant=lifted]/tabs-list:data-[state=active]:border-b-2 group-data-[variant=lifted]/tabs-list:data-[state=active]:border-border group-data-[variant=lifted]/tabs-list:data-[state=active]:border-b-background group-data-[variant=lifted]/tabs-list:data-[state=active]:bg-background",
        "group-data-[variant=rail]/tabs-list:justify-start group-data-[variant=rail]/tabs-list:rounded-none group-data-[variant=rail]/tabs-list:border-0 group-data-[variant=rail]/tabs-list:border-l-2 group-data-[variant=rail]/tabs-list:border-transparent group-data-[variant=rail]/tabs-list:bg-transparent group-data-[variant=rail]/tabs-list:shadow-none group-data-[variant=rail]/tabs-list:after:hidden group-data-[variant=rail]/tabs-list:data-[state=active]:border-primary group-data-[variant=rail]/tabs-list:data-[state=active]:bg-transparent",
        "group-data-[variant=line-hover]/tabs-list:rounded-none group-data-[variant=line-hover]/tabs-list:border-0 group-data-[variant=line-hover]/tabs-list:bg-transparent group-data-[variant=line-hover]/tabs-list:shadow-none group-data-[variant=line-hover]/tabs-list:data-[state=active]:bg-transparent group-data-[variant=line-hover]/tabs-list:data-[state=active]:text-foreground group-data-[variant=line-hover]/tabs-list:after:bottom-0 group-data-[variant=line-hover]/tabs-list:data-[state=active]:after:opacity-100 group-data-[variant=line-hover]/tabs-list:hover:after:bg-muted-foreground/40 group-data-[variant=line-hover]/tabs-list:hover:after:opacity-100 group-data-[variant=line-hover]/tabs-list:data-[state=active]:hover:after:bg-foreground",
        "group-data-[variant=glide]/tabs-list:rounded-none group-data-[variant=glide]/tabs-list:border-0 group-data-[variant=glide]/tabs-list:bg-transparent group-data-[variant=glide]/tabs-list:shadow-none group-data-[variant=glide]/tabs-list:after:hidden group-data-[variant=glide]/tabs-list:data-[state=active]:bg-transparent group-data-[variant=glide]/tabs-list:data-[state=active]:text-foreground",
        "group-data-[variant=expand]/tabs-list:h-8 group-data-[variant=expand]/tabs-list:w-8 group-data-[variant=expand]/tabs-list:flex-none group-data-[variant=expand]/tabs-list:justify-start group-data-[variant=expand]/tabs-list:gap-0 group-data-[variant=expand]/tabs-list:overflow-hidden group-data-[variant=expand]/tabs-list:px-2 group-data-[variant=expand]/tabs-list:transition-[width,padding,gap] group-data-[variant=expand]/tabs-list:duration-200 group-data-[variant=expand]/tabs-list:motion-reduce:transition-none group-data-[variant=expand]/tabs-list:data-[state=active]:w-24 group-data-[variant=expand]/tabs-list:data-[state=active]:gap-1.5",
        className,
      )}
      {...props}
    />
  )
}

function TabsContent({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn(
        "flex-1 outline-none",
        "group-data-[transition=on]/tabs:data-[state=active]:animate-in group-data-[transition=on]/tabs:data-[state=active]:fade-in-0 group-data-[transition=on]/tabs:data-[state=active]:slide-in-from-bottom-1 group-data-[transition=on]/tabs:motion-reduce:animate-none",
        className,
      )}
      {...props}
    />
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants }
