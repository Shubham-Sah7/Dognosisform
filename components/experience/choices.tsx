"use client"

import * as React from "react"
import Image from "next/image"

import { cn } from "@/lib/utils"

import { DognosisCheck } from "./dognosis-icons"
import styles from "./experience.module.css"

const focusRing =
  "outline-none focus-visible:ring-4 focus-visible:ring-[rgba(185,228,207,0.75)] focus-visible:ring-offset-1 focus-visible:ring-offset-[#FAF8F2]"

function Indicator({
  selected,
  shape,
}: {
  selected: boolean
  shape: "circle" | "square"
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-6 shrink-0 items-center justify-center border transition-[background-color,border-color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
        shape === "circle" ? "rounded-full" : "rounded-[6px]",
        selected
          ? "border-sniff-green bg-sniff-green text-white"
          : "border-[rgba(20,23,22,0.2)] bg-white group-hover:border-[rgba(10,78,70,0.4)]"
      )}
    >
      {selected && (
        <DognosisCheck
          key="t"
          className={cn(
            "size-3",
            shape === "square" && "size-3.5",
            styles.tick
          )}
        />
      )}
    </span>
  )
}

/* -------------------------------------------------------------------------- */
/* Single choice (roving radio group)                                         */
/* -------------------------------------------------------------------------- */

interface SingleChoiceProps<T extends string> {
  options: readonly T[]
  value: T | null
  labelledBy: string
  describedBy?: string
  /** `via` tells the parent whether the choice came from a pointer or the keyboard. */
  onSelect: (value: T, via: "pointer" | "keyboard", el: HTMLElement) => void
  /** Enter on an option: that option is the answer, so move on. */
  onSubmit: () => void
  onHover: () => void
}

