"use client"

import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const TOTAL_STEPS = 3

const REMAINING_COPY: Record<1 | 2 | 3, string> = {
  1: "Only 2 more steps after this",
  2: "Halfway there · just one more step after this",
  3: "This is the last step",
}

interface SubmittedState {
  title: string
  detail?: string
  onEdit: () => void
}

interface QuestionnaireFooterProps {
  step: 1 | 2 | 3
  canContinue: boolean
  onContinue: () => void
  onBack?: () => void
  continueLabel?: string
  /** When set, the footer shows a calm confirmation instead of the actions. */
  submitted?: SubmittedState | null
}

export function QuestionnaireFooter({
  step,
  canContinue,
  onContinue,
  onBack,
  continueLabel = "Continue",
  submitted,
}: QuestionnaireFooterProps) {
  if (submitted) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex flex-col gap-4 border-t border-[rgba(10,78,70,0.12)] pt-7 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex items-start gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-whiff-mint/65 text-sniff-green">
            <CheckCircle2 aria-hidden="true" className="size-5" />
          </div>
          <div className="space-y-0.5">
            <p className="text-[15px] font-semibold text-sniff-green">
              {submitted.title}
            </p>
            {submitted.detail && (
              <p className="text-[13.5px] text-muted-foreground">
                {submitted.detail}
              </p>
            )}
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={submitted.onEdit}
          className="dg-focus-ring h-11 cursor-pointer rounded-full border-[rgba(10,78,70,0.28)] bg-white px-5 text-[14px] font-medium text-sniff-green hover:bg-sage-soft"
        >
          Edit answers
        </Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col-reverse gap-4 border-t border-[rgba(10,78,70,0.12)] pt-7 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-2.5 text-[13.5px] text-muted-foreground">
        <span aria-hidden="true" className="inline-flex items-center gap-1.5">
          {Array.from({ length: TOTAL_STEPS }, (_, index) => {
            const dot = index + 1
            return (
              <span
                key={dot}
                className={cn(
                  "size-1.5 rounded-full transition-colors duration-300",
                  dot < step && "bg-sniff-green",
                  dot === step && "bg-pawrange",
                  dot > step && "bg-[rgba(10,78,70,0.2)]"
                )}
              />
            )
          })}
        </span>
        <span>{REMAINING_COPY[step]}</span>
      </div>

      <div className="flex w-full items-center gap-3 sm:w-auto">
        {onBack && (
          <Button
            type="button"
            variant="outline"
            onClick={onBack}
            className="group dg-focus-ring h-13 cursor-pointer rounded-full border-[rgba(10,78,70,0.3)] bg-white px-5 text-[15px] font-medium text-sniff-green transition-all duration-200 hover:border-sniff-green hover:bg-sage-soft hover:text-sniff-green sm:px-6"
          >
            <ArrowLeft
              aria-hidden="true"
              className="size-4 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-x-[3px]"
            />
            <span>Back</span>
          </Button>
        )}

        <Button
          type="button"
          disabled={!canContinue}
          onClick={onContinue}
          className={cn(
            "group dg-focus-ring h-13 flex-1 rounded-full px-7 text-[15px] font-semibold transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] sm:flex-none",
            canContinue
              ? "cursor-pointer bg-sniff-green text-light-minor shadow-[0_14px_28px_-14px_rgba(10,78,70,0.65)] hover:bg-deep-green active:translate-y-px"
              : "cursor-not-allowed bg-[#dfe6e2] text-muted-slate opacity-100"
          )}
        >
          <span>{continueLabel}</span>
          <ArrowRight
            aria-hidden="true"
            className={cn(
              "size-4 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
              canContinue && "group-hover:translate-x-[3px]"
            )}
          />
        </Button>
      </div>
    </div>
  )
}
