"use client"

import * as React from "react"
import Image from "next/image"
import { CalendarCheck2, Lock } from "lucide-react"

import { BrandDivider } from "@/components/questionnaire/brand-divider"
import { BreathAtmosphere } from "@/components/questionnaire/breath-atmosphere"
import { InteractiveDogPortrait } from "@/components/questionnaire/interactive-dog-portrait"
import { QuestionnaireHeader } from "@/components/questionnaire/questionnaire-header"
import { cn } from "@/lib/utils"

const DOG_INTERACTION_NOTES = [
  "Tap to say hello · 300M scent receptors",
  "Trained gently with play and praise",
  "Every sample is confirmed with AI",
  "Take your time. No rush here",
] as const

export interface ChapterVisual {
  eyebrow: string
  caption: string
  note: string
  monoAside: string
  variant?: "photo" | "illustration"
  imageSrc: string
  mobileImageSrc?: string
  imageAlt: string
  imagePositionClass?: string
}

interface QuestionnaireShellProps {
  step: 1 | 2 | 3
  sectionLabel: string
  completed?: boolean
  answeredQuestions?: number
  totalQuestions?: number
  chapter: ChapterVisual
  chapterFooterAction?: React.ReactNode
  heading?: string
  supportingCopy?: string
  reassuranceText?: string
  visitStatus?: string
  children: React.ReactNode
}

