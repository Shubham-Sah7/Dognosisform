"use client"

import Image from "next/image"
import Link from "next/link"

import { Badge } from "@/components/ui/badge"

const TOTAL_STEPS = 3

const STEP_ROUTES: Record<1 | 2 | 3, { href: string; label: string }> = {
  1: { href: "/", label: "About you" },
  2: { href: "/health-history", label: "Health history" },
  3: { href: "/medical-history", label: "Medical history" },
}

interface QuestionnaireHeaderProps {
  step: 1 | 2 | 3
  sectionLabel: string
  completed?: boolean
  answeredQuestions?: number
  totalQuestions?: number
}

export function QuestionnaireHeader({
  step,
  sectionLabel,
  completed = false,
  answeredQuestions,
  totalQuestions,
}: QuestionnaireHeaderProps) {
  const hasQuestionCount =
    typeof answeredQuestions === "number" &&
    typeof totalQuestions === "number" &&
    totalQuestions > 0

  // Smooth inner segment fill that grows live as each question on the step is answered
  const currentSegmentFill = completed
    ? 100
    : hasQuestionCount
      ? Math.round(28 + (answeredQuestions / totalQuestions) * 72)
      : 100

  const progressPercent = completed
    ? 100
    : Math.round(((step - 1 + currentSegmentFill / 100) / TOTAL_STEPS) * 100)

  return (
    <header className="sticky top-0 z-30 border-b border-[rgba(20,23,22,0.08)] bg-[#f5f7f6]/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1380px] flex-col gap-3 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-8 lg:h-[72px] lg:py-0">
        <div className="flex items-center justify-between gap-3 sm:justify-start sm:gap-4">
          <div className="flex items-center gap-3.5">
            <Image
              src="/brand/dognosis-logo.svg"
              alt="Dognosis"
              width={122}
              height={18}
              priority
              className="h-[18px] w-auto select-none sm:h-[19px]"
            />
            <span
              aria-hidden="true"
              className="hidden h-4 w-px bg-[rgba(10,78,70,0.16)] sm:inline-block"
            />
          </div>

          <Badge
            variant="secondary"
            className="h-6 rounded-full border border-[rgba(10,78,70,0.12)] bg-sage-soft px-2.5 font-sans text-[11.5px] font-medium tracking-[0.01em] text-sniff-green"
          >
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-sniff-green/75"
            />
            Annual membership
          </Badge>
        </div>

        <div className="flex flex-col gap-1.5 sm:min-w-[275px] sm:items-end">
          <div className="flex items-center justify-between gap-2.5 sm:justify-end">
            <span className="font-mono text-[11px] font-medium tracking-[0.12em] text-muted-foreground uppercase">
              Step {step} of {TOTAL_STEPS}
            </span>
            <span
              aria-hidden="true"
              className="h-3 w-px bg-[rgba(10,78,70,0.18)]"
            />
            <span className="text-[13px] font-medium text-sniff-green">
              {sectionLabel}
            </span>
            {hasQuestionCount && !completed && (
              <span className="hidden rounded-full bg-fur-minor px-2 py-0.5 font-mono text-[10px] font-medium text-muted-foreground sm:inline-block">
                {answeredQuestions}/{totalQuestions}
              </span>
            )}
          </div>

          {/* 3-segment interactive progress track: completed steps can be revisited */}
          <div
            role="progressbar"
            aria-label="Questionnaire progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progressPercent}
            aria-valuetext={`Step ${step} of ${TOTAL_STEPS}, ${sectionLabel}`}
            className="relative grid w-full grid-cols-3 gap-1.5 sm:w-[275px]"
          >
            {([1, 2, 3] as const).map((segment) => {
              const isDone = completed || segment < step
              const isCurrent = !completed && segment === step
              const fillWidth = isDone
                ? "100%"
                : isCurrent
                  ? `${currentSegmentFill}%`
                  : "0%"
              const meta = STEP_ROUTES[segment]

              const bar = (
                <span className="relative block h-[5px] overflow-visible rounded-full bg-[rgba(10,78,70,0.12)]">
                  <span
                    className="block h-full rounded-full bg-sniff-green transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    style={{ width: fillWidth }}
                  />
                  {isCurrent && (
                    <span
                      aria-hidden="true"
                      className="dg-spark-pulse absolute top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-pawrange ring-2 ring-[#f5f7f6] transition-[left] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                      style={{ left: fillWidth }}
                    />
                  )}
                </span>
              )

              if (segment < step) {
                return (
                  <Link
                    key={segment}
                    href={meta.href}
                    title={`Return to Step ${segment}: ${meta.label}`}
                    aria-label={`Return to Step ${segment}: ${meta.label}`}
                    className="dg-focus-ring -my-1.5 rounded-full py-1.5 transition-opacity hover:opacity-80"
                  >
                    {bar}
                  </Link>
                )
              }

              return (
                <div key={segment} className="-my-1.5 py-1.5">
                  {bar}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </header>
  )
}
