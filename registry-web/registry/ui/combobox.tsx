"use client"

import * as React from "react"
import {
  Button as AriaButton,
  ComboBox as AriaComboBox,
  ComboBoxStateContext as AriaComboBoxStateContext,
  ComboBoxValue as AriaComboBoxValue,
  Group as AriaGroup,
  Header as AriaHeader,
  Input as AriaInput,
  Label as AriaLabel,
  ListBox as AriaListBox,
  ListBoxItem as AriaListBoxItem,
  ListBoxSection as AriaListBoxSection,
  Popover as AriaPopover,
} from "react-aria-components"
import type {
  ComboBoxProps as AriaComboBoxProps,
  Key,
  ListBoxItemProps as AriaListBoxItemProps,
  ListBoxSectionProps as AriaListBoxSectionProps,
} from "react-aria-components"
import { CheckIcon, ChevronDownIcon, XIcon } from "lucide-react"

import { CHIP_COLORS, type ChipColor } from "@/registry/ui/chip"
import { useDirection } from "@/registry/ui/direction"
import {
  MENU_ITEM,
  MENU_ITEM_ACTIVE,
  MENU_ITEM_COMPACT,
  MENU_ITEMS_CONTAINER,
  MENU_POPOVER_COMPACT,
  MENU_POPOVER_SURFACE,
} from "@/registry/lib/menu-styles"
import { ScrollFade, useScrollFade } from "@/registry/ui/scroll-fade"
import { cn } from "@/registry/lib/utils"

/**
 * Filterable combobox. `selectionMode="multiple"` keeps the list open and
 * turns each pick into a removable tag. Single mode marks the chosen row.
 */

type IconComponent = React.ComponentType<{
  className?: string
  "aria-hidden"?: boolean | "true" | "false"
}>

export type ComboBoxSelectionMode = "single" | "multiple"
type FieldSize = "medium" | "small"

const SizeContext = React.createContext<FieldSize>("medium")

export interface ComboBoxProps<T extends object, M extends ComboBoxSelectionMode = "single">
  extends Omit<AriaComboBoxProps<T, M>, "className" | "children"> {
  /** Static rows, or a render function when `items` / `defaultItems` is set. */
  children: React.ReactNode | ((item: T) => React.ReactNode)
  label?: React.ReactNode
  hint?: React.ReactNode
  placeholder?: string
  leadingIcon?: IconComponent
  /** `medium` is 36px, `small` is 32px. */
  size?: FieldSize
  emptyMessage?: React.ReactNode
  renderTag?: (item: T, text: string) => React.ReactNode
  tagColor?: ChipColor | ((item: T) => ChipColor | undefined)
  removeTagLabel?: (text: string) => string
  className?: string
  popoverClassName?: string
  ref?: React.Ref<HTMLDivElement>
}

const defaultRemoveTagLabel = (text: string) => `移除${text}`

function fieldClassName(
  state: { isFocusWithin: boolean; isInvalid: boolean; isDisabled: boolean },
  size: FieldSize
) {
  return cn(
    "flex w-full min-w-0 items-center gap-2 rounded-md border border-input bg-transparent px-3 text-sm shadow-xs outline-none dark:bg-input/30",
    size === "small" ? "min-h-8" : "min-h-9",
    "transition-[color,box-shadow,border-color] motion-reduce:transition-none",
    state.isFocusWithin && "border-ring ring-[3px] ring-ring/50",
    state.isInvalid && "border-destructive ring-destructive/20 dark:ring-destructive/40",
    state.isDisabled && "cursor-not-allowed opacity-50"
  )
}

