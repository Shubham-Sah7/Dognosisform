"use client"

import * as React from "react"
import Image from "next/image"

import {
  RESPONDENT_OPTIONS,
  type RespondentOption,
} from "@/components/questionnaire/respondent-question"
import {
  cmToFeetInches,
  formatCm,
  formatFeetInches,
  isHeightInRange,
  isImperialInchesOutOfRange,
} from "@/lib/height"
import {
  MEDICAL_CONDITION_OPTIONS,
  MEDICAL_EXCLUSIVE_OPTIONS,
  STANDARD_CHOICES,
  TOBACCO_EXCLUSIVE_OPTIONS,
  TOBACCO_SUBSTANCE_OPTIONS,
  updateAnswers,
  useQuestionnaireAnswers,
  type QuestionnaireAnswers,
  type StandardChoice,
} from "@/lib/questionnaire-store"
import { cn } from "@/lib/utils"

import { MultiChoice, RespondentChoice, SingleChoice } from "./choices"
import { COPY } from "./copy"
import { KEEP_IN_PROGRESS, readKept, writeKept } from "@/lib/device-store"
import { DogStage } from "./dog/dog-stage"
import { lookAtElement } from "./dog/look"
import { puffScent } from "./scent-puff"
import {
  createDogSignals,
  DogSignalsContext,
  emitScent,
  setDogMood,
  triggerDogSniff,
  type DogSignals,
} from "./dog/signals"
import { DognosisArrow, DognosisCheck, DognosisIcon } from "./dognosis-icons"
import styles from "./experience.module.css"
import { HeightField } from "./height-field"
import { WalkingDog } from "./walking-dog"

/* -------------------------------------------------------------------------- */
/* The journey                                                                */
/* -------------------------------------------------------------------------- */

const STAGES = [
  { n: "01", label: "Getting to know you" },
  { n: "02", label: "Health history" },
  { n: "03", label: "Medical history" },
] as const

type StepId =
  | "respondent"
  | "height"
  | "lump"
  | "tobacco"
  | "alcohol"
  | "conditions"
  | "family"

interface Step {
  id: StepId
  stage: 1 | 2 | 3
  /** Question wording is fixed by the questionnaire spec. */
  question: string
  hint?: string
  /** What the dog says when the question appears. */
  line: (a: QuestionnaireAnswers) => string
}

const STEPS: Step[] = [
  {
    id: "respondent",
    stage: 1,
    question: "Who is filling in this form?",
    line: () => COPY.intro.respondent,
  },
  {
    id: "height",
    stage: 1,
    question: "Your height (cm)",
    line: (a) =>
      a.respondent === "A family member or friend, on my behalf"
        ? COPY.intro.heightOnBehalf
        : COPY.intro.height,
  },
  {
    id: "lump",
    stage: 2,
    question:
      "In the last 3 months, have you noticed a new lump, or a lump getting bigger (neck, armpit, breast, belly, groin)?",
    line: (a) =>
      a.respondent === "A family member or friend, on my behalf"
        ? COPY.intro.lumpOnBehalf
        : COPY.intro.lump,
  },
  {
    id: "tobacco",
    stage: 2,
    question: "Have you ever used any of these regularly, now or in the past?",
    hint: "Your answers stay private, and they help us read your breath sample correctly.",
    line: () => COPY.intro.tobacco,
  },
  {
    id: "alcohol",
    stage: 2,
    question:
      "Have you ever drunk alcohol: beer, wine, whisky, rum, vodka, toddy, arrack, feni or country liquor?",
    line: () => COPY.intro.alcohol,
  },
  {
    id: "conditions",
    stage: 3,
    question: "Has a doctor ever told you that you have any of these?",
    line: () => COPY.intro.conditions,
  },
  {
    id: "family",
    stage: 3,
    question: "Has any blood relative ever had cancer?",
    hint: "Parents, brothers, sisters, children, grandparents, aunts, uncles, cousins. Not your husband/wife or in-laws. 'Don't know' is fine.",
    line: () => COPY.intro.family,
  },
]

const DONE_INDEX = STEPS.length
const REVIEW_LINE = COPY.review
const DONE_LINE = COPY.done

const ACKS = COPY.acks

const PET_LINES = COPY.pet

const EYE_SQUINT_LINES = COPY.squint

const NOSE_BOOP_LINES = COPY.boop

function isAnswered(step: StepId, a: QuestionnaireAnswers): boolean {
  switch (step) {
    case "respondent":
      return a.respondent !== null
    case "height":
      return (
        a.height.specialChoice !== null ||
        (a.height.canonicalCm !== null &&
          isHeightInRange(a.height.canonicalCm) &&
          !isImperialInchesOutOfRange(a.height.unit, a.height.inchesInput))
      )
    case "lump":
      return a.recentLump !== null
    case "tobacco":
      return a.tobacco.length > 0
    case "alcohol":
      return a.alcohol !== null
    case "conditions":
      return a.medicalConditions.length > 0
    case "family":
      return a.familyCancerHistory !== null
  }
}

