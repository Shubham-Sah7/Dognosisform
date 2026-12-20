"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { RotateCcw } from "lucide-react"

import { BrandDivider } from "@/components/questionnaire/brand-divider"
import {
  HeightQuestion,
  type HeightAnswerState,
} from "@/components/questionnaire/height-question"
import { QuestionnaireFooter } from "@/components/questionnaire/questionnaire-footer"
import {
  QuestionnaireShell,
  type ChapterVisual,
} from "@/components/questionnaire/questionnaire-shell"
import {
  RespondentQuestion,
  type RespondentOption,
} from "@/components/questionnaire/respondent-question"
import { TrustOpeningPortal } from "@/components/questionnaire/trust-opening-portal"
import { isHeightInRange, isImperialInchesOutOfRange } from "@/lib/height"
import {
  updateAnswers,
  useQuestionnaireAnswers,
} from "@/lib/questionnaire-store"

const INTRO_SEEN_KEY = "dognosis.introSeen.v1"

const introListeners = new Set<() => void>()

function subscribeIntro(listener: () => void) {
  introListeners.add(listener)
  return () => {
    introListeners.delete(listener)
  }
}

function getIntroSnapshot(): boolean {
  if (typeof window === "undefined") return false
  try {
    if (window.sessionStorage.getItem(INTRO_SEEN_KEY) === "1") return false
  } catch {
    // Allow intro if storage is restricted.
  }
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

function getIntroServerSnapshot(): boolean {
  return false
}

function markIntroSeen() {
  try {
    window.sessionStorage.setItem(INTRO_SEEN_KEY, "1")
  } catch {
    // Ignore privacy-mode storage failures.
  }
  introListeners.forEach((l) => l())
}

const ABOUT_YOU_CHAPTER: ChapterVisual = {
  eyebrow: "chapter 01 · about you",
  caption: "You're in good hands.",
  note: "Take a calm moment before your upcoming visit. There's no rush, and your answers stay completely private.",
  monoAside: "→ private · takes ~3 minutes",
  imageSrc: "/brand/scene-rooftop-tall.webp",
  mobileImageSrc: "/brand/scene-rooftop.webp",
  imageAlt:
    "A woman in terracotta linen breathing calmly on a sunlit terrace surrounded by plants",
  imagePositionClass: "object-[50%_24%]",
}

export function AboutYouPage() {
  const router = useRouter()
  const { respondent, height } = useQuestionnaireAnswers()
  const shouldAutoShow = React.useSyncExternalStore(
    subscribeIntro,
    getIntroSnapshot,
    getIntroServerSnapshot
  )
  const [replayOpen, setReplayOpen] = React.useState(false)

  const handlePortalFinish = React.useCallback(() => {
    setReplayOpen(false)
    markIntroSeen()
  }, [])

  const inchesOutOfRange = isImperialInchesOutOfRange(
    height.unit,
    height.inchesInput
  )

  const hasValidNumericHeight =
    height.specialChoice === null &&
    height.canonicalCm !== null &&
    !inchesOutOfRange &&
    isHeightInRange(height.canonicalCm)

  const hasHeightAnswer = height.specialChoice !== null || hasValidNumericHeight
  const answeredQuestions =
    (respondent !== null ? 1 : 0) + (hasHeightAnswer ? 1 : 0)
  const canContinue = respondent !== null && hasHeightAnswer

  function handleRespondentChange(value: RespondentOption) {
    updateAnswers({ respondent: value })
  }

  function handleHeightChange(next: HeightAnswerState) {
    updateAnswers({ height: next })
  }

  function handleContinue() {
    if (!canContinue) return
    router.push("/health-history")
  }

  return (
    <>
      <TrustOpeningPortal
        open={shouldAutoShow || replayOpen}
        onFinish={handlePortalFinish}
      />

      <QuestionnaireShell
        step={1}
        sectionLabel="About you"
        answeredQuestions={answeredQuestions}
        totalQuestions={2}
        chapter={ABOUT_YOU_CHAPTER}
        chapterFooterAction={
          <button
            type="button"
            onClick={() => setReplayOpen(true)}
            className="dg-focus-ring inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/25 bg-deep-green/55 px-2.5 py-1 font-mono text-[10.5px] tracking-[0.04em] text-whiff-mint backdrop-blur-md transition-colors hover:bg-deep-green/80"
          >
            <RotateCcw aria-hidden="true" className="size-3" />
            <span>Replay welcome</span>
          </button>
        }
        heading="Let's get to know you."
        supportingCopy="We just need a few details to prepare for your upcoming visit. This should only take a few minutes."
      >
        <div className="space-y-8 sm:space-y-9">
          <div className="dg-enter dg-delay-1">
            <RespondentQuestion
              value={respondent}
              onChange={handleRespondentChange}
            />
          </div>

          <BrandDivider />

          <div className="dg-enter dg-delay-2">
            <HeightQuestion state={height} onChange={handleHeightChange} />
          </div>

          <div className="dg-enter dg-delay-3">
            <QuestionnaireFooter
              step={1}
              canContinue={canContinue}
              onContinue={handleContinue}
            />
          </div>
        </div>
      </QuestionnaireShell>
    </>
  )
}