export function ComboBox<T extends object, M extends ComboBoxSelectionMode = "single">({
  label,
  hint,
  placeholder,
  leadingIcon,
  size,
  emptyMessage = "没有匹配结果",
  renderTag,
  tagColor,
  removeTagLabel = defaultRemoveTagLabel,
  className,
  popoverClassName,
  children,
  ref,
  ...props
}: ComboBoxProps<T, M>) {
  const direction = useDirection()
  const fieldRef = React.useRef<HTMLDivElement>(null)
  const fade = useScrollFade()
  const [fieldWidth, setFieldWidth] = React.useState<number>()
  const isMultiple = props.selectionMode === "multiple"

  React.useEffect(() => {
    const field = fieldRef.current
    if (!field) return
    const observer = new ResizeObserver(() => setFieldWidth(field.offsetWidth))
    observer.observe(field)
    return () => observer.disconnect()
  }, [])

  return (
    <SizeContext.Provider value={size ?? "medium"}>
      <AriaComboBox
        ref={ref}
        data-slot="combobox"
        allowsEmptyCollection
        {...props}
        {...(isMultiple ? { allowsCustomValue: false } : {})}
        {...(!isMultiple && props.allowsCustomValue !== undefined ? { allowsCustomValue: props.allowsCustomValue } : {})}
        className={cn("group flex w-full flex-col gap-1.5", className)}
        onOpenChange={(isOpen, trigger) => {
          if (isOpen) fade.reset()
          props.onOpenChange?.(isOpen, trigger)
        }}
      >
        {({ isOpen, isRequired, isInvalid, isDisabled, isReadOnly }) => {
          const toggle = (
            <AriaButton
              className={({ isFocusVisible }) =>
                cn(
                  "-m-1 flex shrink-0 cursor-pointer items-center justify-center rounded-md p-1 text-muted-foreground outline-none",
                  isFocusVisible && "ring-2 ring-ring"
                )
              }
            >
              <ChevronDownIcon
                className={cn(
                  "size-4 transition-transform duration-200 ease-out motion-reduce:transition-none",
                  isOpen && "rotate-180"
                )}
              />
            </AriaButton>
          )

          return (
            <>
              {label ? (
                <AriaLabel className="flex items-center gap-1 text-sm font-medium text-foreground">
                  {label}
                  {isRequired ? <span className="text-destructive">*</span> : null}
                </AriaLabel>
              ) : null}
              {isMultiple ? (
                <TagField
                  fieldRef={fieldRef}
                  size={size}
                  placeholder={placeholder}
                  leadingIcon={leadingIcon}
                  renderTag={renderTag}
                  tagColor={tagColor}
                  removeTagLabel={removeTagLabel}
                  isLocked={isDisabled || isReadOnly}
                  isDisabled={isDisabled}
                  toggle={toggle}
                />
              ) : (
                <AriaGroup
                  ref={fieldRef}
                  data-slot="combobox-input"
                  className={(fieldState) => fieldClassName(fieldState, size ?? "medium")}
                >
                  {leadingIcon ? (
                    <Leading icon={leadingIcon} />
                  ) : null}
                  <AriaInput
                    {...(placeholder === undefined ? {} : { placeholder })}
                    className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
                  />
                  {toggle}
                </AriaGroup>
              )}
              {hint ? (
                <p className={cn("text-xs text-muted-foreground", isInvalid && "text-destructive")}>{hint}</p>
              ) : null}
              <AriaPopover
                triggerRef={fieldRef}
                dir={direction}
                offset={4}
                data-slot="combobox-content"
                {...(fieldWidth ? { style: { width: fieldWidth } } : {})}
                className={cn(
                  MENU_POPOVER_SURFACE,
                  MENU_POPOVER_COMPACT,
                  "flex flex-col overflow-hidden p-0",
                  popoverClassName
                )}
              >
                <div className="relative flex min-h-0 flex-col">
                  <AriaListBox
                    onScroll={fade.onScroll}
                    renderEmptyState={() => (
                      <div className={cn(MENU_ITEM_COMPACT, "text-sm text-muted-foreground")}>{emptyMessage}</div>
                    )}
                    className={cn(
                      MENU_ITEMS_CONTAINER,
                      "max-h-60 min-h-0 scroll-pt-6 scroll-pb-1 overflow-y-auto overscroll-contain p-1"
                    )}
                  >
                    {children}
                  </AriaListBox>
                  <ScrollFade nodeRef={fade.nodeRef} />
                </div>
              </AriaPopover>
            </>
          )
        }}
      </AriaComboBox>
    </SizeContext.Provider>
  )
}

function Leading({ icon: Icon }: { icon: IconComponent }) {
  return <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
}

