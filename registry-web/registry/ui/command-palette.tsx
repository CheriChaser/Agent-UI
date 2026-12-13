"use client"

import * as React from "react"
import {
  Autocomplete as AriaAutocomplete,
  Button as AriaButton,
  Dialog as AriaDialog,
  Header as AriaHeader,
  Input as AriaInput,
  Menu as AriaMenu,
  MenuItem as AriaMenuItem,
  MenuSection as AriaMenuSection,
  Modal as AriaModal,
  ModalOverlay as AriaModalOverlay,
  SearchField as AriaSearchField,
  useFilter,
} from "react-aria-components"
import type { Key, MenuItemProps as AriaMenuItemProps } from "react-aria-components"
import { ArrowDownIcon, ArrowUpIcon, CornerDownLeftIcon, SearchIcon, XIcon } from "lucide-react"

import { useDirection } from "@/registry/ui/direction"
import { Kbd } from "@/registry/ui/kbd"
import { ScrollFade, useScrollFade } from "@/registry/ui/scroll-fade"
import { cn } from "@/registry/lib/utils"

/**
 * Searchable command palette. ⌘K / Ctrl+K opens it; arrows move a single
 * highlight; Enter runs the row. The highlight and the list height are written
 * to the DOM so filtering does not re-render every row.
 */

type IconComponent = React.ComponentType<{
  className?: string
  "aria-hidden"?: boolean | "true" | "false"
}>

const HighlightContext = React.createContext<{
  show: (row: HTMLElement) => void
  release: (row: HTMLElement) => void
} | null>(null)

function HighlightAnchor() {
  const highlight = React.useContext(HighlightContext)
  const ref = React.useRef<HTMLSpanElement>(null)
  React.useLayoutEffect(() => {
    const row = ref.current?.closest<HTMLElement>('[role="menuitem"]')
    if (!highlight || !row) return
    highlight.show(row)
    return () => highlight.release(row)
  }, [highlight])
  return <span ref={ref} hidden />
}

export interface CommandPaletteProps {
  isOpen?: boolean
  defaultOpen?: boolean
  onOpenChange?: (isOpen: boolean) => void
  /** Letter that toggles the palette with ⌘ / Ctrl. `false` turns the shortcut off. */
  shortcut?: string | false
  "aria-label"?: string
  placeholder?: string
  inputValue?: string
  onInputChange?: (value: string) => void
  /** `null` shows children as given. Default: locale-aware contains. */
  filter?: ((textValue: string, inputValue: string) => boolean) | null
  onAction?: (key: Key) => void
  emptyState?: React.ReactNode
  /** Hint row under the list. `false` hides it. */
  footer?: React.ReactNode | false
  className?: string
  children: React.ReactNode
}