function nudgeFor(step: StepId): string {
  switch (step) {
    case "height":
      return COPY.nudge.height
    case "tobacco":
    case "conditions":
      return COPY.nudge.multi
    default:
      return COPY.nudge.single
  }
}

function formatHeightSummary(height: QuestionnaireAnswers["height"]): string {
  if (height.specialChoice === "dont-know") return "Don't know"
  if (height.specialChoice === "prefer-not-to-say") return "Prefer not to say"
  if (height.canonicalCm === null) return COPY.screens.notAnswered
  const cm = `${formatCm(height.canonicalCm)} cm`
  if (height.unit === "ft-in") {
    const { feet, inches } = cmToFeetInches(height.canonicalCm)
    return `${formatFeetInches(feet, inches)} (${cm})`
  }
  return cm
}

/* Step position survives refreshes for the length of the tab session. */
const STEP_KEY = "dognosis.experience.step"

function readSavedStep(): number | null {
  try {
    const raw = readKept(STEP_KEY)
    if (raw === null) return null
    const n = Number(raw)
    return Number.isInteger(n) && n >= 0 && n <= DONE_INDEX ? n : null
  } catch {
    return null
  }
}

function saveStep(n: number) {
  writeKept(STEP_KEY, String(n), KEEP_IN_PROGRESS)
}

const subscribeNoop = () => () => {}

/* -------------------------------------------------------------------------- */
/* Small pieces                                                               */
/* -------------------------------------------------------------------------- */

function DogLine({ text }: { text: string }) {
  const words = text.split(" ")
  return (
    <p className="font-display text-[17px] leading-[1.3] tracking-[-0.015em] text-deep-green sm:text-[20px] lg:text-[22px] xl:text-[24px]">
      {words.map((w, i) => (
        <React.Fragment key={i}>
          <span
            className={styles.word}
            style={{ animationDelay: `${i * 26}ms` }}
          >
            {w}
          </span>{" "}
        </React.Fragment>
      ))}
    </p>
  )
}

