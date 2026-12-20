"use client"

import * as React from "react"

import type { HeightAnswerState } from "@/components/questionnaire/height-question"
import {
  cmToFeetInches,
  feetInchesToCm,
  formatCm,
  formatFeetInches,
  HEIGHT_REFERENCES,
  isHeightInRange,
  isImperialInchesOutOfRange,
  MAX_HEIGHT_CM,
  MIN_HEIGHT_CM,
  sanitizeNumericInput,
  type HeightSpecialChoice,
  type HeightUnit,
} from "@/lib/height"
import { cn } from "@/lib/utils"

import { DognosisCheck, DognosisIcon } from "./dognosis-icons"
import { COPY } from "./copy"
import styles from "./experience.module.css"

const SPECIAL_CHOICES: Array<{ value: HeightSpecialChoice; label: string }> = [
  { value: "dont-know", label: "Don't know" },
  { value: "prefer-not-to-say", label: "Prefer not to say" },
]

const UNITS: Array<{ value: HeightUnit; label: string }> = [
  { value: "cm", label: "cm" },
  { value: "ft-in", label: "ft / in" },
]

interface HeightFieldProps {
  state: HeightAnswerState
  onChange: (next: HeightAnswerState) => void
  onInteract?: (el: HTMLElement, text?: string) => void
  /** id of the visible question heading ("Your height (cm)"). */
  labelledBy: string
  /** Shows the range guidance even before the field is blurred (after Continue). */
  forceGuidance?: boolean
}

const inputBase =
  "h-[58px] w-full rounded-[12px] border bg-white font-sans text-[28px] leading-none font-medium tracking-[-0.02em] text-deep-green tabular-nums outline-none transition-[border-color,box-shadow,background-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] placeholder:text-[#a7aca8] hover:border-[rgba(20,23,22,0.22)] focus:border-sniff-green focus:bg-white focus:ring-4 focus:ring-[rgba(185,228,207,0.65)] sm:h-[64px] sm:text-[32px]"