export function CommandPalette({
  isOpen: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  shortcut = "k",
  "aria-label": ariaLabel = "命令面板",
  placeholder = "输入命令或搜索…",
  inputValue: controlledInput,
  onInputChange,
  filter,
  onAction,
  emptyState = "没有匹配结果",
  footer,
  className,
  children,
}: CommandPaletteProps) {
  const direction = useDirection()
  const { contains } = useFilter({ sensitivity: "base" })
  const fade = useScrollFade()
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen)
  const [uncontrolledInput, setUncontrolledInput] = React.useState("")
  const isOpen = controlledOpen ?? uncontrolledOpen
  const inputValue = controlledInput ?? uncontrolledInput
  const isOpenRef = React.useRef(isOpen)
  isOpenRef.current = isOpen

  const frameRef = React.useRef<HTMLDivElement>(null)
  const listRef = React.useRef<HTMLDivElement>(null)
  const trackRef = React.useRef<HTMLDivElement>(null)
  const glowRef = React.useRef<HTMLDivElement>(null)
  const rowRef = React.useRef<HTMLElement | null>(null)
  const shownRef = React.useRef(false)

  const place = React.useCallback(() => {
    const glow = glowRef.current
    const row = rowRef.current
    if (!glow) return
    if (!row || !row.isConnected) {
      glow.style.opacity = "0"
      shownRef.current = false
      return
    }
    const geometry = `translate(${row.offsetLeft}px, ${row.offsetTop}px)`
    if (!shownRef.current) {
      glow.style.transition = "none"
      glow.style.transform = geometry
      glow.style.width = `${row.offsetWidth}px`
      glow.style.height = `${row.offsetHeight}px`
      void glow.offsetHeight
      glow.style.transition = ""
    }
    glow.style.transform = geometry
    glow.style.width = `${row.offsetWidth}px`
    glow.style.height = `${row.offsetHeight}px`
    glow.style.opacity = "1"
    shownRef.current = true
  }, [])

  const resize = React.useCallback((animate: boolean) => {
    const frame = frameRef.current
    if (!frame) return
    const from = frame.style.height
    frame.style.height = "auto"
    const to = `${frame.offsetHeight}px`
    if (!animate || !from || from === to) {
      frame.style.height = to
      return
    }
    frame.style.height = from
    void frame.offsetHeight
    frame.style.height = to
  }, [])

  const highlight = React.useRef({
    show: (row: HTMLElement) => {
      rowRef.current = row
      place()
    },
    release: (row: HTMLElement) => {
      if (rowRef.current !== row) return
      rowRef.current = null
      place()
    },
  }).current

  React.useLayoutEffect(() => {
    if (!isOpen) return
    const list = listRef.current
    if (!list) return
    shownRef.current = false
    resize(false)
    place()
    let settled = false
    const settle = window.setTimeout(() => {
      settled = true
    }, 240)
    let frame = 0
    const observer = new MutationObserver(() => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        resize(settled)
        place()
      })
    })
    observer.observe(list, { childList: true, subtree: true })
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      window.clearTimeout(settle)
    }
  }, [isOpen, place, resize])

  const setOpen = React.useCallback(
    (next: boolean) => {
      setUncontrolledOpen(next)
      onOpenChange?.(next)
    },
    [onOpenChange]
  )
  const prevOpen = React.useRef(isOpen)
  React.useLayoutEffect(() => {
    if (isOpen && !prevOpen.current) {
      setUncontrolledInput("")
      onInputChange?.("")
      fade.reset()
    }
    prevOpen.current = isOpen
  }, [isOpen, onInputChange, fade.reset])
  const setOpenRef = React.useRef(setOpen)
  setOpenRef.current = setOpen

  React.useEffect(() => {
    if (shortcut === false) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== shortcut.toLowerCase()) return
      event.preventDefault()
      setOpenRef.current(!isOpenRef.current)
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [shortcut])

  return (
    <AriaModalOverlay
      isOpen={isOpen}
      onOpenChange={setOpen}
      isDismissable
      dir={direction}
      data-slot="command-palette"
      className="group/palette fixed inset-x-0 top-0 z-50 flex h-dvh items-start justify-center px-4 pt-[12vh]"
    >
      <div
        aria-hidden
        className="absolute inset-0 bg-foreground/20 backdrop-blur-[2px] transition-opacity duration-150 ease-out motion-reduce:transition-none group-data-[entering]/palette:opacity-0 group-data-[exiting]/palette:opacity-0 dark:bg-background/70"
      />
      <AriaModal
        className={cn(
          "relative flex max-h-[min(32rem,76vh)] w-full max-w-lg flex-col outline-none",
          "transition-[opacity,translate,scale,filter] duration-200 ease-out motion-reduce:transition-none",
          "data-[entering]:opacity-0 data-[exiting]:opacity-0",
          "motion-safe:data-[entering]:translate-y-2.5 motion-safe:data-[entering]:scale-[0.98] motion-safe:data-[entering]:blur-[4px]",
          "motion-safe:data-[exiting]:translate-y-2 motion-safe:data-[exiting]:scale-[0.98] motion-safe:data-[exiting]:blur-[3px]"
        )}
      >
        <AriaDialog
          aria-label={ariaLabel}
          className={cn(
            "flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-border bg-popover text-popover-foreground shadow-md outline-none",
            className
          )}
        >
          <AriaAutocomplete
            inputValue={inputValue}
            onInputChange={(value) => {
              setUncontrolledInput(value)
              onInputChange?.(value)
            }}
            {...(filter === null ? {} : { filter: filter ?? contains })}
          >
            <AriaSearchField
              aria-label={ariaLabel}
              autoFocus
              className="group/search flex h-10 shrink-0 items-center gap-2.5 border-b border-border ps-3.5 pe-2.5"
            >
              <SearchIcon
                className="size-4 shrink-0 text-muted-foreground transition-colors duration-150 motion-reduce:transition-none group-data-[empty]/search:text-muted-foreground/70"
                aria-hidden
              />
              <AriaInput
                placeholder={placeholder}
                className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
              />
              <AriaButton
                aria-label="清除搜索"
                className={cn(
                  "flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground outline-none",
                  "transition-[opacity,scale,color] duration-150 ease-out motion-reduce:transition-none hover:text-foreground",
                  "focus-visible:ring-2 focus-visible:ring-ring",
                  "group-data-[empty]/search:pointer-events-none group-data-[empty]/search:opacity-0 motion-safe:group-data-[empty]/search:scale-50"
                )}
              >
                <XIcon className="size-3.5" aria-hidden />
              </AriaButton>
            </AriaSearchField>
            <div
              ref={frameRef}
              className="relative flex min-h-0 flex-col transition-[height] duration-200 ease-out motion-reduce:transition-none"
            >
              <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
                <div ref={trackRef} className="absolute inset-x-0 top-0">
                  <div
                    ref={glowRef}
                    className="absolute top-0 left-0 rounded-lg bg-accent opacity-0 transition-[transform,height,width,opacity] duration-150 ease-out motion-reduce:transition-none"
                  />
                </div>
              </div>
              <HighlightContext.Provider value={highlight}>
                <AriaMenu
                  ref={listRef}
                  aria-label={ariaLabel}
                  onScroll={(event) => {
                    fade.onScroll(event)
                    if (trackRef.current) {
                      trackRef.current.style.transform = `translateY(${-event.currentTarget.scrollTop}px)`
                    }
                  }}
                  onAction={(key) => {
                    setOpen(false)
                    onAction?.(key)
                  }}
                  renderEmptyState={() => (
                    <div className="flex min-h-28 flex-col items-center justify-center gap-1 px-4 text-center text-sm text-muted-foreground">
                      {emptyState}
                    </div>
                  )}
                  className="relative flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto overscroll-contain p-1.5 outline-none [scrollbar-width:thin]"
                >
                  {children}
                </AriaMenu>
              </HighlightContext.Provider>
              <ScrollFade nodeRef={fade.nodeRef} />
            </div>
          </AriaAutocomplete>
          {footer === false ? null : (
            <div className="flex h-9 shrink-0 items-center justify-between gap-3 border-t border-border px-3.5 text-xs text-muted-foreground">
              {footer ?? (
                <>
                  <span className="flex items-center gap-1.5">
                    <Kbd aria-label="向上">
                      <ArrowUpIcon aria-hidden />
                    </Kbd>
                    <Kbd aria-label="向下">
                      <ArrowDownIcon aria-hidden />
                    </Kbd>
                    移动
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Kbd aria-label="回车">
                      <CornerDownLeftIcon aria-hidden />
                    </Kbd>
                    选择
                  </span>
                </>
              )}
            </div>
          )}
        </AriaDialog>
      </AriaModal>
    </AriaModalOverlay>
  )
}