function StageProgress({ stepIndex }: { stepIndex: number }) {
  const current = stepIndex >= DONE_INDEX ? 4 : STEPS[stepIndex].stage
  return (
    <nav aria-label="Progress" className="w-full">
      <ol className="flex items-start sm:gap-3.5">
        {STAGES.map((stage, i) => {
          const n = i + 1
          const state =
            current > n ? "complete" : current === n ? "current" : "upcoming"
          return (
            <li
              key={stage.n}
              className={cn(
                "min-w-0 flex-1",
                state !== "current" && "max-sm:w-0 max-sm:flex-none"
              )}
              aria-current={state === "current" ? "step" : undefined}
            >
              <span
                className={cn(
                  "mt-1 flex items-center gap-1.5 text-[14px] leading-none tracking-[0.01em] sm:truncate sm:text-[13px]",
                  state === "upcoming" ? "text-[#6f746d]" : "text-deep-green",
                  state !== "current" && "max-sm:sr-only"
                )}
              >
                <span
                  className={cn(
                    "text-[13px] font-semibold tracking-[0.04em] tabular-nums sm:text-[12px]",
                    state === "current" ? "text-pawrange" : "text-[#6f746d]"
                  )}
                >
                  {stage.n}
                  <span className="sm:hidden"> / 03</span>
                </span>
                <span className={cn(state === "current" && "font-medium")}>
                  {stage.label}
                </span>
                <span className="sr-only">
                  {state === "complete"
                    ? ", complete"
                    : state === "current"
                      ? ", in progress"
                      : ", not started"}
                </span>
              </span>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

/* -------------------------------------------------------------------------- */
/* Experience                                                                 */
/* -------------------------------------------------------------------------- */

export function Experience() {
  const signals = React.useMemo<DogSignals>(() => createDogSignals(), [])
  const answers = useQuestionnaireAnswers()
  const hydrated = React.useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  )

  const [stepState, setStepState] = React.useState<number | null>(null)
  const savedStep = React.useSyncExternalStore(
    subscribeNoop,
    readSavedStep,
    () => null
  )
  const stepIndex =
    stepState ?? (answers.isCompleted ? DONE_INDEX : (savedStep ?? 0))
  const step = stepIndex < DONE_INDEX ? STEPS[stepIndex] : null
  const stage = step ? step.stage : 4

  const [line, setLine] = React.useState<{
    text: string
    key: string
    for: string
  } | null>(null)
  const [interlude, setInterlude] = React.useState<number | null>(null)
  const [dir, setDir] = React.useState<"forward" | "back">("forward")
  const [heightTried, setHeightTried] = React.useState(false)

  const interludeTimer = React.useRef<number | null>(null)
  const headingRef = React.useRef<HTMLHeadingElement>(null)
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const ackCount = React.useRef(0)
  const petCount = React.useRef(0)
  const lineSeq = React.useRef(0)

  // Each question (and the ending) is introduced by the dog; reactions replace it until the step changes.
  const lineKey = step ? `q-${step.id}` : "done"
  // Returning to a saved step: the dog says your answers are saved, once.
  const [returnKey, setReturnKey] = React.useState<string | null>(null)
  const [returnChecked, setReturnChecked] = React.useState(false)
  if (hydrated && !returnChecked) {
    setReturnChecked(true)
    setReturnKey((savedStep ?? 0) > 0 && !answers.isCompleted ? lineKey : null)
  }

  // If someone stays on a question for a while without answering, the dog
  // offers one quiet line of reassurance. Once per question, never repeated.
  const advanceTimer = React.useRef<number | null>(null)
  // How the person last interacted: taps move on by themselves, keys never do.
  const lastInput = React.useRef<"pointer" | "keyboard">("pointer")
  React.useEffect(() => {
    const onPointer = () => {
      lastInput.current = "pointer"
    }
    const onKey = (e: KeyboardEvent) => {
      if (
        e.key === "Tab" ||
        e.key === "Enter" ||
        e.key === " " ||
        e.key.startsWith("Arrow")
      )
        lastInput.current = "keyboard"
    }
    window.addEventListener("pointerdown", onPointer, {
      capture: true,
      passive: true,
    })
    window.addEventListener("keydown", onKey, { capture: true })
    return () => {
      window.removeEventListener("pointerdown", onPointer, { capture: true })
      window.removeEventListener("keydown", onKey, { capture: true })
    }
  }, [])
  const answeredNow = step ? isAnswered(step.id, answers) : true
  const pausedFor = React.useRef<string | null>(null)
  React.useEffect(() => {
    if (!hydrated || !step || answeredNow || interlude !== null) return
    if (pausedFor.current === lineKey) return
    const key = lineKey
    const id = window.setTimeout(() => {
      pausedFor.current = key
      lineSeq.current += 1
      setLine({ text: COPY.pause, key: `pause-${lineSeq.current}`, for: key })
      setDogMood(signals, "listening")
    }, 30000)
    return () => window.clearTimeout(id)
  }, [hydrated, step, answeredNow, interlude, lineKey, signals])

  React.useEffect(() => {
    return () => {
      if (advanceTimer.current) window.clearTimeout(advanceTimer.current)
    }
  }, [])

  const currentLine =
    line && line.for === lineKey
      ? line
      : {
          text: step
            ? returnKey === lineKey
              ? COPY.welcomeBack
              : step.line(answers)
            : answers.isCompleted
              ? DONE_LINE
              : REVIEW_LINE,
          key: step
            ? lineKey
            : `${lineKey}-${answers.isCompleted ? "done" : "review"}`,
        }

  React.useEffect(() => {
    return () => {
      if (interludeTimer.current) window.clearTimeout(interludeTimer.current)
    }
  }, [])

  function say(text: string) {
    lineSeq.current += 1
    setLine({ text, key: `line-${lineSeq.current}`, for: lineKey })
  }

  function acknowledge(el: HTMLElement, text?: string) {
    if (lastInput.current === "pointer" && !signals.pointer.fine)
      navigator.vibrate?.(8)
    setDogMood(signals, "acknowledge")
    puffScent(el)
    emitScent(signals, el)
    if (text) say(text)
  }

  function handleDogPet() {
    const idx = petCount.current % PET_LINES.length
    petCount.current += 1
    say(PET_LINES[idx])
  }

  function handleDogEyeSquint() {
    const idx = petCount.current % EYE_SQUINT_LINES.length
    petCount.current += 1
    say(EYE_SQUINT_LINES[idx])
  }

  function handleDogNoseBoop() {
    const idx = petCount.current % NOSE_BOOP_LINES.length
    petCount.current += 1
    say(NOSE_BOOP_LINES[idx])
  }

  function exclusiveAck(option: string) {
    if (option === "Prefer not to say") return COPY.exclusive.preferNot
    if (option === "Don't know") return COPY.exclusive.dontKnow
    return nextAck()
  }

  // Tapping a single answer moves on by itself after a short beat, so the dog's
  // acknowledgement is seen. Keyboard users stay in control and press Enter.
  function cancelAdvance() {
    if (advanceTimer.current) {
      window.clearTimeout(advanceTimer.current)
      advanceTimer.current = null
    }
  }

  function advanceSoon(via: "pointer" | "keyboard") {
    if (via !== "pointer") return
    const from = stepIndex
    if (from >= DONE_INDEX - 1) return
    if (advanceTimer.current) window.clearTimeout(advanceTimer.current)
    advanceTimer.current = window.setTimeout(() => {
      advanceTimer.current = null
      goTo(from + 1)
    }, 950)
  }

  function nextAck() {
    ackCount.current += 1
    return ACKS[ackCount.current % ACKS.length]
  }

  function goTo(index: number) {
    if (advanceTimer.current) {
      window.clearTimeout(advanceTimer.current)
      advanceTimer.current = null
    }
    {
      const from = stepIndex
      const target = Math.max(0, Math.min(DONE_INDEX, index))
      const fromStage = from < DONE_INDEX ? STEPS[from].stage : 4
      const toStage = target < DONE_INDEX ? STEPS[target].stage : 4

      setDir(target < from ? "back" : "forward")
      setStepState(target)
      saveStep(target)
      setHeightTried(false)

      if (target === DONE_INDEX) {
        setDogMood(signals, "listening")
      } else if (answers.isCompleted && target < DONE_INDEX) {
        // Reviewing answers keeps the journey open until they submit again.
        updateAnswers({ isCompleted: false })
      }

      // Moving forward into a new stage: a short chapter moment and a happy dog.
      if (toStage > fromStage && toStage <= 3) {
        setDogMood(signals, "happy")
        setInterlude(toStage)
        if (interludeTimer.current) window.clearTimeout(interludeTimer.current)
        interludeTimer.current = window.setTimeout(
          () => setInterlude(null),
          1350
        )
      } else {
        setInterlude(null)
      }

      scrollRef.current?.scrollTo({ top: 0 })
      if (window.innerWidth < 1024) window.scrollTo({ top: 0 })
      window.setTimeout(
        () => headingRef.current?.focus({ preventScroll: true }),
        60
      )
    }
  }

  function handleContinue() {
    if (!step) return
    if (isAnswered(step.id, answers)) {
      goTo(stepIndex + 1)
      return
    }
    if (step.id === "height") setHeightTried(true)
    setDogMood(signals, "listening")
    say(nudgeFor(step.id))
  }

  function handleSubmit(el: HTMLElement) {
    updateAnswers({ isCompleted: true })
    setDogMood(signals, "happy")
    triggerDogSniff(signals)
    puffScent(el)
    emitScent(signals, el)
    say(DONE_LINE)
  }

  const listen = React.useCallback(
    () => setDogMood(signals, "listening"),
    [signals]
  )

  /* ---------------------------------------------------------------- */

  const headingId = "experience-question"
  const hintId = "experience-hint"

  function renderQuestion(s: Step) {
    switch (s.id) {
      case "respondent":
        return (
          <RespondentChoice
            options={RESPONDENT_OPTIONS}
            value={answers.respondent}
            labelledBy={headingId}
            onHover={listen}
            onSubmit={() => goTo(stepIndex + 1)}
            onSelect={(v: RespondentOption, via, el) => {
              updateAnswers({ respondent: v })
              acknowledge(el, COPY.respondent[v])
              advanceSoon(via)
            }}
          />
        )
      case "height":
        return (
          <div
            onPointerEnter={listen}
            onKeyDown={(e) => {
              if (e.key === "Enter" && e.target instanceof HTMLInputElement) {
                e.preventDefault()
                handleContinue()
              }
            }}
          >
            <HeightField
              state={answers.height}
              labelledBy={headingId}
              forceGuidance={heightTried}
              onInteract={(el, text) => {
                acknowledge(el, text)
                advanceSoon(lastInput.current)
              }}
              onChange={(next) => {
                cancelAdvance()
                const was = isAnswered("height", answers)
                updateAnswers({ height: next })
                const now = isAnswered("height", { ...answers, height: next })
                if (now && !was) {
                  const el =
                    document.activeElement instanceof HTMLElement
                      ? document.activeElement
                      : null
                  if (el)
                    acknowledge(
                      el,
                      next.specialChoice
                        ? COPY.height.notSure
                        : COPY.height.noted
                    )
                } else if (now) {
                  triggerDogSniff(signals)
                }
              }}
            />
          </div>
        )
      case "lump":
      case "alcohol":
      case "family": {
        const key =
          s.id === "lump"
            ? "recentLump"
            : s.id === "alcohol"
              ? "alcohol"
              : "familyCancerHistory"
        return (
          <SingleChoice
            options={STANDARD_CHOICES}
            value={answers[key]}
            labelledBy={headingId}
            describedBy={s.hint ? hintId : undefined}
            onHover={listen}
            onSubmit={() => goTo(stepIndex + 1)}
            onSelect={(v: StandardChoice, via, el) => {
              updateAnswers({ [key]: v } as Partial<QuestionnaireAnswers>)
              acknowledge(el, nextAck())
              advanceSoon(via)
            }}
          />
        )
      }
      case "tobacco":
        return (
          <MultiChoice
            options={TOBACCO_SUBSTANCE_OPTIONS}
            exclusive={TOBACCO_EXCLUSIVE_OPTIONS}
            value={answers.tobacco}
            labelledBy={headingId}
            describedBy={hintId}
            onHover={listen}
            onChange={(next, el, added) => {
              cancelAdvance()
              const wasEmpty = answers.tobacco.length === 0
              updateAnswers({ tobacco: next })
              if (!added) return
              const isExclusive = next.some((o) =>
                (TOBACCO_EXCLUSIVE_OPTIONS as readonly string[]).includes(o)
              )
              if (isExclusive) {
                acknowledge(el, exclusiveAck(next[0]))
                advanceSoon(lastInput.current)
              } else if (wasEmpty) {
                acknowledge(el, nextAck())
              } else {
                acknowledge(el)
              }
            }}
          />
        )
      case "conditions":
        return (
          <MultiChoice
            options={MEDICAL_CONDITION_OPTIONS}
            exclusive={MEDICAL_EXCLUSIVE_OPTIONS}
            value={answers.medicalConditions}
            labelledBy={headingId}
            columns={2}
            onHover={listen}
            onChange={(next, el, added) => {
              cancelAdvance()
              const wasEmpty = answers.medicalConditions.length === 0
              updateAnswers({ medicalConditions: next })
              if (!added) return
              const isExclusive = next.some((o) =>
                (MEDICAL_EXCLUSIVE_OPTIONS as readonly string[]).includes(o)
              )
              if (isExclusive) {
                acknowledge(el, exclusiveAck(next[0]))
                advanceSoon(lastInput.current)
              } else if (wasEmpty) {
                acknowledge(el, nextAck())
              } else {
                acknowledge(el)
              }
            }}
          />
        )
    }
  }

  const isLast = stepIndex === DONE_INDEX - 1
  const canContinue = step ? isAnswered(step.id, answers) : false
  const multiCount =
    step?.id === "tobacco"
      ? answers.tobacco.length
      : step?.id === "conditions"
        ? answers.medicalConditions.length
        : 0

  // The walking dog follows the stage bars: one step forward for every answer.
  const journey = (() => {
    if (stepIndex >= DONE_INDEX) return 1
    const current = STEPS[stepIndex].stage
    const inStage = STEPS.filter((s) => s.stage === current)
    const done = inStage.filter((s) => isAnswered(s.id, answers)).length
    return (current - 1 + done / inStage.length) / STAGES.length
  })()

  // The big dog looks at whichever answer is being hovered or focused.
  function lookAtTarget(e: React.SyntheticEvent) {
    const el = (e.target as Element).closest?.(
      "button, input, [role=radio], [role=checkbox]"
    )
    if (el) lookAtElement(signals, el)
  }

  return (
    <DogSignalsContext.Provider value={signals}>
      <div className="relative min-h-svh bg-[#F8F2E7] text-shadow-ink [--dog-s:clamp(92px,15svh,128px)] [@media(orientation:landscape)_and_(max-height:520px)]:[--dog-s:72px]">
        <DogStage
          stage={stage}
          onPet={handleDogPet}
          onEyeSquint={handleDogEyeSquint}
          onNoseBoop={handleDogNoseBoop}
        />

        {/* Header */}
        <header className="relative z-20 flex items-center justify-between gap-3 px-4 pt-4 sm:px-8 sm:pt-5 lg:fixed lg:inset-x-0 lg:top-0 lg:px-10 lg:pt-7">
          <Image
            src="/brand/dognosis-logo.svg"
            alt="Dognosis"
            width={132}
            height={28}
            priority
            className="h-[22px] w-auto shrink-0 sm:h-7"
            style={{ width: "auto" }}
          />
          <span className="inline-flex items-center gap-2 rounded-full border border-[#093834]/12 bg-[#FBFDFC]/88 px-3 py-1.5 text-[13px] font-medium whitespace-nowrap text-deep-green shadow-[0_6px_18px_-10px_rgba(9,56,52,0.25)] backdrop-blur-sm sm:px-3.5">
            <span
              className="size-1.5 rounded-full bg-pawrange"
              aria-hidden="true"
            />
            <span className="max-[359px]:hidden">Annual membership</span>
            <span className="min-[360px]:hidden">Member</span>
          </span>
        </header>

        {/* Phones: the dog's head sits small on the left with its words beside it,
            so the question and answers fit on the first screen. Desktop: the
            bubble floats beside the dog's head. */}
        <div className="relative flex items-center gap-1 px-4 pt-3 pb-4 sm:px-8 lg:contents">
          <div
            id="dog-slot"
            aria-hidden="true"
            className="h-[var(--dog-s)] w-[calc(var(--dog-s)*1.27)] shrink-0 lg:hidden"
          />
          <figure
            className={cn(
              "relative z-20 min-w-0 flex-1 sm:max-w-[460px]",
              "lg:fixed lg:top-[104px] lg:right-[calc(min(44vw,600px)+60px)] lg:bottom-auto lg:left-[19vw] lg:w-auto lg:max-w-[470px] lg:translate-x-0 xl:right-[calc(min(44vw,600px)+80px)]"
            )}
          >
            <div className="relative rounded-[18px] border border-white/80 bg-[#FBFDFC]/96 px-4 py-3 shadow-[0_20px_50px_-24px_rgba(9,56,52,0.42)] ring-1 ring-[rgba(10,78,70,0.08)] backdrop-blur-md transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:px-5 sm:py-4 lg:rounded-[20px] lg:px-6 lg:py-5">
              <figcaption className="mb-1.5 flex items-center gap-2 text-[13px] font-medium tracking-[0.04em] text-sniff-green max-lg:sr-only">
                <span
                  className="relative flex size-2 items-center justify-center"
                  aria-hidden="true"
                >
                  <span
                    className={cn(
                      "absolute inset-0 rounded-full bg-[#4FA88A]/45",
                      styles.ringSoft
                    )}
                  />
                  <span className="size-2 rounded-full bg-[#4FA88A]" />
                </span>
                Your Dognosis companion
              </figcaption>
              <blockquote aria-live="polite" aria-atomic="true">
                {hydrated ? (
                  <DogLine key={currentLine.key} text={currentLine.text} />
                ) : (
                  <p className="h-[30px]" />
                )}
              </blockquote>
              {/* Tail: up towards the dog on phones, down towards its head on desktop */}
              <svg
                aria-hidden="true"
                viewBox="0 0 16 28"
                className="absolute top-1/2 -left-[13px] h-7 w-4 -translate-y-1/2 lg:hidden"
              >
                <path
                  d="M16 0 C15 8 9 12 0 14 C9 16 15 20 16 28 Z"
                  fill="#FBFDFC"
                />
              </svg>
              <svg
                aria-hidden="true"
                viewBox="0 0 30 26"
                className="absolute -bottom-[22px] left-12 hidden h-[26px] w-[30px] lg:block"
              >
                <path
                  d="M2 0 C6 10 4 18 0 26 C12 20 22 11 30 0 Z"
                  fill="#FBFDFC"
                />
              </svg>
            </div>
          </figure>
        </div>

        {/* Conversation */}
        <main
          className={cn(
            "relative z-10 flex min-h-[calc(100svh-var(--dog-s)-84px)] flex-col lg:min-h-0",
            "rounded-t-[22px] border-t border-white/80 bg-[#FAF8F2]/96 shadow-[0_-18px_50px_-28px_rgba(9,56,52,0.32)] ring-1 ring-[rgba(10,78,70,0.08)] backdrop-blur-xl",
            "lg:fixed lg:top-[88px] lg:right-6 lg:bottom-6 lg:w-[min(44vw,600px)] lg:rounded-[22px] lg:border lg:border-white/80 lg:bg-[#FAF8F2]/94 lg:shadow-[0_30px_80px_-36px_rgba(9,56,52,0.4)] xl:right-10"
          )}
        >
          <div className="px-5 pt-6 sm:px-8 lg:px-10 lg:pt-8">
            <WalkingDog progress={journey} complete={answers.isCompleted} />
            <div>
              <StageProgress stepIndex={stepIndex} />
            </div>
          </div>

          <div
            ref={scrollRef}
            onPointerOver={lookAtTarget}
            onFocus={lookAtTarget}
            className="relative flex-1 px-5 pt-6 pb-6 sm:px-8 lg:overflow-y-auto lg:px-10 lg:pt-8"
          >
            {interlude !== null ? (
              <div
                className={cn(
                  "flex min-h-[46svh] flex-col justify-center lg:min-h-full",
                  styles.interlude
                )}
              >
                <p className="text-[13px] font-medium tracking-[0.14em] text-[#093834]/65 uppercase">
                  Stage {STAGES[interlude - 1].n} of 03
                </p>
                <p className="mt-3 font-display text-[44px] leading-[1.02] tracking-[-0.03em] text-deep-green sm:text-[54px]">
                  {STAGES[interlude - 1].label}
                </p>
                <span
                  className={cn(
                    "mt-6 block h-[3px] w-24 rounded-full bg-pawrange",
                    styles.rule
                  )}
                />
              </div>
            ) : (
              <div key={lineKey} className="space-y-6">
                {step ? (
                  <section
                    className={cn(
                      "space-y-5",
                      dir === "back" ? styles.enterBack : styles.enterForward
                    )}
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-2.5">
                        <p className="text-[13px] font-medium tracking-[0.12em] text-[#093834]/60 uppercase">
                          Question {String(stepIndex + 1).padStart(2, "0")} /{" "}
                          {String(STEPS.length).padStart(2, "0")}
                        </p>
                      </div>
                      <h1
                        id={headingId}
                        ref={headingRef}
                        tabIndex={-1}
                        className="font-display text-[25px] leading-[1.15] font-normal tracking-[-0.025em] text-balance text-deep-green outline-none sm:text-[28px] xl:text-[30px]"
                      >
                        {step.question}
                      </h1>
                      {(step.id === "tobacco" || step.id === "conditions") && (
                        <p className="text-[14.5px] text-[#5b605a]">
                          Tick all that apply
                          {multiCount > 0 && (
                            <span className="font-medium text-sniff-green">
                              {" "}
                              · {multiCount} selected
                            </span>
                          )}
                        </p>
                      )}
                      {step.hint && (
                        <p
                          id={hintId}
                          className="flex items-start gap-2.5 rounded-[12px] border border-[rgba(10,78,70,0.09)] bg-[#EEF5EF] px-4 py-3 text-[14.5px] leading-relaxed text-[#2F4D46]"
                        >
                          <DognosisIcon
                            name={step.id === "tobacco" ? "lock" : "info"}
                            className="mt-0.5 size-4 shrink-0 text-sniff-green"
                          />
                          {step.hint}
                        </p>
                      )}
                    </div>

                    {renderQuestion(step)}
                  </section>
                ) : (
                  <section
                    className={cn(
                      "space-y-5 py-2",
                      dir === "back" ? styles.enterBack : styles.enterForward
                    )}
                  >
                    {answers.isCompleted ? (
                      <>
                        <div className="inline-grid size-13 place-items-center rounded-full bg-[#E3F4EA] text-sniff-green">
                          <svg
                            viewBox="0 0 24 24"
                            aria-hidden="true"
                            className={cn("size-6", styles.successCheck)}
                          >
                            <path
                              d="M4.5 12.5l5 5L19.5 7.5"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.4"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </div>
                        <div className="space-y-2.5">
                          <p className="text-[13px] font-medium tracking-[0.12em] text-sniff-green/80 uppercase">
                            {COPY.screens.doneLabel}
                          </p>
                          <h1
                            ref={headingRef}
                            tabIndex={-1}
                            className="font-display text-[34px] leading-[1.06] tracking-[-0.025em] text-deep-green outline-none sm:text-[42px]"
                          >
                            You’re all set.
                          </h1>
                          <p className="max-w-[46ch] text-[16px] leading-relaxed text-[#4f5751]">
                            {COPY.screens.doneBody}
                          </p>
                        </div>
                      </>
                    ) : (
                      <div className="space-y-2.5">
                        <p className="text-[13px] font-medium tracking-[0.12em] text-[#093834]/60 uppercase">
                          Review &amp; submit
                        </p>
                        <h1
                          ref={headingRef}
                          tabIndex={-1}
                          className="font-display text-[32px] leading-[1.08] tracking-[-0.025em] text-deep-green outline-none sm:text-[38px]"
                        >
                          Ready to submit.
                        </h1>
                        <p className="max-w-[46ch] text-[15.5px] leading-relaxed text-[#4f5751]">
                          {COPY.screens.reviewBody}
                        </p>
                      </div>
                    )}

                    <dl className="divide-y divide-[rgba(20,23,22,0.08)] rounded-[12px] border border-[rgba(20,23,22,0.1)] bg-white">
                      {[
                        {
                          label: "Filling in for",
                          value: answers.respondent ?? COPY.screens.notAnswered,
                        },
                        {
                          label: "Height",
                          value: formatHeightSummary(answers.height),
                        },
                        {
                          label: "Recent lump",
                          value: answers.recentLump ?? COPY.screens.notAnswered,
                        },
                        {
                          label: "Tobacco history",
                          value: answers.tobacco.length
                            ? answers.tobacco.join(", ")
                            : COPY.screens.notAnswered,
                        },
                        {
                          label: "Alcohol history",
                          value: answers.alcohol ?? COPY.screens.notAnswered,
                        },
                        {
                          label: "Medical conditions",
                          value: answers.medicalConditions.length
                            ? answers.medicalConditions.join(", ")
                            : COPY.screens.notAnswered,
                        },
                        {
                          label: "Family history",
                          value:
                            answers.familyCancerHistory ??
                            COPY.screens.notAnswered,
                        },
                      ].map((item, idx) => (
                        <div
                          key={item.label}
                          className="flex items-start justify-between gap-4 px-4 py-3 text-[14.5px]"
                        >
                          <div className="min-w-0 space-y-0.5">
                            <dt className="text-[13px] font-medium text-[#5b605a]">
                              {item.label}
                            </dt>
                            <dd className="leading-snug font-medium text-deep-green">
                              {item.value}
                            </dd>
                          </div>
                          <button
                            type="button"
                            onClick={() => goTo(idx)}
                            className="-my-2 inline-flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center rounded-full px-3 text-[14px] font-semibold text-sniff-green transition-colors hover:bg-[#F1F8F5] focus-visible:ring-4 focus-visible:ring-[rgba(185,228,207,0.8)] focus-visible:outline-none"
                          >
                            Edit
                          </button>
                        </div>
                      ))}
                    </dl>
                  </section>
                )}
              </div>
            )}
          </div>

          {/* Journey path and navigation */}
          {interlude === null && (
            <div className="sticky bottom-0 z-10 border-t border-[rgba(20,23,22,0.08)] bg-[#FAF8F2]/95 px-5 py-4 backdrop-blur-md sm:px-8 lg:static lg:rounded-b-[22px] lg:px-10 lg:py-5">
              {step ? (
                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => goTo(stepIndex - 1)}
                    disabled={stepIndex === 0}
                    className="group inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-[10px] rounded-full border border-[rgba(10,78,70,0.35)] bg-transparent px-6 py-[13px] text-[15px] leading-none font-semibold text-sniff-green transition-[transform,border-color,background-color,color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-sniff-green hover:bg-[#F1F8F5]/60 focus-visible:ring-4 focus-visible:ring-[rgba(185,228,207,0.8)] focus-visible:outline-none active:scale-[0.97] disabled:invisible motion-reduce:active:scale-100"
                  >
                    <DognosisArrow
                      direction="left"
                      className="transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-x-[3px] motion-reduce:group-hover:translate-x-0"
                    />
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={handleContinue}
                    onPointerEnter={listen}
                    className={cn(
                      "group inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-[10px] rounded-full px-6 py-[13px] text-[15px] leading-none font-semibold text-white transition-[transform,background-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:ring-4 focus-visible:ring-[rgba(185,228,207,0.85)] focus-visible:outline-none active:scale-[0.97] motion-reduce:active:scale-100",
                      canContinue
                        ? cn(
                            "bg-pawrange hover:bg-[#e86f00]",
                            styles.readyPulse
                          )
                        : "bg-pawrange/50 hover:bg-pawrange/70"
                    )}
                  >
                    {isLast ? "Review & submit" : "Continue"}
                    <DognosisArrow className="transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-[3px] motion-reduce:group-hover:translate-x-0" />
                  </button>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  {!answers.isCompleted && (
                    <button
                      type="button"
                      onClick={() => goTo(DONE_INDEX - 1)}
                      className="group inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-[10px] rounded-full border border-[rgba(10,78,70,0.35)] bg-transparent px-6 py-[13px] text-[15px] leading-none font-semibold text-sniff-green transition-[transform,border-color,background-color,color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-sniff-green hover:bg-[#F1F8F5]/60 focus-visible:ring-4 focus-visible:ring-[rgba(185,228,207,0.8)] focus-visible:outline-none active:scale-[0.97] motion-reduce:active:scale-100"
                    >
                      <DognosisArrow
                        direction="left"
                        className="transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-x-[3px] motion-reduce:group-hover:translate-x-0"
                      />
                      Back
                    </button>
                  )}
                  {answers.isCompleted ? (
                    <span className="ml-auto inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-sniff-green px-6 py-[13px] text-[15px] leading-none font-semibold text-white">
                      <DognosisCheck className="size-3.5" />
                      Submitted
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={(e) => handleSubmit(e.currentTarget)}
                      onPointerEnter={listen}
                      className="group inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-[10px] rounded-full bg-pawrange px-6 py-[13px] text-[15px] leading-none font-semibold text-white transition-[transform,background-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#e86f00] focus-visible:ring-4 focus-visible:ring-[rgba(185,228,207,0.85)] focus-visible:outline-none active:scale-[0.97] motion-reduce:active:scale-100"
                    >
                      Submit
                      <DognosisArrow className="transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-[3px] motion-reduce:group-hover:translate-x-0" />
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </DogSignalsContext.Provider>
  )
}
