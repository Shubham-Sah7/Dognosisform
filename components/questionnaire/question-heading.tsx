import * as React from "react"
import { Check } from "lucide-react"

import { cn } from "@/lib/utils"

interface QuestionHeadingProps {
  id: string
  number: string
  eyebrow: string
  children: React.ReactNode
  /** Shows a subtle mint completion badge once the question has a valid answer. */
  answered?: boolean
  /** Optional supporting line(s) shown under the question. */
  description?: React.ReactNode
}

/**
 * Question heading shared across questionnaire pages: mono number + label,
 * optional live answered indicator, then the question in the display serif.
 */
export function QuestionHeading({
  id,
  number,
  eyebrow,
  children,
  answered = false,
  description,
}: QuestionHeadingProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[11px] font-medium tracking-[0.14em] text-pawrange uppercase">
            {number}
          </span>
          <span
            aria-hidden="true"
            className="h-px w-4 bg-[rgba(10,78,70,0.2)]"
          />
          <span className="font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase">
            {eyebrow}
          </span>
        </div>

        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-full bg-sage-soft px-2.5 py-0.5 font-mono text-[10.5px] font-medium tracking-[0.06em] text-sniff-green uppercase transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
            answered
              ? "translate-y-0 scale-100 opacity-100"
              : "pointer-events-none translate-y-1 scale-95 opacity-0"
          )}
          aria-hidden={!answered}
        >
          <Check aria-hidden="true" className="size-3 stroke-[2.5]" />
          <span>Done</span>
        </span>
      </div>

      <h2
        id={id}
        className="font-display text-[23px] leading-[1.22] font-normal tracking-[-0.015em] text-balance text-sniff-green sm:text-[26px]"
      >
        {children}
      </h2>
      {description && <div className="pt-1.5">{description}</div>}
    </div>
  )
}
