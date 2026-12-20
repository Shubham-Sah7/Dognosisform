"use client"

import * as React from "react"

import type { HeightAnswerState } from "@/components/questionnaire/height-question"
import type { RespondentOption } from "@/components/questionnaire/respondent-question"
import {
  KEEP_AFTER_SUBMIT,
  KEEP_IN_PROGRESS,
  readKept,
  writeKept,
} from "@/lib/device-store"

/* -------------------------------------------------------------------------- */
/* Answer options (copy is fixed by the questionnaire spec: do not edit)      */
/* -------------------------------------------------------------------------- */

export const STANDARD_CHOICES = [
  "Yes",
  "No",
  "Don't know",
  "Prefer not to say",
] as const

export type StandardChoice = (typeof STANDARD_CHOICES)[number]

export const TOBACCO_SUBSTANCE_OPTIONS = [
  "Cigarettes",
  "Beedi",
  "Other smoking: cigar, chutta, hookah",
  "Gutka or pan masala with tobacco",
  "Chewing tobacco: khaini, zarda, mawa, kharra, or mishri / gul on teeth",
  "Paan or supari (betel nut), with or without tobacco",
] as const

/** Answers that stand on their own and cannot be combined with any other. */
export const TOBACCO_EXCLUSIVE_OPTIONS = [
  "None of these, ever",
  "Don't know",
  "Prefer not to say",
] as const

export type TobaccoSubstance = (typeof TOBACCO_SUBSTANCE_OPTIONS)[number]
export type TobaccoExclusive = (typeof TOBACCO_EXCLUSIVE_OPTIONS)[number]
export type TobaccoOption = TobaccoSubstance | TobaccoExclusive

export const MEDICAL_CONDITION_GROUPS = [
  {
    label: "Metabolic, blood pressure & thyroid",
    options: [
      "High blood pressure",
      "Diabetes (high sugar)",
      "Thyroid problem",
    ],
  },
  {
    label: "Stomach & digestion",
    options: [
      "Acid reflux (GERD)",
      "Stomach ulcer",
      "Ulcerative colitis or Crohn's disease",
    ],
  },
  {
    label: "Liver, gallbladder & pancreas",
    options: [
      "Gallstones",
      "Cirrhosis of the liver",
      "Pancreatitis that keeps coming back",
    ],
  },
  {
    label: "Breathing, mouth & other",
    options: [
      "COPD or chronic bronchitis",
      "Mouth patches (leukoplakia) or stiff mouth (oral submucous fibrosis)",
      "A breast lump that was not cancer (women)",
      "Another long-term illness",
    ],
  },
] as const

export const MEDICAL_CONDITION_OPTIONS = [
  "Diabetes (high sugar)",
  "Cirrhosis of the liver",
  "Gallstones",
  "Pancreatitis that keeps coming back",
  "COPD or chronic bronchitis",
  "Acid reflux (GERD)",
  "Stomach ulcer",
  "Ulcerative colitis or Crohn's disease",
  "Mouth patches (leukoplakia) or stiff mouth (oral submucous fibrosis)",
  "A breast lump that was not cancer (women)",
  "High blood pressure",
  "Thyroid problem",
  "Another long-term illness",
] as const

/** Answers that stand on their own and cannot be combined with medical conditions. */
export const MEDICAL_EXCLUSIVE_OPTIONS = [
  "None of these",
  "Don't know",
  "Prefer not to say",
] as const

export type MedicalCondition = (typeof MEDICAL_CONDITION_OPTIONS)[number]
export type MedicalExclusive = (typeof MEDICAL_EXCLUSIVE_OPTIONS)[number]
export type MedicalConditionOption = MedicalCondition | MedicalExclusive

/* -------------------------------------------------------------------------- */
/* State shape                                                                */
/* -------------------------------------------------------------------------- */

export interface QuestionnaireAnswers {
  respondent: RespondentOption | null
  height: HeightAnswerState
  recentLump: StandardChoice | null
  tobacco: TobaccoOption[]
  alcohol: StandardChoice | null
  medicalConditions: MedicalConditionOption[]
  familyCancerHistory: StandardChoice | null
  isCompleted: boolean
}

export const INITIAL_HEIGHT_STATE: HeightAnswerState = {
  unit: "cm",
  cmInput: "",
  feetInput: "",
  inchesInput: "",
  canonicalCm: null,
  specialChoice: null,
}

const INITIAL_ANSWERS: QuestionnaireAnswers = {
  respondent: null,
  height: INITIAL_HEIGHT_STATE,
  recentLump: null,
  tobacco: [],
  alcohol: null,
  medicalConditions: [],
  familyCancerHistory: null,
  isCompleted: false,
}

