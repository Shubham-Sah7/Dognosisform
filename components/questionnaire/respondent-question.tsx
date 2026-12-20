"use client"

import * as React from "react"
import Image from "next/image"
import { Check } from "lucide-react"

import { QuestionHeading } from "@/components/questionnaire/question-heading"
import { cn } from "@/lib/utils"

export const RESPONDENT_OPTIONS = [
  "Myself",
  "Myself, with help from family",
  "A family member or friend, on my behalf",
] as const

export type RespondentOption = (typeof RESPONDENT_OPTIONS)[number]

interface SilhouetteVisual {
  src: string
  imageClassName: string
  lineLeftClass: string
  reassurance: string
}

const OPTION_VISUALS: Record<RespondentOption, SilhouetteVisual> = {
  Myself: {
    src: "/brand/silhouette.png",
    imageClassName: "object-contain object-bottom pt-2 px-2",
    lineLeftClass: "left-1/2",
    reassurance: "Great. We'll guide you step by step at your own pace.",
  },
  "Myself, with help from family": {
    src: "/brand/silhouette-family-help.jpg",
    imageClassName: "object-cover object-top",
    lineLeftClass: "left-[54%]",
    reassurance:
      "Wonderful. Take your time together, and feel free to pause anytime.",
  },
  "A family member or friend, on my behalf": {
    src: "/brand/silhouette-on-behalf.jpg",
    imageClassName: "object-cover object-top",
    lineLeftClass: "left-[42%]",
    reassurance:
      "Thank you for helping them prepare. Simply answer from their perspective.",
  },
}

interface RespondentQuestionProps {
  value: RespondentOption | null
  onChange: (value: RespondentOption) => void
}

export function RespondentQuestion({
  value,
  onChange,
}: RespondentQuestionProps) {
  const optionRefs = React.useRef<Array<HTMLButtonElement | null>>([])

  function handleKeyDown(
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) {
    let nextIndex: number | null = null
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      nextIndex = (index + 1) % RESPONDENT_OPTIONS.length
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      nextIndex =
        (index - 1 + RESPONDENT_OPTIONS.length) % RESPONDENT_OPTIONS.length
    }

    if (nextIndex !== null) {
      event.preventDefault()
      const nextOption = RESPONDENT_OPTIONS[nextIndex]
      onChange(nextOption)
      optionRefs.current[nextIndex]?.focus()
    }
  }

  return (
    <section aria-labelledby="question-01-heading" className="space-y-5">
      <QuestionHeading
        id="question-01-heading"
        number="01"
        eyebrow="Respondent"
        answered={value !== null}
      >
        Who is filling in this form?
      </QuestionHeading>

      <div
        role="radiogroup"
        aria-labelledby="question-01-heading"
        className="grid grid-cols-1 gap-3 sm:grid-cols-3"
      >
        {RESPONDENT_OPTIONS.map((option, index) => {
          const isSelected = value === option
          const visual = OPTION_VISUALS[option]

          return (
            <button
              key={option}
              ref={(el) => {
                optionRefs.current[index] = el
              }}
              type="button"
              role="radio"
              aria-checked={isSelected}
              tabIndex={
                value === null ? (index === 0 ? 0 : -1) : isSelected ? 0 : -1
              }
              onClick={() => onChange(option)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className={cn(
                "dg-focus-ring group relative flex w-full cursor-pointer flex-row items-center gap-3.5 overflow-hidden rounded-[16px] border p-2.5 pr-4 text-left transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.992] sm:flex-col sm:items-stretch sm:gap-0 sm:p-0",
                isSelected
                  ? "border-sniff-green bg-sage-soft ring-1 ring-sniff-green"
                  : "border-[rgba(10,78,70,0.16)] bg-white hover:border-[rgba(10,78,70,0.36)] hover:bg-[#f8fbf9]"
              )}
            >
              {/* Frosted-mint Dognosis silhouette stage */}
              <div
                aria-hidden="true"
                className={cn(
                  "relative h-[74px] w-[74px] shrink-0 overflow-hidden rounded-[10px] bg-[linear-gradient(180deg,#F3FAF7_0%,#D9F0E5_100%)] sm:h-[138px] sm:w-full sm:rounded-none sm:border-b",
                  isSelected
                    ? "sm:border-[rgba(10,78,70,0.18)]"
                    : "sm:border-[rgba(10,78,70,0.09)]"
                )}
              >
                <span
                  className={cn(
                    "pointer-events-none absolute inset-y-0 w-px -translate-x-1/2 transition-colors duration-200",
                    isSelected ? "bg-sniff-green/35" : "bg-[#B8D8CA]/80",
                    visual.lineLeftClass
                  )}
                />

                <Image
                  src={visual.src}
                  alt=""
                  fill
                  priority
                  sizes="(min-width: 640px) 185px, 74px"
                  className={cn(
                    "mix-blend-multiply transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.035] motion-reduce:transition-none motion-reduce:group-hover:scale-100",
                    visual.imageClassName
                  )}
                />

                {/* Pawrange anchor node at bottom of hairline on selection */}
                <span
                  className={cn(
                    "absolute bottom-0 hidden size-3.5 -translate-x-1/2 translate-y-1/2 items-center justify-center rounded-full bg-pawrange ring-4 ring-pawrange/20 transition-all duration-200 sm:flex",
                    visual.lineLeftClass,
                    isSelected ? "scale-100 opacity-100" : "scale-50 opacity-0"
                  )}
                >
                  <span className="size-1 rounded-full bg-white" />
                </span>
              </div>

              {/* Option label & selection indicator */}
              <div className="flex flex-1 items-center justify-between gap-3 sm:items-start sm:gap-2.5 sm:px-3.5 sm:py-3.5">
                <span
                  className={cn(
                    "text-[15px] leading-[1.35] font-medium transition-colors duration-200 sm:text-[14px]",
                    isSelected ? "text-sniff-green" : "text-shadow-ink"
                  )}
                >
                  {option}
                </span>

                <span
                  aria-hidden="true"
                  className={cn(
                    "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border transition-all duration-200",
                    isSelected
                      ? "scale-105 border-sniff-green bg-sniff-green text-light-minor"
                      : "border-[rgba(10,78,70,0.28)] bg-white group-hover:border-[rgba(10,78,70,0.5)]"
                  )}
                >
                  <Check
                    className={cn(
                      "size-3 stroke-[2.6] transition-all duration-200",
                      isSelected
                        ? "scale-100 opacity-100"
                        : "scale-75 opacity-0"
                    )}
                  />
                </span>
              </div>
            </button>
          )
        })}
      </div>

      {/* Live tailored reassurance message */}
      <div
        role="status"
        aria-live="polite"
        className={cn(
          "overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
          value ? "max-h-20 opacity-100" : "max-h-0 opacity-0"
        )}
      >
        {value && (
          <p className="flex items-center gap-2 rounded-xl border border-[rgba(10,78,70,0.12)] bg-sage-soft/70 px-3.5 py-2.5 text-[13.5px] text-sniff-green">
            <span
              aria-hidden="true"
              className="size-1.5 shrink-0 rounded-full bg-pawrange"
            />
            <span>{OPTION_VISUALS[value].reassurance}</span>
          </p>
        )}
      </div>
    </section>
  )
}
