"use client"

import { useRouter } from "next/navigation"

import { BrandDivider } from "@/components/questionnaire/brand-divider"
import { QuestionnaireFooter } from "@/components/questionnaire/questionnaire-footer"
import {
  QuestionnaireShell,
  type ChapterVisual,
} from "@/components/questionnaire/questionnaire-shell"
import { SingleChoiceQuestion } from "@/components/questionnaire/single-choice-question"
import { TobaccoQuestion } from "@/components/questionnaire/tobacco-question"
import {
  STANDARD_CHOICES,
  updateAnswers,
  useQuestionnaireAnswers,
} from "@/lib/questionnaire-store"

const LUMP_QUESTION =
  "In the last 3 months, have you noticed a new lump, or a lump getting bigger (neck, armpit, breast, belly, groin)?"

const ALCOHOL_QUESTION =
  "Have you ever drunk alcohol: beer, wine, whisky, rum, vodka, toddy, arrack, feni or country liquor?"

const HEALTH_HISTORY_CHAPTER: ChapterVisual = {
  eyebrow: "chapter 02 · our pack",
  caption: "Answer at your own pace.",
  note: "Our handlers, clinicians, and trained dogs work together quietly behind the scenes. There's no right or wrong answer here.",
  monoAside: "→ no judgement · 'don't know' is fine",
  variant: "illustration",
  imageSrc: "/brand/dog-portrait.webp",
  imageAlt:
    "A painted portrait of a calm Labrador, half golden and half deep green, looking gently towards you",
}

export function HealthHistoryPage() {
  const router = useRouter()
  const { recentLump, tobacco, alcohol } = useQuestionnaireAnswers()

  const canContinue =
    recentLump !== null && tobacco.length > 0 && alcohol !== null
  const answeredQuestions =
    (recentLump !== null ? 1 : 0) +
    (tobacco.length > 0 ? 1 : 0) +
    (alcohol !== null ? 1 : 0)

  function handleBack() {
    router.push("/")
  }

  function handleContinue() {
    if (!canContinue) return
    router.push("/medical-history")
  }

  return (
    <QuestionnaireShell
      step={2}
      sectionLabel="Health history"
      answeredQuestions={answeredQuestions}
      totalQuestions={3}
      chapter={HEALTH_HISTORY_CHAPTER}
      heading="A little more about your health."
      supportingCopy="These questions help us understand your health background and prepare for your test. There's no judgement here. Just answer as best you can."
    >
      <div className="space-y-8 sm:space-y-9">
        <div className="dg-enter dg-delay-1">
          <SingleChoiceQuestion
            id="question-03"
            number="03"
            eyebrow="Recent changes"
            question={LUMP_QUESTION}
            options={STANDARD_CHOICES}
            value={recentLump}
            onChange={(value) => {
              updateAnswers({ recentLump: value })
            }}
          />
        </div>

        <BrandDivider />

        <div className="dg-enter dg-delay-2">
          <TobaccoQuestion
            value={tobacco}
            onChange={(value) => {
              updateAnswers({ tobacco: value })
            }}
          />
        </div>

        <BrandDivider />

        <div className="dg-enter dg-delay-3">
          <SingleChoiceQuestion
            id="question-05"
            number="05"
            eyebrow="Alcohol history"
            question={ALCOHOL_QUESTION}
            options={STANDARD_CHOICES}
            value={alcohol}
            onChange={(value) => {
              updateAnswers({ alcohol: value })
            }}
          />
        </div>

        <div className="dg-enter dg-delay-3">
          <QuestionnaireFooter
            step={2}
            canContinue={canContinue}
            onContinue={handleContinue}
            onBack={handleBack}
          />
        </div>
      </div>
    </QuestionnaireShell>
  )
}
