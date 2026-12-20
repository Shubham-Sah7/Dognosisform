"use client"

import * as React from "react"
import { Check } from "lucide-react"

import { QuestionHeading } from "@/components/questionnaire/question-heading"
import { cn } from "@/lib/utils"

interface SingleChoiceQuestionProps<T extends string> {
  id: string
  number: string
  eyebrow: string
  question: string
  hint?: React.ReactNode
  options: readonly T[]
  value: T | null
  onChange: (value: T) => void
}

/**
 * Accessible single-select. Every option shares the same neutral treatment:
 * no answer is coloured or ordered to look "right" or "wrong".
 */
export function SingleChoiceQuestion<T extends string>({
  id,
  number,
  eyebrow,
  question,
  hint,
  options,
  value,
  onChange,
}: SingleChoiceQuestionProps<T>) {
  const headingId = `${id}-heading`
  const hintId = hint ? `${id}-hint` : undefined
  const optionRefs = React.useRef<Array<HTMLButtonElement | null>>([])

  function handleKeyDown(
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) {
    let nextIndex: number | null = null
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      nextIndex = (index + 1) % options.length
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      nextIndex = (index - 1 + options.length) % options.length
    }

    if (nextIndex !== null) {
      event.preventDefault()
      onChange(options[nextIndex])
      optionRefs.current[nextIndex]?.focus()
    }
  }

  return (
    <section aria-labelledby={headingId} className="space-y-5">
      <QuestionHeading
        id={headingId}
        number={number}
        eyebrow={eyebrow}
        answered={value !== null}
        description={
          hint ? (
            <p
              id={hintId}
              className="max-w-[54ch] text-[14px] leading-[1.6] text-muted-foreground"
            >
              {hint}
            </p>
          ) : undefined
        }
      >
        {question}
      </QuestionHeading>

      <div
        role="radiogroup"
        aria-labelledby={headingId}
        aria-describedby={hintId}
        className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3"
      >
        {options.map((option, index) => {
          const isSelected = value === option
          const isTabStop = value === null ? index === 0 : isSelected

          return (
            <button
              key={option}
              ref={(el) => {
                optionRefs.current[index] = el
              }}
              type="button"
              role="radio"
              aria-checked={isSelected}
              tabIndex={isTabStop ? 0 : -1}
              onClick={() => onChange(option)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className={cn(
                "dg-focus-ring group flex min-h-14 w-full cursor-pointer items-center justify-between gap-4 rounded-[14px] border px-4 py-3 text-left transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.995] sm:px-5",
                isSelected
                  ? "border-sniff-green bg-sage-soft ring-1 ring-sniff-green"
                  : "border-[rgba(10,78,70,0.16)] bg-white hover:border-[rgba(10,78,70,0.34)] hover:bg-[#f8fbf9]"
              )}
            >
              <span
                className={cn(
                  "text-[16px] leading-snug font-medium transition-colors duration-200",
                  isSelected ? "text-sniff-green" : "text-shadow-ink"
                )}
              >
                {option}
              </span>

              <span
                aria-hidden="true"
                className={cn(
                  "flex size-5 shrink-0 items-center justify-center rounded-full border transition-all duration-200",
                  isSelected
                    ? "scale-105 border-sniff-green bg-sniff-green text-light-minor"
                    : "border-[rgba(10,78,70,0.28)] bg-white group-hover:border-[rgba(10,78,70,0.5)]"
                )}
              >
                <Check
                  className={cn(
                    "size-3 stroke-[2.6] transition-all duration-200",
                    isSelected ? "scale-100 opacity-100" : "scale-75 opacity-0"
                  )}
                />
              </span>
            </button>
          )
        })}
      </div>

      {(value === "Don't know" || value === "Prefer not to say") && (
        <p
          role="status"
          aria-live="polite"
          className="dg-enter flex items-center gap-2 rounded-xl border border-[rgba(10,78,70,0.12)] bg-sage-soft/70 px-3.5 py-2.5 text-[13.5px] text-sniff-green"
        >
          <span
            aria-hidden="true"
            className="size-1.5 shrink-0 rounded-full bg-pawrange"
          />
          <span>
            {value === "Don't know"
              ? "That's completely okay. You only need to share what you know."
              : "Understood. Your privacy is always respected."}
          </span>
        </p>
      )}
    </section>
  )
}