export function SingleChoice<T extends string>({
  options,
  value,
  labelledBy,
  describedBy,
  onSelect,
  onSubmit,
  onHover,
}: SingleChoiceProps<T>) {
  const refs = React.useRef<Array<HTMLButtonElement | null>>([])
  const [pulse, setPulse] = React.useState<{ option: T; n: number } | null>(
    null
  )
  const focusIndex = Math.max(0, value ? options.indexOf(value) : 0)

  function choose(option: T, via: "pointer" | "keyboard", el: HTMLElement) {
    setPulse((p) => ({ option, n: (p?.n ?? 0) + 1 }))
    onSelect(option, via, el)
  }

  function handleKey(e: React.KeyboardEvent<HTMLButtonElement>, index: number) {
    if (e.key === "Enter") {
      e.preventDefault()
      if (value !== options[index])
        choose(options[index], "keyboard", e.currentTarget)
      onSubmit()
      return
    }
    const forward = e.key === "ArrowRight" || e.key === "ArrowDown"
    const back = e.key === "ArrowLeft" || e.key === "ArrowUp"
    if (!forward && !back) return
    e.preventDefault()
    const next = (index + (forward ? 1 : -1) + options.length) % options.length
    const el = refs.current[next]
    if (el) {
      el.focus()
      choose(options[next], "keyboard", el)
    }
  }

  return (
    <div
      role="radiogroup"
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      className="grid grid-cols-1 gap-3 sm:grid-cols-2"
    >
      {options.map((option, i) => {
        const selected = value === option
        return (
          <button
            key={option}
            ref={(el) => {
              refs.current[i] = el
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={i === focusIndex ? 0 : -1}
            onClick={(e) =>
              choose(
                option,
                e.detail === 0 ? "keyboard" : "pointer",
                e.currentTarget
              )
            }
            onKeyDown={(e) => handleKey(e, i)}
            onPointerEnter={onHover}
            onFocus={onHover}
            style={{ animationDelay: `${45 + i * 42}ms` }}
            className={cn(
              "group flex min-h-[58px] w-full cursor-pointer items-center gap-3 rounded-[12px] border px-3.5 py-3 text-left text-[16px] leading-snug font-medium transition-[background-color,border-color,box-shadow,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.985] sm:min-h-[62px]",
              styles.rise,
              focusRing,
              selected
                ? "border-sniff-green bg-[#F1F8F5] text-deep-green shadow-[0_0_0_3px_rgba(185,228,207,0.55)]"
                : "border-[rgba(20,23,22,0.12)] bg-white text-shadow-ink hover:-translate-y-px hover:border-[rgba(10,78,70,0.32)] hover:bg-[#FAFDFB] motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100",
              pulse?.option === option && styles.picked
            )}
            data-pulse={pulse?.option === option ? pulse.n : undefined}
          >
            <span className="flex-1">{option}</span>
            <Indicator selected={selected} shape="circle" />
          </button>
        )
      })}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Respondent cards (illustrated single choice)                               */
/* -------------------------------------------------------------------------- */

const PORTRAITS: Record<string, { src: string; blob: string }> = {
  Myself: {
    src: "/brand/silhouette.png",
    blob: "M18,62 C10,40 30,18 58,16 C82,14 100,26 104,46 C108,66 92,82 66,84 C42,86 24,80 18,62 Z",
  },
  "Myself, with help from family": {
    src: "/brand/silhouette-family-help.jpg",
    blob: "M10,58 C8,36 28,20 54,22 C78,24 108,18 112,42 C116,66 94,84 62,82 C34,80 12,78 10,58 Z",
  },
  "A family member or friend, on my behalf": {
    src: "/brand/silhouette-on-behalf.jpg",
    blob: "M14,50 C16,28 40,14 66,20 C90,26 110,38 106,60 C102,80 76,86 50,84 C26,82 12,70 14,50 Z",
  },
}

export function RespondentChoice<T extends string>(
  props: SingleChoiceProps<T>
) {
  const { options, value, labelledBy, onSelect, onSubmit, onHover } = props
  const refs = React.useRef<Array<HTMLButtonElement | null>>([])
  const [pulse, setPulse] = React.useState<{ option: T; n: number } | null>(
    null
  )
  const focusIndex = Math.max(0, value ? options.indexOf(value) : 0)

  function choose(option: T, via: "pointer" | "keyboard", el: HTMLElement) {
    setPulse((p) => ({ option, n: (p?.n ?? 0) + 1 }))
    onSelect(option, via, el)
  }

  function handleKey(e: React.KeyboardEvent<HTMLButtonElement>, index: number) {
    if (e.key === "Enter") {
      e.preventDefault()
      if (value !== options[index])
        choose(options[index], "keyboard", e.currentTarget)
      onSubmit()
      return
    }
    const forward = e.key === "ArrowRight" || e.key === "ArrowDown"
    const back = e.key === "ArrowLeft" || e.key === "ArrowUp"
    if (!forward && !back) return
    e.preventDefault()
    const next = (index + (forward ? 1 : -1) + options.length) % options.length
    const el = refs.current[next]
    if (el) {
      el.focus()
      choose(options[next], "keyboard", el)
    }
  }

  return (
    <div
      role="radiogroup"
      aria-labelledby={labelledBy}
      className="grid grid-cols-1 gap-3 sm:grid-cols-3"
    >
      {options.map((option, i) => {
        const selected = value === option
        const portrait = PORTRAITS[option]
        return (
          <button
            key={option}
            ref={(el) => {
              refs.current[i] = el
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={i === focusIndex ? 0 : -1}
            onClick={(e) =>
              choose(
                option,
                e.detail === 0 ? "keyboard" : "pointer",
                e.currentTarget
              )
            }
            onKeyDown={(e) => handleKey(e, i)}
            onPointerEnter={onHover}
            onFocus={onHover}
            style={{ animationDelay: `${45 + i * 50}ms` }}
            className={cn(
              "group relative flex min-h-[84px] w-full cursor-pointer items-center gap-4 overflow-hidden rounded-[12px] border bg-white p-3 pr-12 text-left transition-[border-color,box-shadow,transform,background-color] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.985] sm:flex-col sm:items-stretch sm:gap-3 sm:p-3 sm:pb-4 sm:text-center",
              styles.rise,
              focusRing,
              selected
                ? "border-sniff-green bg-[#F1F8F5] shadow-[0_0_0_3px_rgba(185,228,207,0.55)]"
                : "border-[rgba(20,23,22,0.12)] hover:-translate-y-0.5 hover:border-[rgba(10,78,70,0.32)] hover:bg-[#FAFDFB] motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100",
              pulse?.option === option && styles.picked
            )}
            data-pulse={pulse?.option === option ? pulse.n : undefined}
          >
            <span
              aria-hidden="true"
              className="relative block h-[64px] w-[76px] shrink-0 overflow-hidden rounded-[8px] bg-[#F4F8F2]/80 sm:h-[108px] sm:w-full"
            >
              <svg
                viewBox="0 0 120 100"
                preserveAspectRatio="xMidYMid meet"
                className="absolute inset-0 h-full w-full"
              >
                <path
                  d={portrait?.blob}
                  className={cn(
                    "transition-colors duration-300",
                    selected ? "fill-[#CFDDBF]" : "fill-[#DEE6CF]"
                  )}
                />
              </svg>
              {portrait && (
                <Image
                  src={portrait.src}
                  alt=""
                  fill
                  sizes="(min-width: 640px) 180px, 76px"
                  className="object-contain object-bottom mix-blend-multiply transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03] motion-reduce:group-hover:scale-100"
                />
              )}
            </span>
            <span
              className={cn(
                "text-[16.5px] leading-[1.3] font-medium sm:px-1 sm:text-[15.5px]",
                selected ? "text-deep-green" : "text-shadow-ink"
              )}
            >
              {option}
            </span>
            <span className="absolute top-1/2 right-4 -translate-y-1/2 sm:top-3 sm:right-3 sm:translate-y-0">
              <Indicator selected={selected} shape="circle" />
            </span>
          </button>
        )
      })}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Multi choice with exclusive options                                        */
/* -------------------------------------------------------------------------- */

/** Splits "Chewing tobacco: khaini, zarda…" into a bold name and lighter detail (wording unchanged). */
function OptionLabel({ text }: { text: string }) {
  const colon = text.indexOf(": ")
  if (colon > 0) {
    return (
      <span>
        <span className="font-semibold">{text.slice(0, colon + 1)}</span>{" "}
        <span className="font-normal text-[#4f5751]">
          {text.slice(colon + 2)}
        </span>
      </span>
    )
  }
  return <span>{text}</span>
}

interface MultiChoiceProps<T extends string, E extends string> {
  options: readonly T[]
  exclusive: readonly E[]
  value: ReadonlyArray<T | E>
  labelledBy: string
  describedBy?: string
  columns?: 1 | 2
  onChange: (next: Array<T | E>, el: HTMLElement, added: boolean) => void
  onHover: () => void
}

export function toggleExclusiveMulti<T extends string, E extends string>(
  current: ReadonlyArray<T | E>,
  option: T | E,
  exclusive: readonly E[]
): Array<T | E> {
  const isExclusive = (exclusive as readonly string[]).includes(option)
  if (current.includes(option)) return current.filter((o) => o !== option)
  if (isExclusive) return [option]
  return [
    ...current.filter((o) => !(exclusive as readonly string[]).includes(o)),
    option,
  ]
}

export function MultiChoice<T extends string, E extends string>({
  options,
  exclusive,
  value,
  labelledBy,
  describedBy,
  columns = 1,
  onChange,
  onHover,
}: MultiChoiceProps<T, E>) {
  const [pulse, setPulse] = React.useState<{
    option: string
    n: number
  } | null>(null)

  function toggle(option: T | E, el: HTMLElement) {
    const next = toggleExclusiveMulti(value, option, exclusive)
    setPulse((p) => ({ option, n: (p?.n ?? 0) + 1 }))
    onChange(next, el, next.includes(option))
  }

  function row(
    option: T | E,
    compact: boolean,
    i: number,
    exclusiveRow = false
  ) {
    const selected = value.includes(option)
    return (
      <button
        key={option}
        type="button"
        role="checkbox"
        aria-checked={selected}
        onClick={(e) => toggle(option, e.currentTarget)}
        onPointerEnter={onHover}
        onFocus={onHover}
        style={{ animationDelay: `${40 + i * 28}ms` }}
        data-pulse={pulse?.option === option ? pulse.n : undefined}
        className={cn(
          "group flex w-full cursor-pointer items-center gap-3 rounded-[12px] border text-left text-[15.5px] leading-snug font-medium transition-[background-color,border-color,box-shadow,transform,color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.985] motion-reduce:active:scale-100",
          styles.rise,
          focusRing,
          exclusiveRow
            ? "min-h-[48px] px-3 py-2 text-[14.5px]"
            : compact
              ? "min-h-[50px] px-3 py-2.5"
              : "min-h-[54px] px-3.5 py-2.5",
          selected
            ? "border-sniff-green bg-[#F1F8F5] text-deep-green shadow-[0_0_0_2px_rgba(185,228,207,0.55)]"
            : "border-[rgba(20,23,22,0.12)] bg-white text-shadow-ink hover:border-[rgba(10,78,70,0.32)] hover:bg-[#FAFDFB]",
          pulse?.option === option && styles.picked
        )}
      >
        <span className="min-w-0 flex-1">
          <OptionLabel text={option} />
        </span>
        <Indicator selected={selected} shape="square" />
      </button>
    )
  }

  return (
    <div
      role="group"
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      className="space-y-4"
    >
      <div
        className={cn(
          "grid grid-cols-1 gap-2",
          columns === 2 && "xl:grid-cols-2 xl:gap-2.5"
        )}
      >
        {options.map((o, i) => row(o, columns === 2, i))}
      </div>
      <div
        className="flex items-center gap-3 px-1 text-[11.5px] font-medium tracking-[0.14em] text-[#5E6A65] uppercase"
        aria-hidden="true"
      >
        <span className="h-px flex-1 bg-[rgba(20,23,22,0.1)]" />
        or
        <span className="h-px flex-1 bg-[rgba(20,23,22,0.1)]" />
      </div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {exclusive.map((o, i) => row(o, true, options.length + i, true))}
      </div>
    </div>
  )
}
