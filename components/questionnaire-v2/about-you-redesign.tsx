"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Lock } from "lucide-react"

import type { HeightAnswerState } from "@/components/questionnaire/height-question"
import type { RespondentOption } from "@/components/questionnaire/respondent-question"
import {
  Footer,
  Logo,
  MembershipPill,
  StepIndicator,
} from "@/components/questionnaire-v2/chrome"
import {
  CompanionFloating,
  CompanionPanel,
  companionStyles,
  sendScent,
  useCompanion,
  type DogMood,
} from "@/components/questionnaire-v2/dog-companion"
import { HeightField } from "@/components/questionnaire-v2/height-field"
import { RespondentCards } from "@/components/questionnaire-v2/respondent-cards"
import {
  cmToFeetInches,
  formatCm,
  formatFeetInches,
  isHeightInRange,
  isImperialInchesOutOfRange,
  MAX_HEIGHT_CM,
} from "@/lib/height"
import {
  updateAnswers,
  useQuestionnaireAnswers,
} from "@/lib/questionnaire-store"

/* -------------------------------------------------------------------------- */
/* What the dog says                                                          */
/* -------------------------------------------------------------------------- */

const LINES = {
  intro:
    "Hi there! I'll keep you company while you fill this in. It only takes a couple of minutes.",
  welcomeBack: "Welcome back! Your answers are just as you left them.",
  heightHint: "Roughly is fine. Or tap a quick reference below.",
  special: "That's completely fine. No need to guess.",
  unusual: "Hmm, that looks a little unusual. Mind double-checking?",
  toImperial: "Feet and inches it is.",
  toMetric: "Back to centimetres.",
  done: "All done here! Tap Continue whenever you're ready.",
} as const

const RESPONDENT_REPLIES: Record<RespondentOption, string> = {
  Myself: "Lovely to meet you. Next, your height.",
  "Myself, with help from family":
    "How nice to have family close by. Next, your height.",
  "A family member or friend, on my behalf":
    "Thank you for helping them. Next, their height.",
}

/** Gap between two speech bubbles so each one can be read. */
const READING_GAP_MS = 1700

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

/* -------------------------------------------------------------------------- */

