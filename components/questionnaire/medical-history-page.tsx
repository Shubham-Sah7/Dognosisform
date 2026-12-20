"use client"

import { useRouter } from "next/navigation"
import { ArrowLeft, Check, Lock } from "lucide-react"

import { Button } from "@/components/ui/button"
import { BrandDivider } from "@/components/questionnaire/brand-divider"
import { MedicalConditionsQuestion } from "@/components/questionnaire/medical-conditions-question"
import { QuestionnaireFooter } from "@/components/questionnaire/questionnaire-footer"
import {
  QuestionnaireShell,
  type ChapterVisual,
} from "@/components/questionnaire/questionnaire-shell"
import { SingleChoiceQuestion } from "@/components/questionnaire/single-choice-question"
import {
  STANDARD_CHOICES,
  updateAnswers,
  useQuestionnaireAnswers,
} from "@/lib/questionnaire-store"

const FAMILY_CANCER_QUESTION = "Has any blood relative ever had cancer?"
const FAMILY_CANCER_HINT =
  "Parents, brothers, sisters, children, grandparents, aunts, uncles, cousins. Not your husband/wife or in-laws. 'Don't know' is fine."

const MEDICAL_HISTORY_CHAPTER: ChapterVisual = {
  eyebrow: "chapter 03 · almost done",
  caption: "Gentle from start to finish.",
  note: "During your upcoming visit, you'll simply breathe into a soft mask for ten minutes from the comfort of home.",
  monoAside: "→ final step · completely confidential",
  imageSrc: "/brand/step-breathe.webp",
  imageAlt:
    "A woman in warm ochre linen with her eyes closed, breathing peacefully into a soft sage mask",
  imagePositionClass: "object-[50%_20%]",
}

const COMPLETED_CHAPTER: ChapterVisual = {
  eyebrow: "ready for your visit",
  caption: "We're ready for your visit.",
  note: "Your answers have been noted quietly so our specialists and clinical team can prepare everything ahead of time.",
  monoAside: "→ sample collection in 3 days",
  imageSrc: "/brand/grain-green.jpg",
  imageAlt: "Dognosis deep botanical green backdrop",
}

const NEXT_STEPS = [
  {
    number: "01",
    title: "Your answers are with our care team",
    description:
      "Everything you shared remains private and helps us prepare for your test.",
  },
  {
    number: "02",
    title: "Home sample collection in 3 days",
    description:
      "A trained specialist will visit you at your booked time for a gentle 10-minute breath collection.",
  },
  {
    number: "03",
    title: "Need to adjust something?",
    description:
      "You can reopen and update your answers anytime before your upcoming visit.",
  },
] as const