interface TagFieldProps<T extends object> {
  fieldRef: React.RefObject<HTMLDivElement | null>
  size?: FieldSize | undefined
  placeholder?: string | undefined
  leadingIcon?: IconComponent | undefined
  renderTag?: ((item: T, text: string) => React.ReactNode) | undefined
  tagColor?: ChipColor | ((item: T) => ChipColor | undefined) | undefined
  removeTagLabel: (text: string) => string
  isLocked: boolean
  isDisabled: boolean
  toggle: React.ReactNode
}

function TagField<T extends object>({
  fieldRef,
  size = "medium",
  placeholder,
  leadingIcon: LeadingIcon,
  renderTag,
  tagColor,
  removeTagLabel,
  isLocked,
  isDisabled,
  toggle,
}: TagFieldProps<T>) {
  const state = React.useContext(AriaComboBoxStateContext)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const selected: TagSource<T>[] = (state?.selectedItems ?? []).map((node) => ({
    key: node.key,
    text: node.textValue,
    item: (node.value as T | null | undefined) ?? null,
  }))
  const { tags, onExited } = useTagPresence(selected)
  const current = new Map(selected.map((source) => [source.key, source]))
  const hasTags = tags.length > 0

  const remove = (key: Key) => {
    if (!state || isLocked) return
    state.setValue(selected.map((source) => source.key).filter((selectedKey) => selectedKey !== key))
  }

  return (
    <AriaGroup
      ref={fieldRef}
      data-slot="combobox-input"
      className={(fieldState) =>
        cn(
          fieldClassName(fieldState, size),
          "h-auto cursor-text items-start",
          size === "small" ? "py-1" : "py-1.5",
          isDisabled && "cursor-not-allowed"
        )
      }
      onMouseDown={(event) => {
        if (event.target instanceof Element && event.target.closest("input, button")) return
        event.preventDefault()
        inputRef.current?.focus()
      }}
    >
      <div className="flex min-w-0 flex-1 items-start gap-1.5">
        {LeadingIcon ? <LeadingIcon className="my-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden /> : null}
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1">
          {tags.map((tag) => {
            const live = current.get(tag.key) ?? tag
            const color = typeof tagColor === "function" ? (live.item != null ? tagColor(live.item) : undefined) : tagColor
            return (
              <SelectedTag
                key={tag.key}
                tagKey={tag.key}
                isLeaving={tag.isLeaving}
                animatesIn={tag.animatesIn}
                onExited={onExited}
                onRemove={isLocked || tag.isLeaving ? undefined : remove}
                removeLabel={removeTagLabel(live.text)}
                color={color}
                isDisabled={isDisabled}
              >
                {renderTag && live.item != null ? (
                  renderTag(live.item, live.text)
                ) : (
                  <span className="truncate">{live.text}</span>
                )}
              </SelectedTag>
            )
          })}
          <AriaInput
            ref={inputRef}
            {...(hasTags || placeholder === undefined ? {} : { placeholder })}
            onKeyDown={(event) => {
              if (event.key !== "Backspace" || event.repeat || event.currentTarget.value !== "" || isLocked) return
              const last = selected[selected.length - 1]
              if (last) remove(last.key)
            }}
            className={cn(
              "h-6 min-w-12 flex-1 bg-transparent text-start text-sm text-foreground outline-none placeholder:text-muted-foreground",
              hasTags || !LeadingIcon ? "ps-1" : "ps-0"
            )}
          />
        </div>
      </div>
      <AriaComboBoxValue className="sr-only" />
      <div className="flex h-6 shrink-0 items-center">{toggle}</div>
    </AriaGroup>
  )
}

interface TagSource<T> {
  key: Key
  text: string
  item: T | null
}

interface PresentTag<T> extends TagSource<T> {
  isLeaving: boolean
  animatesIn: boolean
}

function useTagPresence<T>(selected: TagSource<T>[]) {
  const [tags, setTags] = React.useState<PresentTag<T>[]>(() =>
    selected.map((source) => ({ ...source, isLeaving: false, animatesIn: false }))
  )

  const sources = new Map(selected.map((source) => [source.key, source]))
  const present = tags.filter((tag) => !tag.isLeaving)
  if (present.length !== sources.size || present.some((tag) => !sources.has(tag.key))) {
    const known = new Set(tags.map((tag) => tag.key))
    setTags([
      ...tags.map((tag) => ({
        ...tag,
        ...sources.get(tag.key),
        isLeaving: !sources.has(tag.key),
      })),
      ...selected
        .filter((source) => !known.has(source.key))
        .map((source) => ({ ...source, isLeaving: false, animatesIn: true })),
    ])
  }

  const onExited = React.useCallback((key: Key) => {
    setTags((currentTags) => currentTags.filter((tag) => !(tag.key === key && tag.isLeaving)))
  }, [])

  return { tags, onExited }
}

const TAG_GAP = 4
const TAG_EASING = "cubic-bezier(0.2, 0, 0, 1)"

function tagKeyframes(width: number): Keyframe[] {
  return [
    { width: "0px", marginInlineEnd: `-${TAG_GAP}px`, opacity: 0, filter: "blur(2px)" },
    { width: `${width}px`, marginInlineEnd: "0px", opacity: 1, filter: "blur(0px)" },
  ]
}

function animateTag(wrapper: HTMLElement, direction: "in" | "out") {
  if (typeof wrapper.animate !== "function" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return null
  }
  const pill = wrapper.firstElementChild instanceof HTMLElement ? wrapper.firstElementChild : null
  const unpin = () => {
    if (!pill) return
    pill.style.width = ""
    pill.style.maxWidth = ""
  }
  for (const running of wrapper.getAnimations()) running.cancel()
  unpin()
  const width = wrapper.offsetWidth
  if (pill) {
    pill.style.width = `${width}px`
    pill.style.maxWidth = "none"
  }
  const keyframes = tagKeyframes(width)
  const animation = wrapper.animate(direction === "in" ? keyframes : keyframes.toReversed(), {
    duration: direction === "in" ? 200 : 180,
    easing: TAG_EASING,
    fill: direction === "in" ? "none" : "forwards",
  })
  return { animation, unpin }
}

interface SelectedTagProps {
  tagKey: Key
  isLeaving: boolean
  animatesIn: boolean
  onExited: (key: Key) => void
  onRemove?: ((key: Key) => void) | undefined
  removeLabel: string
  color?: ChipColor | undefined
  isDisabled: boolean
  children: React.ReactNode
}

function SelectedTag({
  tagKey,
  isLeaving,
  animatesIn,
  onExited,
  onRemove,
  removeLabel,
  color,
  isDisabled,
  children,
}: SelectedTagProps) {
  const ref = React.useRef<HTMLSpanElement>(null)

  React.useLayoutEffect(() => {
    const wrapper = ref.current
    if (!wrapper || !animatesIn) return
    const running = animateTag(wrapper, "in")
    if (!running) return
    running.animation.finished.then(running.unpin, () => {})
    return () => {
      running.animation.cancel()
      running.unpin()
    }
  }, [animatesIn])

  React.useLayoutEffect(() => {
    const wrapper = ref.current
    if (!wrapper || !isLeaving) return
    const running = animateTag(wrapper, "out")
    if (!running) {
      onExited(tagKey)
      return
    }
    let isCurrent = true
    running.animation.finished.then(() => {
      if (isCurrent) onExited(tagKey)
    }, () => {})
    return () => {
      isCurrent = false
      running.animation.cancel()
      running.unpin()
    }
  }, [isLeaving, onExited, tagKey])

  return (
    <span ref={ref} className="inline-flex max-w-full shrink-0 overflow-hidden rounded-md">
      <span
        className={cn(
          "group/tag relative inline-flex h-6 max-w-full min-w-0 shrink-0 cursor-default items-center rounded-md px-1.5 text-xs font-medium",
          color ? CHIP_COLORS[color] : "bg-background text-foreground ring-1 ring-border ring-inset",
          onRemove && "pointer-coarse:pe-0.5",
          isDisabled && "opacity-50"
        )}
      >
        <span
          className={cn(
            "flex min-w-0 items-center gap-1 overflow-hidden",
            onRemove && [
              "[mask-image:linear-gradient(to_left,transparent_14px,black_26px)] [mask-size:calc(100%+26px)_100%] [mask-repeat:no-repeat]",
              "[mask-position:0_0] transition-[mask-position] duration-150 ease-out motion-reduce:transition-none group-hover/tag:[mask-position:-26px_0]",
              "rtl:[mask-image:linear-gradient(to_right,transparent_14px,black_26px)] rtl:[mask-position:-26px_0] rtl:group-hover/tag:[mask-position:0_0]",
              "pointer-coarse:[mask-image:none]",
            ]
          )}
        >
          {children}
        </span>
        {onRemove ? (
          <button
            type="button"
            tabIndex={-1}
            aria-label={removeLabel}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => onRemove(tagKey)}
            className={cn(
              "absolute inset-y-0 end-0 flex cursor-pointer items-center pe-1 text-current/60 opacity-0 outline-none",
              "transition-[opacity,color] duration-150 ease-out motion-reduce:transition-none group-hover/tag:opacity-100 hover:text-current",
              "pointer-coarse:static pointer-coarse:ps-0.5 pointer-coarse:pe-0 pointer-coarse:opacity-100"
            )}
          >
            <XIcon aria-hidden className="size-3.5" />
          </button>
        ) : null}
      </span>
    </span>
  )
}

