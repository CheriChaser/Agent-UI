"use client"

import { Children, Fragment, isValidElement } from "react"
import type { ComponentType, ReactNode, Ref } from "react"
import { ChevronRightIcon } from "lucide-react"

import { cn } from "@/registry/lib/utils"

/**
 * Ancestor trail. Separators are inserted automatically.
 * A crumb is a link when it has `href`, a button when it has `onClick`,
 * and a plain label otherwise. `current` marks the active page.
 *
 * Ported from BoardUI breadcrumb. Private color classes map onto
 * foreground / muted-foreground / accent so every skin stays in sync.
 */

type BreadcrumbIcon = ComponentType<{
  className?: string
  "aria-hidden"?: boolean | "true"
}>

export interface BreadcrumbProps {
  children: ReactNode
  "aria-label"?: string
  className?: string
  ref?: Ref<HTMLElement>
}

export function Breadcrumb({
  children,
  "aria-label": ariaLabel = "面包屑",
  className,
  ref,
}: BreadcrumbProps) {
  const items = Children.toArray(children).filter(isValidElement)

  return (
    <nav
      ref={ref}
      aria-label={ariaLabel}
      data-slot="breadcrumb"
      className={cn("flex w-full min-w-0 items-center overflow-x-auto", className)}
    >
      <ol data-slot="breadcrumb-list" className="flex items-center gap-2.5 px-1">
        {items.map((item, index) => (
          <Fragment key={item.key ?? index}>
            {index > 0 ? (
              <li aria-hidden data-slot="breadcrumb-separator" className="flex items-center">
                <ChevronRightIcon className="size-3 shrink-0 text-muted-foreground rtl:-scale-x-100" />
              </li>
            ) : null}
            {item}
          </Fragment>
        ))}
      </ol>
    </nav>
  )
}

export interface BreadcrumbItemProps {
  children?: ReactNode
  /** Optional leading icon. Inherits the crumb color. */
  icon?: BreadcrumbIcon
  href?: string
  onClick?: () => void
  /** Active page: not interactive, full foreground. */
  current?: boolean
  className?: string
}

export function BreadcrumbItem({
  children,
  icon: Icon,
  href,
  onClick,
  current = false,
  className,
}: BreadcrumbItemProps) {
  const content = (
    <>
      {Icon ? <Icon className="size-4 shrink-0" aria-hidden /> : null}
      <span className="min-w-0 max-w-40 truncate">{children}</span>
    </>
  )

  if (current) {
    return (
      <li
        aria-current="page"
        data-slot="breadcrumb-page"
        className={cn(
          "flex min-w-0 items-center gap-1.5 text-xs font-medium whitespace-nowrap text-foreground",
          className,
        )}
      >
        {content}
      </li>
    )
  }

  const labelClass = cn(
    "flex min-w-0 items-center gap-1.5 text-xs font-medium whitespace-nowrap text-muted-foreground",
    className,
  )
  const interactiveClass = cn(
    labelClass,
    "-mx-1 cursor-pointer rounded-md px-1 py-0.5",
    "outline-none transition-colors duration-150 ease-out motion-reduce:transition-none",
    "hover:bg-accent hover:text-foreground",
    "focus-visible:ring-2 focus-visible:ring-ring",
  )

  if (href) {
    return (
      <li data-slot="breadcrumb-item" className="flex min-w-0 items-center">
        <a href={href} data-slot="breadcrumb-link" onClick={onClick} className={interactiveClass}>
          {content}
        </a>
      </li>
    )
  }

  if (onClick) {
    return (
      <li data-slot="breadcrumb-item" className="flex min-w-0 items-center">
        <button type="button" data-slot="breadcrumb-link" onClick={onClick} className={interactiveClass}>
          {content}
        </button>
      </li>
    )
  }

  return (
    <li data-slot="breadcrumb-item" className="flex min-w-0 items-center">
      <span className={labelClass}>{content}</span>
    </li>
  )
}