export function HeightField({
  state,
  onChange,
  onInteract,
  labelledBy,
  forceGuidance = false,
}: HeightFieldProps) {
  const [touched, setTouched] = React.useState(false)
  const cmId = React.useId()
  const feetId = React.useId()
  const inchesId = React.useId()
  const helperId = React.useId()

  const isSpecial = state.specialChoice !== null
  const inchesOutOfRange = isImperialInchesOutOfRange(
    state.unit,
    state.inchesInput
  )
  const activeCm = isSpecial ? null : state.canonicalCm
  const isValid =
    activeCm !== null && !inchesOutOfRange && isHeightInRange(activeCm)

  const showGuidance =
    !isSpecial &&
    (inchesOutOfRange ||
      (activeCm !== null &&
        !isHeightInRange(activeCm) &&
        (activeCm > MAX_HEIGHT_CM || touched || forceGuidance)))

  /* ---------------------------------------------------------------- */

  function switchUnit(next: HeightUnit) {
    if (next === state.unit) return
    if (next === "ft-in" && state.canonicalCm !== null) {
      const { feet, inches } = cmToFeetInches(state.canonicalCm)
      onChange({
        ...state,
        unit: "ft-in",
        feetInput: String(feet),
        inchesInput: String(inches),
      })
    } else if (next === "cm" && state.canonicalCm !== null) {
      onChange({ ...state, unit: "cm", cmInput: formatCm(state.canonicalCm) })
    } else {
      onChange({ ...state, unit: next })
    }
    setTouched(false)
  }

  function handleCm(raw: string) {
    const clean = sanitizeNumericInput(raw, true)
    if (clean.length > 5) return
    const num = clean === "" || clean === "0." ? null : Number(clean)
    const valid = num !== null && Number.isFinite(num) ? num : null
    const imperial = valid !== null && valid > 0 ? cmToFeetInches(valid) : null
    onChange({
      unit: "cm",
      cmInput: clean,
      feetInput: imperial ? String(imperial.feet) : "",
      inchesInput: imperial ? String(imperial.inches) : "",
      canonicalCm: valid,
      specialChoice: null,
    })
  }

  function handleImperial(field: "feet" | "inches", raw: string) {
    const clean = sanitizeNumericInput(raw, false)
    if (field === "feet" && clean.length > 1) return
    if (field === "inches" && clean.length > 2) return
    const feetStr = field === "feet" ? clean : state.feetInput
    const inchesStr = field === "inches" ? clean : state.inchesInput
    const feet = feetStr === "" ? null : Number(feetStr)
    const inches = inchesStr === "" ? 0 : Number(inchesStr)
    const cm = feet === null ? null : feetInchesToCm(feet, inches)
    onChange({
      unit: "ft-in",
      cmInput: cm === null ? "" : String(cm),
      feetInput: feetStr,
      inchesInput: inchesStr,
      canonicalCm: cm,
      specialChoice: null,
    })
  }

  function pickReference(
    ref: (typeof HEIGHT_REFERENCES)[number],
    el: HTMLElement
  ) {
    setTouched(false)
    onChange({
      unit: state.unit,
      cmInput: String(ref.cm),
      feetInput: String(ref.feet),
      inchesInput: String(ref.inches),
      canonicalCm: ref.cm,
      specialChoice: null,
    })
    onInteract?.(el, COPY.height.reference(ref.imperialLabel))
  }

  function toggleSpecial(choice: HeightSpecialChoice, el: HTMLElement) {
    const next = state.specialChoice === choice ? null : choice
    onChange({
      ...state,
      specialChoice: next,
    })
    if (next) {
      onInteract?.(el, COPY.height.notSure)
    }
  }

  const conversion =
    isValid && activeCm !== null
      ? state.unit === "cm"
        ? (() => {
            const { feet, inches } = cmToFeetInches(activeCm)
            return `≈ ${formatFeetInches(feet, inches)}`
          })()
        : `≈ ${formatCm(activeCm)} cm`
      : null

  /* ---------------------------------------------------------------- */

  return (
    <section aria-labelledby={labelledBy} className="space-y-4">
      <div className="flex items-center gap-4">
        <div
          role="radiogroup"
          aria-label="Height unit"
          className="relative inline-grid shrink-0 grid-cols-2 rounded-full border border-[rgba(20,23,22,0.08)] bg-[#F1ECE2] p-1"
        >
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-full bg-deep-green shadow-[0_2px_8px_-2px_rgba(9,56,52,0.35)] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
              state.unit === "ft-in" && "translate-x-full"
            )}
          />
          {UNITS.map((unit) => {
            const active = state.unit === unit.value
            return (
              <button
                key={unit.value}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => switchUnit(unit.value)}
                className={cn(
                  "relative z-10 h-11 min-w-[76px] cursor-pointer rounded-full px-4 text-[15px] font-medium transition-colors duration-200 outline-none focus-visible:ring-4 focus-visible:ring-[rgba(185,228,207,0.75)]",
                  active ? "text-white" : "text-[#3f4640] hover:text-deep-green"
                )}
              >
                {unit.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Entry */}
      {state.unit === "cm" ? (
        <div key="cm" className={cn("group relative", styles.unitEnter)}>
          <label htmlFor={cmId} className="sr-only">
            Height in centimetres, {MIN_HEIGHT_CM} to {MAX_HEIGHT_CM}
          </label>
          <input
            id={cmId}
            type="text"
            inputMode="decimal"
            autoComplete="off"
            placeholder="168"
            aria-describedby={helperId}
            aria-invalid={showGuidance || undefined}
            value={isSpecial ? "" : state.cmInput}
            onBlur={() => setTouched(true)}
            onChange={(e) => handleCm(e.target.value)}
            className={cn(
              inputBase,
              "pr-36 pl-5",
              showGuidance ? "border-[#c78529]" : "border-[rgba(20,23,22,0.12)]"
            )}
          />
          <span className="pointer-events-none absolute inset-y-0 right-5 flex items-center gap-3 text-[15.5px] text-[#646c68]">
            {conversion && (
              <span
                aria-live="polite"
                className={cn(
                  "text-[14px] font-medium text-sniff-green/85",
                  styles.unitEnter
                )}
              >
                {conversion}
              </span>
            )}
            <span aria-hidden="true">cm</span>
          </span>
        </div>
      ) : (
        <div
          key="ft-in"
          className={cn("grid grid-cols-2 gap-3", styles.unitEnter)}
        >
          {(
            [
              {
                id: feetId,
                field: "feet",
                label: "Feet",
                suffix: "ft",
                placeholder: "5",
                mode: "numeric",
              },
              {
                id: inchesId,
                field: "inches",
                label: "Inches (0–11)",
                suffix: "in",
                placeholder: "6",
                mode: "numeric",
              },
            ] as const
          ).map((f) => (
            <div key={f.field} className="group relative">
              <label htmlFor={f.id} className="sr-only">
                {f.label}
              </label>
              <input
                id={f.id}
                type="text"
                inputMode={f.mode}
                autoComplete="off"
                placeholder={f.placeholder}
                aria-describedby={helperId}
                value={
                  isSpecial
                    ? ""
                    : f.field === "feet"
                      ? state.feetInput
                      : state.inchesInput
                }
                onBlur={() => setTouched(true)}
                onChange={(e) => handleImperial(f.field, e.target.value)}
                className={cn(
                  inputBase,
                  "pr-14 pl-5",
                  (f.field === "inches" && inchesOutOfRange) ||
                    (f.field === "feet" && showGuidance && !inchesOutOfRange)
                    ? "border-[#c78529]"
                    : "border-[rgba(20,23,22,0.12)]"
                )}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-5 flex items-center text-[15.5px] text-[#646c68]"
              >
                {f.suffix}
              </span>
            </div>
          ))}
        </div>
      )}

      <p
        id={helperId}
        className="px-0.5 text-[14.5px] leading-relaxed text-[#5b605a]"
      >
        {state.unit === "cm"
          ? `Accepted range: ${MIN_HEIGHT_CM} to ${MAX_HEIGHT_CM} cm. Switching to feet & inches converts automatically.`
          : `Enter feet and inches (0–11).${conversion ? ` That's ${conversion.replace("≈ ", "about ")}.` : ""}`}
      </p>

      {showGuidance && (
        <p
          role="status"
          className={cn(
            "flex items-start gap-2.5 rounded-[12px] border border-[#E8CFA1]/80 bg-[#FBF3E3] px-4 py-3 text-[14.5px] leading-snug text-[#6e4a16]",
            styles.unitEnter
          )}
        >
          <DognosisIcon
            name="info"
            className="mt-0.5 size-4 shrink-0 text-[#b4741d]"
          />
          {inchesOutOfRange
            ? "Inches should be between 0 and 11 (for example, 5 ft 6 in)."
            : `Please enter a height between ${MIN_HEIGHT_CM} and ${MAX_HEIGHT_CM} cm, or choose one of the options below.`}
        </p>
      )}

      {/* Quick reference */}
      <div className="flex flex-wrap items-center gap-2 pt-1">
        <span className="mr-1 text-[14.5px] text-[#5b605a]">
          Quick reference:
        </span>
        {HEIGHT_REFERENCES.map((ref) => {
          const match =
            !isSpecial &&
            state.canonicalCm !== null &&
            Math.round(state.canonicalCm) === ref.cm
          return (
            <button
              key={ref.cm}
              type="button"
              aria-pressed={match}
              onClick={(e) => pickReference(ref, e.currentTarget)}
              className={cn(
                "h-11 cursor-pointer rounded-full border px-4 text-[14.5px] font-medium transition-[background-color,border-color,color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] outline-none focus-visible:ring-4 focus-visible:ring-[rgba(185,228,207,0.75)] active:scale-[0.97] motion-reduce:active:scale-100 sm:px-4.5 sm:text-[14.5px]",
                match
                  ? "border-sniff-green bg-sniff-green text-white"
                  : "border-[rgba(20,23,22,0.1)] bg-white text-shadow-ink hover:border-[rgba(10,78,70,0.3)] hover:bg-[#F1F8F5]"
              )}
            >
              {ref.imperialLabel} = {ref.metricLabel}
            </button>
          )
        })}
      </div>

      {/* Not sure */}
      <div className="space-y-3 pt-2">
        <p className="text-[15.5px] font-medium text-deep-green/85">
          Or, if you aren&apos;t sure right now:
        </p>
        <div
          role="group"
          aria-label="Other height answers"
          className="grid grid-cols-1 gap-2.5 sm:grid-cols-2"
        >
          {SPECIAL_CHOICES.map((choice) => {
            const selected = state.specialChoice === choice.value
            return (
              <button
                key={choice.value}
                type="button"
                aria-pressed={selected}
                onClick={(e) => toggleSpecial(choice.value, e.currentTarget)}
                className={cn(
                  "group flex h-[54px] w-full cursor-pointer items-center gap-3 rounded-[12px] border px-3.5 text-left text-[15.5px] font-medium transition-[background-color,border-color,box-shadow,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] outline-none focus-visible:ring-4 focus-visible:ring-[rgba(185,228,207,0.75)] active:scale-[0.985] motion-reduce:active:scale-100",
                  selected
                    ? cn(
                        "border-sniff-green bg-[#F1F8F5] text-deep-green shadow-[0_0_0_3px_rgba(185,228,207,0.55)]",
                        styles.picked
                      )
                    : "border-[rgba(20,23,22,0.12)] bg-white text-shadow-ink hover:border-[rgba(10,78,70,0.32)] hover:bg-[#FAFDFB]"
                )}
              >
                <span className="flex-1">{choice.label}</span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex size-6 shrink-0 items-center justify-center rounded-full border transition-colors duration-200",
                    selected
                      ? "border-sniff-green bg-sniff-green text-white"
                      : "border-[rgba(20,23,22,0.2)] bg-white group-hover:border-[rgba(10,78,70,0.4)]"
                  )}
                >
                  {selected && (
                    <DognosisCheck className={cn("size-3", styles.tick)} />
                  )}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
