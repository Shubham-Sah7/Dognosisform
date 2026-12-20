"use client"

import * as React from "react"
import { Check, Lock } from "lucide-react"

import { QuestionHeading } from "@/components/questionnaire/question-heading"
import { SelectedChipsBar } from "@/components/questionnaire/selected-chips-bar"
import {
  MEDICAL_CONDITION_GROUPS,
  MEDICAL_EXCLUSIVE_OPTIONS,
  type MedicalConditionOption,
  type MedicalExclusive,
} from "@/lib/questionnaire-store"
import { cn } from "@/lib/utils"

const QUESTION = "Has a doctor ever told you that you have any of these?"

function isExclusive(
  option: MedicalConditionOption
): option is MedicalExclusive {
  return (MEDICAL_EXCLUSIVE_OPTIONS as readonly string[]).includes(option)
}

/**
 * Gently differentiates parenthetical explanations like "(high sugar)" or
 * "(oral submucous fibrosis)" while preserving the exact verbatim string.
 */
function ConditionLabel({ text }: { text: string }) {
  const parts = text.split(/(\([^)]+\))/g)
  if (parts.length === 1) {
    return <span className="font-medium">{text}</span>
  }
  return (
    <>
      {parts.map((part, idx) =>
        part.startsWith("(") && part.endsWith(")") ? (
          <span key={idx} className="font-normal text-[#4a463d]">
            {part}
          </span>
        ) : (
          <span key={idx} className="font-medium">
            {part}
          </span>
        )
      )}
    </>
  )
}

interface ConditionRowProps {
  option: MedicalConditionOption
  checked: boolean
  onToggle: (option: MedicalConditionOption) => void
  compact?: boolean
}

function ConditionRow({
  option,
  checked,
  onToggle,
  compact,
}: ConditionRowProps) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={() => onToggle(option)}
      className={cn(
        "dg-focus-ring group flex min-h-14 w-full cursor-pointer items-center gap-3.5 rounded-[14px] border text-left transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.995]",
        compact ? "px-4 py-3" : "px-4 py-3.5 sm:px-5",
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
          compact ? "text-[15px] font-medium" : "text-[15.5px] sm:text-[16px]",
          checked ? "text-sniff-green" : "text-shadow-ink"
        )}
      >
        {compact ? option : <ConditionLabel text={option} />}
      </span>
    </button>
  )
}

interface MedicalConditionsQuestionProps {
  value: MedicalConditionOption[]
  onChange: (value: MedicalConditionOption[]) => void
}

export function MedicalConditionsQuestion({
  value,
  onChange,
}: MedicalConditionsQuestionProps) {
  const headingId = "question-06-heading"
  const hintId = "question-06-hint"
  const [notice, setNotice] = React.useState<string | null>(null)

  const conditionCount = value.filter((v) => !isExclusive(v)).length

  function handleToggle(option: MedicalConditionOption) {
    const isChecked = value.includes(option)

    if (isChecked) {
      onChange(value.filter((v) => v !== option))
      setNotice(null)
      return
    }

    if (isExclusive(option)) {
      if (value.length > 0) {
        setNotice(
          `Your other selections have been cleared, since “${option}” stands on its own.`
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
    <section aria-labelledby={headingId} className="space-y-6">
      <QuestionHeading
        id={headingId}
        number="06"
        eyebrow="Medical history"
        answered={value.length > 0}
        description={
          <div className="space-y-2">
            <p className="text-[14px] font-medium text-sniff-green">
              Tick all that apply
              {conditionCount > 0 && (
                <span className="font-normal text-muted-foreground">
                  {" "}
                  · {conditionCount} selected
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
                Only tick conditions a doctor has told you about. It&apos;s fine
                to choose &ldquo;Don&apos;t know&rdquo; if you aren&apos;t sure.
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
        className="space-y-6"
      >
        {MEDICAL_CONDITION_GROUPS.map((group) => {
          const groupCount = group.options.filter((opt) =>
            value.includes(opt)
          ).length
          return (
            <fieldset key={group.label} className="space-y-2.5">
              <legend className="flex items-center gap-2 font-mono text-[10.5px] font-medium tracking-[0.13em] text-muted-foreground uppercase">
                <span>{group.label}</span>
                {groupCount > 0 && (
                  <span className="rounded-full bg-sage-soft px-2 py-0.5 text-[10px] tracking-[0.04em] text-sniff-green">
                    {groupCount} ticked
                  </span>
                )}
              </legend>
              <div className="grid gap-2.5">
                {group.options.map((option) => (
                  <ConditionRow
                    key={option}
                    option={option}
                    checked={value.includes(option)}
                    onToggle={handleToggle}
                  />
                ))}
              </div>
            </fieldset>
          )
        })}

        <SelectedChipsBar
          items={value.filter((v) => !isExclusive(v))}
          onRemove={handleToggle}
        />

        <div className="space-y-2.5 pt-1">
          <div className="flex items-center gap-3" aria-hidden="true">
            <span className="h-px flex-1 bg-[rgba(10,78,70,0.12)]" />
            <span className="font-mono text-[10.5px] tracking-[0.14em] text-muted-foreground uppercase">
              Or
            </span>
            <span className="h-px flex-1 bg-[rgba(10,78,70,0.12)]" />
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {MEDICAL_EXCLUSIVE_OPTIONS.map((option) => (
              <ConditionRow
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