/*
 * Answers are kept on this device for 7 days while in progress, so closing the
 * tab and coming back later does not lose them; 1 day once submitted. Short
 * enough not to linger on shared family devices (see lib/device-store.ts).
 */
const STORAGE_KEY = "dognosis.questionnaire.v1"

/* -------------------------------------------------------------------------- */
/* Defensive parsing of persisted data                                        */
/* -------------------------------------------------------------------------- */

const RESPONDENT_VALUES: readonly string[] = [
  "Myself",
  "Myself, with help from family",
  "A family member or friend, on my behalf",
]

const TOBACCO_VALUES: readonly string[] = [
  ...TOBACCO_SUBSTANCE_OPTIONS,
  ...TOBACCO_EXCLUSIVE_OPTIONS,
]

const MEDICAL_VALUES: readonly string[] = [
  ...MEDICAL_CONDITION_OPTIONS,
  ...MEDICAL_EXCLUSIVE_OPTIONS,
]

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function pickChoice(value: unknown): StandardChoice | null {
  return typeof value === "string" &&
    (STANDARD_CHOICES as readonly string[]).includes(value)
    ? (value as StandardChoice)
    : null
}

function pickHeight(value: unknown): HeightAnswerState {
  if (!isRecord(value)) return INITIAL_HEIGHT_STATE
  const str = (v: unknown) => (typeof v === "string" ? v : "")
  const unit = value.unit === "ft-in" ? "ft-in" : "cm"
  const canonicalCm =
    typeof value.canonicalCm === "number" && Number.isFinite(value.canonicalCm)
      ? value.canonicalCm
      : null
  const specialChoice =
    value.specialChoice === "dont-know" ||
    value.specialChoice === "prefer-not-to-say"
      ? value.specialChoice
      : null
  return {
    unit,
    cmInput: str(value.cmInput),
    feetInput: str(value.feetInput),
    inchesInput: str(value.inchesInput),
    canonicalCm,
    specialChoice,
  }
}

function pickExclusiveMulti<T extends string>(
  value: unknown,
  allowed: readonly string[],
  exclusiveOptions: readonly string[]
): T[] {
  if (!Array.isArray(value)) return []
  const valid = value.filter(
    (v): v is T => typeof v === "string" && allowed.includes(v)
  )
  const unique = Array.from(new Set(valid))
  const exclusive = unique.find((v) => exclusiveOptions.includes(v))
  return exclusive ? [exclusive] : unique
}

function parseAnswers(raw: string | null): QuestionnaireAnswers {
  if (!raw) return INITIAL_ANSWERS
  try {
    const data: unknown = JSON.parse(raw)
    if (!isRecord(data)) return INITIAL_ANSWERS
    return {
      respondent:
        typeof data.respondent === "string" &&
        RESPONDENT_VALUES.includes(data.respondent)
          ? (data.respondent as RespondentOption)
          : null,
      height: pickHeight(data.height),
      recentLump: pickChoice(data.recentLump),
      tobacco: pickExclusiveMulti<TobaccoOption>(
        data.tobacco,
        TOBACCO_VALUES,
        TOBACCO_EXCLUSIVE_OPTIONS
      ),
      alcohol: pickChoice(data.alcohol),
      medicalConditions: pickExclusiveMulti<MedicalConditionOption>(
        data.medicalConditions,
        MEDICAL_VALUES,
        MEDICAL_EXCLUSIVE_OPTIONS
      ),
      familyCancerHistory: pickChoice(data.familyCancerHistory),
      isCompleted: data.isCompleted === true,
    }
  } catch {
    return INITIAL_ANSWERS
  }
}

/* -------------------------------------------------------------------------- */
/* External store                                                             */
/* -------------------------------------------------------------------------- */

let answers: QuestionnaireAnswers = INITIAL_ANSWERS
let hasLoaded = false
const listeners = new Set<() => void>()

function ensureLoaded() {
  if (hasLoaded || typeof window === "undefined") return
  hasLoaded = true
  try {
    answers = parseAnswers(readKept(STORAGE_KEY))
  } catch {
    // Storage can be unavailable (privacy modes); fall back to in-memory only.
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function getSnapshot(): QuestionnaireAnswers {
  ensureLoaded()
  return answers
}

function getServerSnapshot(): QuestionnaireAnswers {
  return INITIAL_ANSWERS
}

export function updateAnswers(patch: Partial<QuestionnaireAnswers>) {
  ensureLoaded()
  answers = { ...answers, ...patch }
  writeKept(
    STORAGE_KEY,
    JSON.stringify(answers),
    answers.isCompleted ? KEEP_AFTER_SUBMIT : KEEP_IN_PROGRESS
  )
  listeners.forEach((listener) => listener())
}

export function useQuestionnaireAnswers(): QuestionnaireAnswers {
  return React.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}
