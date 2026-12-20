"use client"

import * as React from "react"
import { Check, Lock } from "lucide-react"

import { QuestionHeading } from "@/components/questionnaire/question-heading"
import { SelectedChipsBar } from "@/components/questionnaire/selected-chips-bar"
import {
  TOBACCO_EXCLUSIVE_OPTIONS,
  TOBACCO_SUBSTANCE_OPTIONS,
  type TobaccoExclusive,
  type TobaccoOption,
} from "@/lib/questionnaire-store"
import { cn } from "@/lib/utils"

const QUESTION =
  "Have you ever used any of these regularly, now or in the past?"

function isExclusive(option: TobaccoOption): option is TobaccoExclusive {
  return (TOBACCO_EXCLUSIVE_OPTIONS as readonly string[]).includes(option)
}

/**
 * Splits "Chewing tobacco: khaini, zarda…" into a name and its examples so long
 * options scan easily. The full original text is still rendered, colon included.
 */
function OptionLabel({ text }: { text: string }) {
  const colon = text.indexOf(":")
  if (colon === -1) return <>{text}</>
  return (
    <>
      <span className="font-medium">{text.slice(0, colon + 1)}</span>
      <span className="font-normal text-[#4a463d]">
        {text.slice(colon + 1)}
      </span>
    </>
  )
}

interface CheckRowProps {
  option: TobaccoOption
  checked: boolean
  onToggle: (option: TobaccoOption) => void
  compact?: boolean
}

function CheckRow({ option, checked, onToggle, compact }: CheckRowProps) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={() => onToggle(option)}
      className={cn(
        "dg-focus-ring group flex min-h-14 w-full cursor-pointer items-center gap-3.5 rounded-[14px] border text-left transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.995]",
        compact
          ? "px-4 py-3 sm:w-auto sm:flex-1 sm:whitespace-nowrap"
          : "px-4 py-3.5 sm:px-5",
        checked
          ? "border-sniff-green bg-sage-soft ring-1 ring-sniff-green"
          : "border-[rgba(10,78,70,0.16)] bg-white hover:border-[rgba(10,78,70,0.34)] hover:bg-[#f8fbf9]"
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "flex size-5 shrink-0 items-center justify-center rounded-[6px] border transition-all duration-200",
          checked
            ? "border-sniff-green bg-sniff-green text-light-minor"
            : "border-[rgba(10,78,70,0.32)] bg-white group-hover:border-[rgba(10,78,70,0.55)]"
        )}
      >
        <Check
          className={cn(
            "size-3 stroke-[2.6] transition-all duration-200",
            checked ? "scale-100 opacity-100" : "scale-75 opacity-0"
          )}
        />
      </span>
      <span
        className={cn(
          "leading-snug transition-colors duration-200",
          compact ? "text-[15px] font-medium" : "text-[16px]",
          checked ? "text-sniff-green" : "text-shadow-ink"
        )}
      >
        {compact ? option : <OptionLabel text={option} />}
      </span>
    </button>
  )
}

interface TobaccoQuestionProps {
  value: TobaccoOption[]
  onChange: (value: TobaccoOption[]) => void
}

export function TobaccoQuestion({ value, onChange }: TobaccoQuestionProps) {
  const headingId = "question-04-heading"
  const hintId = "question-04-hint"
  const [notice, setNotice] = React.useState<string | null>(null)

  const substanceCount = value.filter((v) => !isExclusive(v)).length

  function handleToggle(option: TobaccoOption) {
    const isChecked = value.includes(option)

    if (isChecked) {
      onChange(value.filter((v) => v !== option))
      setNotice(null)
      return
    }

    if (isExclusive(option)) {
      // "None of these, ever", "Don't know" and "Prefer not to say" stand alone.
      if (value.length > 0) {
        setNotice(
          `Your other ticks have been cleared, since “${option}” stands on its own.`
        )
      } else {
        setNotice(null)
      }
      onChange([option])
      return
    }

    const previousExclusive = value.find(isExclusive)
    if (previousExclusive) {
      setNotice(
        `“${previousExclusive}” has been cleared so you can tick what applies.`
      )
    } else {
      setNotice(null)
    }
    onChange([...value.filter((v) => !isExclusive(v)), option])
  }

  return (
    <section aria-labelledby={headingId} className="space-y-5">
      <QuestionHeading
        id={headingId}
        number="04"
        eyebrow="Tobacco history"
        answered={value.length > 0}
        description={
          <div className="space-y-2">
            <p className="text-[14px] font-medium text-sniff-green">
              Tick all that apply
              {substanceCount > 0 && (
                <span className="font-normal text-muted-foreground">
                  {" "}
                  · {substanceCount} selected
                </span>
              )}
            </p>
            <p
              id={hintId}
              className="flex items-start gap-2 text-[13.5px] leading-relaxed text-muted-foreground"
            >
              <Lock
                aria-hidden="true"
                className="mt-[3px] size-3.5 shrink-0 text-sniff-green/75"
              />
              <span>
                Your answers stay private, and they help us read your breath
                sample correctly.
              </span>
            </p>
          </div>
        }
      >
        {QUESTION}
      </QuestionHeading>

      <div
        role="group"
        aria-labelledby={headingId}
        aria-describedby={hintId}
        className="space-y-5"
      >
        <div className="grid gap-2.5">
          {TOBACCO_SUBSTANCE_OPTIONS.map((option) => (
            <CheckRow
              key={option}
              option={option}
              checked={value.includes(option)}
              onToggle={handleToggle}
            />
          ))}
        </div>

        <SelectedChipsBar
          items={value.filter((v) => !isExclusive(v))}
          onRemove={handleToggle}
        />

        <div className="space-y-2.5">
          <div className="flex items-center gap-3" aria-hidden="true">
            <span className="h-px flex-1 bg-[rgba(10,78,70,0.12)]" />
            <span className="font-mono text-[10.5px] tracking-[0.14em] text-muted-foreground uppercase">
              Or
            </span>
            <span className="h-px flex-1 bg-[rgba(10,78,70,0.12)]" />
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
            {TOBACCO_EXCLUSIVE_OPTIONS.map((option) => (
              <CheckRow
                key={option}
                option={option}
                checked={value.includes(option)}
                onToggle={handleToggle}
                compact
              />
            ))}
          </div>
        </div>

        <p
          role="status"
          aria-live="polite"
          className={cn(
            "text-[13.5px] leading-snug text-muted-foreground transition-opacity duration-200",
            notice ? "opacity-100" : "sr-only"
          )}
        >
          {notice ?? ""}
        </p>
      </div>
    </section>
  )
}
