"use client"

import * as React from "react"
import Image from "next/image"
import { Check } from "lucide-react"

import type { RespondentOption } from "@/components/questionnaire/respondent-question"
import { cn } from "@/lib/utils"

/* Option copy is fixed by the questionnaire spec. */
const OPTIONS = [
  "Myself",
  "Myself, with help from family",
  "A family member or friend, on my behalf",
] as const satisfies readonly RespondentOption[]

/* Line breaks used only for the centred card layout (wording unchanged). */
const CARD_LINES: Record<RespondentOption, [string, string?]> = {
  Myself: ["Myself"],
  "Myself, with help from family": ["Myself, with", "help from family"],
  "A family member or friend, on my behalf": [
    "A family member",
    "or friend, on my behalf",
  ],
}

const PORTRAITS: Record<RespondentOption, { src: string; blob: string }> = {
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

interface RespondentCardsProps {
  value: RespondentOption | null
  onChange: (value: RespondentOption) => void
}

export function RespondentCards({ value, onChange }: RespondentCardsProps) {
  const refs = React.useRef<Array<HTMLButtonElement | null>>([])

  function handleKeyDown(
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) {
    const forward = event.key === "ArrowRight" || event.key === "ArrowDown"
    const back = event.key === "ArrowLeft" || event.key === "ArrowUp"
    if (!forward && !back) return
    event.preventDefault()
    const next = (index + (forward ? 1 : -1) + OPTIONS.length) % OPTIONS.length
    onChange(OPTIONS[next])
    refs.current[next]?.focus()
  }

  return (
    <section aria-labelledby="v2-respondent-heading" className="space-y-4">
      <h2
        id="v2-respondent-heading"
        className="font-display text-[26px] leading-[1.15] font-normal tracking-[-0.02em] text-deep-green sm:text-[30px]"
      >
        Who is filling in this form?
      </h2>

      <div
        role="radiogroup"
        aria-labelledby="v2-respondent-heading"
        className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-3.5"
      >
        {OPTIONS.map((option, index) => {
          const selected = value === option
          const portrait = PORTRAITS[option]
          const [lineOne, lineTwo] = CARD_LINES[option]
          const tabStop = value === null ? index === 0 : selected

          return (
            <button
              key={option}
              ref={(el) => {
                refs.current[index] = el
              }}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={option}
              tabIndex={tabStop ? 0 : -1}
              onClick={() => onChange(option)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className={cn(
                "group relative flex w-full cursor-pointer items-center gap-4 rounded-[18px] border bg-[#FDFAF4] p-3 pr-12 text-left transition-all duration-200 ease-out outline-none",
                "sm:flex-col sm:gap-2 sm:px-3 sm:pt-4 sm:pb-5 sm:text-center",
                "focus-visible:ring-4 focus-visible:ring-[rgba(185,228,207,0.75)]",
                selected
                  ? "border-sniff-green shadow-[0_14px_34px_-22px_rgba(9,56,52,0.55)] ring-1 ring-sniff-green"
                  : "border-[#E7DECE] hover:-translate-y-0.5 hover:border-[#d6cab4] hover:shadow-[0_14px_30px_-24px_rgba(9,56,52,0.45)] motion-reduce:hover:translate-y-0"
              )}
            >
              {/* Portrait on a soft sage blob */}
              <span
                aria-hidden="true"
                className="relative block h-[72px] w-[84px] shrink-0 sm:h-[118px] sm:w-full"
              >
                <svg
                  viewBox="0 0 120 100"
                  preserveAspectRatio="xMidYMid meet"
                  className="absolute inset-0 h-full w-full"
                >
                  <path
                    d={portrait.blob}
                    className={cn(
                      "transition-colors duration-300",
                      selected ? "fill-[#D3DEC0]" : "fill-[#DEE6CF]"
                    )}
                  />
                </svg>
                <Image
                  src={portrait.src}
                  alt=""
                  fill
                  sizes="(min-width: 640px) 220px, 84px"
                  className="object-contain object-bottom mix-blend-multiply transition-transform duration-300 ease-out group-hover:scale-[1.03] motion-reduce:group-hover:scale-100"
                />
              </span>

              <span
                className={cn(
                  "text-[16px] leading-[1.3] font-medium sm:text-[16.5px]",
                  selected ? "text-sniff-green" : "text-shadow-ink"
                )}
              >
                {/* Mobile: one natural line; desktop: balanced two lines */}
                <span className="sm:hidden">{option}</span>
                <span className="hidden sm:inline">
                  {lineOne}
                  {lineTwo && (
                    <>
                      <br />
                      {lineTwo}
                    </>
                  )}
                </span>
              </span>

              {/* Selection badge */}
              <span
                aria-hidden="true"
                className={cn(
                  "absolute top-1/2 right-4 flex size-7 -translate-y-1/2 items-center justify-center rounded-full border transition-all duration-200 sm:top-3 sm:right-3 sm:translate-y-0",
                  selected
                    ? "scale-100 border-sniff-green bg-sniff-green text-white opacity-100"
                    : "scale-90 border-[#d6cab4] bg-[#FDFAF4] opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
                )}
              >
                <Check
                  className={cn(
                    "size-4 stroke-[2.6] transition-opacity duration-200",
                    selected ? "opacity-100" : "opacity-0"
                  )}
                />
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