export function QuestionnaireShell({
  step,
  sectionLabel,
  completed = false,
  answeredQuestions,
  totalQuestions,
  chapter,
  chapterFooterAction,
  heading,
  supportingCopy,
  reassuranceText = "Your information is private and helps us prepare for your test.",
  visitStatus = "Your visit is confirmed for 3 days from now",
  children,
}: QuestionnaireShellProps) {
  const [dogTapIndex, setDogTapIndex] = React.useState(0)

  const liveDogBadge = React.useMemo(() => {
    if (dogTapIndex > 0) {
      return DOG_INTERACTION_NOTES[dogTapIndex % DOG_INTERACTION_NOTES.length]
    }
    if (
      typeof answeredQuestions === "number" &&
      typeof totalQuestions === "number" &&
      answeredQuestions > 0
    ) {
      return answeredQuestions >= totalQuestions
        ? "All noted · ready for the next step"
        : `${answeredQuestions} of ${totalQuestions} noted · doing great`
    }
    return DOG_INTERACTION_NOTES[0]
  }, [dogTapIndex, answeredQuestions, totalQuestions])

  return (
    <div className="min-h-svh bg-light text-foreground">
      <QuestionnaireHeader
        step={step}
        sectionLabel={sectionLabel}
        completed={completed}
        answeredQuestions={answeredQuestions}
        totalQuestions={totalQuestions}
      />

      <div className="mx-auto max-w-[1440px] lg:grid lg:min-h-[calc(100svh-72px)] lg:grid-cols-[minmax(360px,41%)_1fr]">
        {/* Left editorial chapter visual: sticky full-height on desktop, rounded band on mobile */}
        <aside
          aria-label="Dognosis visual chapter"
          className="px-4 pt-4 lg:sticky lg:top-[72px] lg:h-[calc(100svh-72px)] lg:p-0"
        >
          <div
            className={cn(
              "relative h-[210px] overflow-hidden rounded-[20px] sm:h-[250px] lg:h-full lg:rounded-none",
              !completed && chapter.variant === "illustration"
                ? "bg-[#f2e9d5]"
                : "bg-deep-green"
            )}
          >
            {completed ? (
              <>
                <Image
                  src="/brand/grain-green.jpg"
                  alt=""
                  fill
                  priority
                  sizes="(min-width: 1024px) 41vw, 100vw"
                  className="dg-photo-reveal object-cover opacity-80"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-b from-[#093834]/55 via-[#093834]/25 to-[#093834]/90"
                />
                <div className="relative z-10 flex h-full flex-col justify-between p-5 sm:p-7 lg:p-10">
                  <div className="flex items-center justify-between gap-4">
                    <Image
                      src="/brand/dognosis-logo-pawrange.svg"
                      alt="Dognosis"
                      width={132}
                      height={22}
                      className="h-[20px] w-auto opacity-95 lg:h-[22px]"
                    />
                    <span className="font-mono text-[11px] tracking-[0.08em] text-whiff-mint/85">
                      step 03 / 03
                    </span>
                  </div>

                  {/* Iconic Dognosis blurred mint dog-nose mark in a gentle breath ring */}
                  <div className="hidden lg:flex lg:items-center lg:justify-center">
                    <div className="relative flex size-48 items-center justify-center rounded-full border border-whiff-mint/20 bg-deep-green/45 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.5)] backdrop-blur-xs">
                      <span
                        aria-hidden="true"
                        className="dg-breath-ring absolute -inset-4 rounded-full border border-whiff-mint/25"
                      />
                      <Image
                        src="/brand/nose.png"
                        alt="Dognosis olfactory signature mark"
                        width={160}
                        height={160}
                        className="size-36 rounded-full object-cover"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="font-mono text-[11px] tracking-[0.08em] text-whiff-mint uppercase">
                      {chapter.eyebrow}
                    </p>
                    <p className="font-display text-[24px] leading-[1.12] font-normal tracking-[-0.02em] text-light-minor sm:text-[28px] lg:text-[34px]">
                      {chapter.caption}
                    </p>
                    <p className="hidden max-w-[34ch] text-[14.5px] leading-[1.55] text-white/80 lg:block">
                      {chapter.note}
                    </p>
                    <p className="font-mono text-[11.5px] tracking-[0.05em] text-whiff-mint/85">
                      {chapter.monoAside}
                    </p>
                  </div>
                </div>
              </>
            ) : chapter.variant === "illustration" ? (
              <>
                <div className="absolute inset-x-0 top-10 bottom-0 z-0 flex items-end justify-center px-4 lg:top-16 lg:px-8">
                  <InteractiveDogPortrait
                    src={chapter.imageSrc}
                    alt={chapter.imageAlt}
                    reactionCount={answeredQuestions ?? 0}
                    badgeText={liveDogBadge}
                    onDogInteract={() => setDogTapIndex((i) => i + 1)}
                    className="h-full"
                    sizes="(min-width: 1024px) 41vw, calc(100vw - 2rem)"
                  />
                </div>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(242,233,213,0)_46%,rgba(242,233,213,0.92)_78%,rgba(242,233,213,0.98)_100%)]"
                />

                <div className="pointer-events-none relative z-10 flex h-full flex-col justify-between p-5 sm:p-7 lg:p-10">
                  <div className="flex items-center justify-between gap-3">
                    <div className="inline-flex items-center gap-2.5 rounded-full border border-[rgba(10,78,70,0.16)] bg-white/80 px-3 py-1 backdrop-blur-md">
                      <Image
                        src="/brand/nose.png"
                        alt=""
                        width={20}
                        height={20}
                        aria-hidden="true"
                        className="size-4.5 rounded-full object-cover"
                      />
                      <span className="font-mono text-[10.5px] tracking-[0.08em] text-sniff-green uppercase">
                        {chapter.eyebrow}
                      </span>
                    </div>

                    {chapterFooterAction && (
                      <div className="pointer-events-auto shrink-0">
                        {chapterFooterAction}
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <p className="font-display text-[24px] leading-[1.12] font-normal tracking-[-0.02em] text-balance text-deep-green sm:text-[28px] lg:text-[34px]">
                      {chapter.caption}
                    </p>
                    <p className="hidden max-w-[36ch] text-[14.5px] leading-[1.55] text-[#454037] lg:block">
                      {chapter.note}
                    </p>
                    <p className="font-mono text-[11.5px] tracking-[0.05em] text-sniff-green">
                      {dogTapIndex > 0
                        ? `→ ${liveDogBadge}`
                        : chapter.monoAside}
                    </p>
                  </div>
                </div>
              </>
            ) : (
              <>
                {chapter.mobileImageSrc && (
                  <Image
                    src={chapter.mobileImageSrc}
                    alt={chapter.imageAlt}
                    fill
                    priority
                    sizes="(max-width: 1023px) calc(100vw - 2rem), 41vw"
                    className={cn(
                      "dg-photo-reveal object-cover lg:hidden",
                      chapter.imagePositionClass ?? "object-center"
                    )}
                  />
                )}
                <Image
                  src={chapter.imageSrc}
                  alt={chapter.imageAlt}
                  fill
                  priority
                  sizes="(min-width: 1024px) 41vw, calc(100vw - 2rem)"
                  className={cn(
                    "dg-photo-reveal object-cover",
                    chapter.mobileImageSrc && "hidden lg:block",
                    chapter.imagePositionClass ?? "object-center"
                  )}
                />
                {/* Authentic botanical grain overlay from dognosis.tech */}
                <Image
                  src="/brand/grain-green.jpg"
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 41vw, calc(100vw - 2rem)"
                  aria-hidden="true"
                  className="pointer-events-none object-cover opacity-[0.12] mix-blend-soft-light"
                />
                {/* Dognosis bottom-up tonal scrim */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-[linear-gradient(180deg,rgba(9,56,52,0.14)_0%,rgba(9,56,52,0.12)_38%,rgba(9,56,52,0.72)_72%,rgba(9,56,52,0.95)_100%)]"
                />

                <div className="relative z-10 flex h-full flex-col justify-between p-5 sm:p-7 lg:p-10">
                  <div className="flex items-center justify-between gap-3">
                    <div className="inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-deep-green/55 px-3 py-1 backdrop-blur-md">
                      <Image
                        src="/brand/nose.png"
                        alt=""
                        width={20}
                        height={20}
                        aria-hidden="true"
                        className="size-4.5 rounded-full object-cover"
                      />
                      <span className="font-mono text-[10.5px] tracking-[0.08em] text-whiff-mint uppercase">
                        {chapter.eyebrow}
                      </span>
                    </div>

                    {chapterFooterAction && (
                      <div className="shrink-0">{chapterFooterAction}</div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <p className="font-display text-[24px] leading-[1.12] font-normal tracking-[-0.02em] text-balance text-light-minor sm:text-[28px] lg:text-[34px]">
                      {chapter.caption}
                    </p>
                    <p className="hidden max-w-[36ch] text-[14.5px] leading-[1.55] text-white/82 lg:block">
                      {chapter.note}
                    </p>
                    <p className="font-mono text-[11.5px] tracking-[0.05em] text-whiff-mint/90">
                      {chapter.monoAside}
                    </p>
                  </div>
                </div>
              </>
            )}
          </div>
        </aside>

        {/* Right editorial questionnaire column directly on #F5F7F6 open ground */}
        <main className="relative overflow-hidden px-5 pt-7 pb-14 sm:px-8 lg:px-14 lg:py-12 xl:px-20 xl:py-14">
          <BreathAtmosphere className="absolute inset-0 z-0" />

          <div className="relative z-10 mx-auto w-full max-w-[560px]">
            {heading && supportingCopy && (
              <>
                <section
                  aria-labelledby="intro-heading"
                  className="dg-enter space-y-5 pb-7 sm:pb-8"
                >
                  <div className="inline-flex items-center gap-2 rounded-full border border-[rgba(10,78,70,0.12)] bg-fur-minor px-3.5 py-1.5 text-[12.5px] font-medium text-sniff-green">
                    <CalendarCheck2
                      aria-hidden="true"
                      className="size-3.5 text-sniff-green/80"
                    />
                    <span>{visitStatus}</span>
                  </div>

                  <div className="space-y-3">
                    <h1
                      id="intro-heading"
                      className="font-display text-[34px] leading-[1.06] font-normal tracking-[-0.025em] text-balance text-deep-green sm:text-[44px]"
                    >
                      {heading}
                    </h1>

                    <p className="max-w-[52ch] text-[16px] leading-[1.6] text-[#3d4641] sm:text-[17px]">
                      {supportingCopy}
                    </p>
                  </div>

                  <p className="flex items-start gap-2.5 rounded-xl border-l-2 border-sniff-green/45 bg-fur-minor/80 px-3.5 py-2.5 text-[13.5px] leading-relaxed text-[#4f5853]">
                    <Lock
                      aria-hidden="true"
                      className="mt-[3px] size-3.5 shrink-0 text-sniff-green/80"
                    />
                    <span>{reassuranceText}</span>
                  </p>
                </section>

                <BrandDivider accent className="pb-7 sm:pb-8" />
              </>
            )}

            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