export function AboutYouRedesign() {
  const router = useRouter()
  const { respondent, height } = useQuestionnaireAnswers()
  const { state: dog, react } = useCompanion(LINES.intro)

  const isHeightValid =
    height.specialChoice !== null ||
    (height.canonicalCm !== null &&
      !isImperialInchesOutOfRange(height.unit, height.inchesInput) &&
      isHeightInRange(height.canonicalCm))
  const canContinue = respondent !== null && isHeightValid

  /* ---------------------------- conversation engine --------------------------- */

  // Only react to changes the person just made (not to answers restored on load).
  const lastTouch = React.useRef<{ el: Element | null; at: number }>({
    el: null,
    at: 0,
  })
  const markTouch = (event: React.SyntheticEvent) => {
    const target = event.target as Element
    lastTouch.current = {
      el: target.closest("button, input") ?? target,
      at: Date.now(),
    }
  }
  const isUserChange = React.useCallback(
    () => Date.now() - lastTouch.current.at < 2000,
    []
  )

  const pending = React.useRef(new Map<string, { timer: number; at: number }>())
  const freeAt = React.useRef(0)
  const lastShownAt = React.useRef(0)

  /** Earliest moment the next line may appear, given what is still queued. */
  const recomputeFreeAt = React.useCallback(() => {
    let latest = 0
    pending.current.forEach(({ at }) => {
      latest = Math.max(latest, at + READING_GAP_MS)
    })
    freeAt.current = Math.max(latest, lastShownAt.current + READING_GAP_MS)
  }, [])

  const cancel = React.useCallback(
    (topic: string) => {
      const entry = pending.current.get(topic)
      if (!entry) return
      window.clearTimeout(entry.timer)
      pending.current.delete(topic)
      recomputeFreeAt()
    },
    [recomputeFreeAt]
  )

  const schedule = React.useCallback(
    (topic: string, message: string, mood: DogMood, delay: number) => {
      const at = Math.max(Date.now() + delay, freeAt.current)
      freeAt.current = at + READING_GAP_MS
      const timer = window.setTimeout(() => {
        pending.current.delete(topic)
        lastShownAt.current = Date.now()
        react(message, mood)
      }, at - Date.now())
      pending.current.set(topic, { timer, at })
    },
    [react]
  )

  const say = React.useCallback(
    (topic: string, message: string, mood: DogMood, delay = 0) => {
      cancel(topic)
      // The closing cheer always comes last: lift it out, then re-queue it.
      const doneQueued = topic !== "done" && pending.current.has("done")
      if (doneQueued) cancel("done")
      schedule(topic, message, mood, delay)
      if (doneQueued) schedule("done", LINES.done, "hop", 0)
    },
    [cancel, schedule]
  )

  React.useEffect(() => {
    const timers = pending.current
    return () => timers.forEach(({ timer }) => window.clearTimeout(timer))
  }, [])

  /* ------------------------------ greeting ------------------------------ */

  const latestRespondent = React.useRef(respondent)
  React.useEffect(() => {
    latestRespondent.current = respondent
  }, [respondent])
  React.useEffect(() => {
    // Answers restored from this session arrive just after hydration.
    const timer = window.setTimeout(() => {
      if (latestRespondent.current !== null) react(LINES.welcomeBack, "tilt")
    }, 1400)
    return () => window.clearTimeout(timer)
  }, [react])

  /* ------------------------------ respondent ------------------------------ */

  const heightRef = React.useRef<HTMLDivElement>(null)
  const prevRespondent = React.useRef(respondent)
  React.useEffect(() => {
    if (respondent === prevRespondent.current) return
    const wasEmpty = prevRespondent.current === null
    prevRespondent.current = respondent
    if (!respondent || !isUserChange()) return

    const arrives = sendScent(lastTouch.current.el)
    say("respondent", RESPONDENT_REPLIES[respondent], "sniff", arrives)

    if (wasEmpty) {
      window.setTimeout(() => {
        heightRef.current?.scrollIntoView({
          behavior: prefersReducedMotion() ? "auto" : "smooth",
          block: "center",
        })
      }, arrives + 250)
    }
  }, [respondent, say, isUserChange])

  /* -------------------------------- height -------------------------------- */

  const prevUnit = React.useRef(height.unit)
  React.useEffect(() => {
    if (height.unit === prevUnit.current) return
    prevUnit.current = height.unit
    if (isUserChange()) {
      say(
        "unit",
        height.unit === "ft-in" ? LINES.toImperial : LINES.toMetric,
        "tilt"
      )
    }
  }, [height.unit, say, isUserChange])

  const prevSpecial = React.useRef(height.specialChoice)
  React.useEffect(() => {
    if (height.specialChoice === prevSpecial.current) return
    prevSpecial.current = height.specialChoice
    if (height.specialChoice && isUserChange()) {
      cancel("hint")
      cancel("height")
      say("special", LINES.special, "sniff", sendScent(lastTouch.current.el))
    }
  }, [height.specialChoice, say, cancel, isUserChange])

  // Numeric height: wait for a pause in typing, then acknowledge or query it.
  const heightKey =
    height.specialChoice === null && height.canonicalCm !== null
      ? `${height.unit}:${height.canonicalCm}:${height.inchesInput}`
      : null
  const prevHeightKey = React.useRef(heightKey)
  React.useEffect(() => {
    if (heightKey === prevHeightKey.current) return
    prevHeightKey.current = heightKey
    if (heightKey === null || !isUserChange()) return
    cancel("hint")

    const source = lastTouch.current.el
    const timer = window.setTimeout(() => {
      const cm = height.canonicalCm
      if (cm === null) return
      const inchesBad = isImperialInchesOutOfRange(
        height.unit,
        height.inchesInput
      )
      if (!inchesBad && isHeightInRange(cm)) {
        const { feet, inches } = cmToFeetInches(cm)
        const label =
          height.unit === "cm"
            ? `${formatCm(cm)} cm`
            : formatFeetInches(feet, inches)
        say("height", `${label}. Noted!`, "sniff", sendScent(source))
      } else if (
        inchesBad ||
        cm > MAX_HEIGHT_CM ||
        height.cmInput.length >= 3
      ) {
        say("height", LINES.unusual, "tilt")
      }
    }, 850)
    return () => window.clearTimeout(timer)
  }, [
    heightKey,
    height.canonicalCm,
    height.unit,
    height.inchesInput,
    height.cmInput,
    say,
    cancel,
    isUserChange,
  ])

  const hinted = React.useRef(false)
  function handleHeightFocus(event: React.FocusEvent) {
    if (hinted.current || !(event.target instanceof HTMLInputElement)) return
    hinted.current = true
    if (!isHeightValid) say("hint", LINES.heightHint, "tilt", 1200)
  }

  /* -------------------------------- all done -------------------------------- */

  const prevCanContinue = React.useRef(canContinue)
  React.useEffect(() => {
    if (canContinue === prevCanContinue.current) return
    prevCanContinue.current = canContinue
    if (canContinue && isUserChange()) say("done", LINES.done, "hop", 1200)
    if (!canContinue) cancel("done")
  }, [canContinue, say, cancel, isUserChange])

  /* ---------------------------------------------------------------------- */

  return (
    <div className="min-h-svh bg-[#F9F3E8] text-shadow-ink lg:grid lg:grid-cols-[minmax(380px,37%)_1fr]">
      {/* Left: the companion's stage (desktop) */}
      <aside className="relative hidden lg:sticky lg:top-0 lg:block lg:h-svh">
        <div className="absolute top-7 left-8 z-10 xl:left-12">
          <Logo />
        </div>
        <CompanionPanel state={dog} />
      </aside>

      {/* Mobile companion */}
      <CompanionFloating state={dog} />

      {/* Right: questionnaire */}
      <div className="flex min-w-0 flex-col">
        <div className="flex items-center justify-between gap-3 px-5 pt-5 lg:hidden">
          <Logo />
          <MembershipPill />
        </div>

        <div className="flex items-start justify-between gap-6 px-5 pt-6 sm:px-8 lg:px-12 lg:pt-7 xl:px-16">
          <StepIndicator current={1} />
          <div className="hidden lg:block">
            <MembershipPill />
          </div>
        </div>

        <main
          className="w-full max-w-[860px] px-5 pt-8 pb-44 sm:px-8 lg:px-12 lg:pt-10 lg:pb-16 xl:px-16"
          onPointerDownCapture={markTouch}
          onKeyDownCapture={markTouch}
          onInputCapture={markTouch}
        >
          <section aria-labelledby="v2-intro" className="space-y-5">
            <p className="text-[12.5px] font-semibold tracking-[0.24em] text-sniff-green uppercase sm:text-[13px]">
              Step 1 of 3
            </p>
            <div>
              <h1
                id="v2-intro"
                className="font-display text-[40px] leading-[1.02] font-normal tracking-[-0.03em] text-deep-green sm:text-[54px] xl:text-[60px]"
              >
                Let&rsquo;s get to know you.
              </h1>
              <span
                aria-hidden="true"
                className="mt-4 block h-1 w-11 rounded-full bg-pawrange"
              />
            </div>
            <p className="max-w-[52ch] text-[16.5px] leading-[1.55] text-[#4a4d47] sm:text-[17.5px]">
              A few simple details help us prepare for your upcoming visit. This
              should only take a few minutes.
            </p>
            <p className="inline-flex items-start gap-2.5 rounded-[22px] bg-[#EAEFDF] px-5 py-3 text-[15px] leading-snug text-deep-green sm:items-center sm:rounded-full">
              <Lock
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 sm:mt-0"
              />
              Your information is private and helps us prepare for your test.
            </p>
          </section>

          <div className="mt-10 space-y-10 sm:mt-11">
            <RespondentCards
              value={respondent}
              onChange={(value: RespondentOption) =>
                updateAnswers({ respondent: value })
              }
            />

            {/* The next question joins the conversation once the first is answered */}
            {respondent !== null && (
              <div
                ref={heightRef}
                className={companionStyles.revealIn}
                onFocusCapture={handleHeightFocus}
              >
                <HeightField
                  state={height}
                  onChange={(next: HeightAnswerState) =>
                    updateAnswers({ height: next })
                  }
                />
              </div>
            )}

            <div data-companion-avoid>
              <Footer
                current={1}
                canContinue={canContinue}
                pulse={canContinue}
                onContinue={() => canContinue && router.push("/health-history")}
                remainingCopy={
                  respondent === null
                    ? "Two quick questions on this page."
                    : "Only 2 more steps after this."
                }
              />
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