function CheckboxGlyph({
  selected,
  hovered,
  disabled,
  size,
}: {
  selected: boolean
  hovered: boolean
  disabled: boolean
  size: FieldSize
}) {
  return (
    <span
      aria-hidden
      data-slot="combobox-check"
      className={cn(
        "flex shrink-0 items-center justify-center rounded-sm border border-input bg-background text-primary-foreground shadow-xs",
        size === "small" ? "size-3.5" : "size-4",
        selected && "border-primary bg-primary",
        hovered && !selected && !disabled && "border-ring",
        disabled && "opacity-50"
      )}
    >
      {selected ? <CheckIcon className="size-3" /> : null}
    </span>
  )
}

export interface ComboBoxItemProps extends Omit<AriaListBoxItemProps, "children"> {
  children?: React.ReactNode
}

export function ComboBoxItem({ className, children, ...props }: ComboBoxItemProps) {
  const size = React.useContext(SizeContext)
  return (
    <AriaListBoxItem
      {...props}
      data-slot="combobox-item"
      className={(state) =>
        cn(
          MENU_ITEM,
          MENU_ITEM_COMPACT,
          size === "small" ? "text-xs font-medium" : "text-sm",
          state.isFocused && MENU_ITEM_ACTIVE,
          state.isDisabled && "cursor-not-allowed text-muted-foreground",
          typeof className === "function" ? className(state) : className
        )
      }
    >
      {({ isSelected, selectionMode, isHovered, isFocused, isDisabled }) =>
        selectionMode === "multiple" ? (
          <>
            <CheckboxGlyph
              size={size}
              selected={isSelected}
              hovered={isHovered || isFocused}
              disabled={isDisabled}
            />
            <span className="flex min-w-0 flex-1 items-center gap-2">{children}</span>
          </>
        ) : (
          <>
            <span className="flex min-w-0 flex-1 items-center gap-2">{children}</span>
            {isSelected ? <CheckIcon className="size-4 shrink-0 text-primary" aria-hidden /> : null}
          </>
        )
      }
    </AriaListBoxItem>
  )
}

export interface ComboBoxSectionProps<T extends object>
  extends Omit<AriaListBoxSectionProps<T>, "className" | "children"> {
  title?: React.ReactNode
  className?: string
  children: React.ReactNode
}

export function ComboBoxSection<T extends object>({
  title,
  className,
  children,
  ...props
}: ComboBoxSectionProps<T>) {
  return (
    <AriaListBoxSection
      {...props}
      data-slot="combobox-section"
      className={cn("flex flex-col gap-1 [&:not(:first-child)]:pt-2", className)}
    >
      {title ? (
        <AriaHeader className="px-2 pt-1 pb-0.5 text-xs font-medium text-muted-foreground">{title}</AriaHeader>
      ) : null}
      {children}
    </AriaListBoxSection>
  )
}