export interface CommandPaletteItemProps extends Omit<AriaMenuItemProps, "children" | "className"> {
  icon?: IconComponent
  description?: React.ReactNode
  shortcut?: string
  className?: string
  children: React.ReactNode
}

export function CommandPaletteItem({
  icon: Icon,
  description,
  shortcut,
  className,
  children,
  ...props
}: CommandPaletteItemProps) {
  return (
    <AriaMenuItem
      {...props}
      data-slot="command-palette-item"
      {...(props.textValue !== undefined
        ? { textValue: props.textValue }
        : typeof children === "string"
          ? { textValue: children }
          : {})}
      className={cn(
        "flex w-full shrink-0 cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-start text-sm outline-none",
        "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
        className
      )}
    >
      {({ isFocused }) => (
        <>
          {isFocused ? <HighlightAnchor /> : null}
          <span className="flex min-w-0 flex-1 items-center gap-2.5">
            {Icon ? <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden /> : null}
            <span className="min-w-0 flex-1 truncate text-foreground">{children}</span>
          </span>
          {description ? (
            <span className="shrink-0 truncate text-xs text-muted-foreground">{description}</span>
          ) : null}
          {shortcut ? <Kbd>{shortcut}</Kbd> : null}
        </>
      )}
    </AriaMenuItem>
  )
}

export interface CommandPaletteSectionProps {
  title?: React.ReactNode
  className?: string
  children: React.ReactNode
}

export function CommandPaletteSection({ title, className, children }: CommandPaletteSectionProps) {
  return (
    <AriaMenuSection
      data-slot="command-palette-section"
      className={cn("flex flex-col gap-0.5 [&:not(:first-child)]:pt-1.5", className)}
    >
      {title ? (
        <AriaHeader className="px-2 pt-1 pb-0.5 text-xs font-medium text-muted-foreground">{title}</AriaHeader>
      ) : null}
      {children}
    </AriaMenuSection>
  )
}