export function MedicalHistoryPage() {
  const router = useRouter()
  const { medicalConditions, familyCancerHistory, isCompleted } =
    useQuestionnaireAnswers()

  const canComplete =
    medicalConditions.length > 0 && familyCancerHistory !== null
  const answeredQuestions =
    (medicalConditions.length > 0 ? 1 : 0) +
    (familyCancerHistory !== null ? 1 : 0)

  function handleBack() {
    router.push("/health-history")
  }

  function handleComplete() {
    if (!canComplete) return
    updateAnswers({ isCompleted: true })
    if (typeof window !== "undefined") {
      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
      window.scrollTo({
        top: 0,
        behavior: reducedMotion ? "auto" : "smooth",
      })
    }
  }

  function handleReopen() {
    updateAnswers({ isCompleted: false })
  }

  if (isCompleted) {
    return (
      <QuestionnaireShell
        step={3}
        sectionLabel="Completed"
        completed
        chapter={COMPLETED_CHAPTER}
      >
        <section
          aria-labelledby="completion-heading"
          className="dg-enter space-y-8"
        >
          <div className="space-y-5">
            <div className="inline-flex size-12 items-center justify-center rounded-full bg-sage-soft text-sniff-green ring-4 ring-whiff-mint/40">
              <Check aria-hidden="true" className="size-6 stroke-[2.4]" />
            </div>

            <div className="space-y-3">
              <p className="font-mono text-[11px] font-medium tracking-[0.12em] text-sniff-green/80 uppercase">
                Pre-test questionnaire complete
              </p>
              <h1
                id="completion-heading"
                className="font-display text-[36px] leading-[1.06] font-normal tracking-[-0.025em] text-deep-green sm:text-[44px]"
              >
                Thank you. You&apos;re all set.
              </h1>
              <p className="max-w-[52ch] text-[16px] leading-[1.6] text-[#3d4641] sm:text-[17px]">
                We&apos;ve noted your answers for your upcoming visit in 3 days.
                There&apos;s nothing else you need to fill in right now.
              </p>
            </div>
          </div>

          <div className="divide-y divide-[rgba(10,78,70,0.12)] border-y border-[rgba(10,78,70,0.12)]">
            {NEXT_STEPS.map((item) => (
              <div
                key={item.number}
                className="grid grid-cols-[2.25rem_1fr] gap-3 py-5"
              >
                <span className="pt-0.5 font-mono text-[12px] font-medium text-pawrange">
                  {item.number}
                </span>
                <div className="space-y-1">
                  <h2 className="text-[15.5px] font-semibold text-sniff-green">
                    {item.title}
                  </h2>
                  <p className="text-[14.5px] leading-[1.55] text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-4 pt-1 sm:flex-row sm:items-center sm:justify-between">
            <p className="inline-flex items-center gap-2 text-[13.5px] text-muted-foreground">
              <Lock
                aria-hidden="true"
                className="size-3.5 shrink-0 text-sniff-green/80"
              />
              <span>Annual membership · Visit confirmed</span>
            </p>

            <Button
              type="button"
              variant="outline"
              onClick={handleReopen}
              className="group dg-focus-ring h-12 cursor-pointer rounded-full border-[rgba(10,78,70,0.28)] bg-white px-6 text-[14.5px] font-medium text-sniff-green transition-all duration-200 hover:border-sniff-green hover:bg-sage-soft hover:text-sniff-green"
            >
              <ArrowLeft
                aria-hidden="true"
                className="size-4 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-x-[3px]"
              />
              <span>Review or update answers</span>
            </Button>
          </div>
        </section>
      </QuestionnaireShell>
    )
  }

  return (
    <QuestionnaireShell
      step={3}
      sectionLabel="Medical history"
      answeredQuestions={answeredQuestions}
      totalQuestions={2}
      chapter={MEDICAL_HISTORY_CHAPTER}
      heading="Almost there. Just a little more."
      supportingCopy="Understanding your health and family history helps us prepare for your test. Answer what you know. It's completely okay if you're unsure about something."
    >
      <div className="space-y-8 sm:space-y-9">
        <div className="dg-enter dg-delay-1">
          <MedicalConditionsQuestion
            value={medicalConditions}
            onChange={(value) =>
              updateAnswers({
                medicalConditions: value,
                isCompleted: false,
              })
            }
          />
        </div>

        <BrandDivider />

        <div className="dg-enter dg-delay-2">
          <SingleChoiceQuestion
            id="question-07"
            number="07"
            eyebrow="Family history"
            question={FAMILY_CANCER_QUESTION}
            hint={FAMILY_CANCER_HINT}
            options={STANDARD_CHOICES}
            value={familyCancerHistory}
            onChange={(value) =>
              updateAnswers({
                familyCancerHistory: value,
                isCompleted: false,
              })
            }
          />
        </div>

        <div className="dg-enter dg-delay-3">
          <QuestionnaireFooter
            step={3}
            canContinue={canComplete}
            onBack={handleBack}
            onContinue={handleComplete}
            continueLabel="Complete questionnaire"
          />
        </div>
      </div>
    </QuestionnaireShell>
  )
}
