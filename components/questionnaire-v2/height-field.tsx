"use client"

import * as React from "react"
import { Check, Info } from "lucide-react"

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
}

const inputBase =
  "h-[68px] w-full rounded-[18px] border bg-[#FDFAF4] font-display text-[32px] leading-none tracking-[-0.01em] text-deep-green tabular-nums outline-none transition-[border-color,box-shadow,background-color] duration-200 placeholder:text-[#b9b2a3] focus:border-sniff-green focus:bg-white focus:ring-4 focus:ring-[rgba(185,228,207,0.65)] sm:h-[74px] sm:text-[36px]"

export function HeightField({ state, onChange }: HeightFieldProps) {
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
        (activeCm > MAX_HEIGHT_CM || touched)))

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

  function pickReference(ref: (typeof HEIGHT_REFERENCES)[number]) {
    setTouched(false)
    onChange({
      unit: state.unit,
      cmInput: String(ref.cm),
      feetInput: String(ref.feet),
      inchesInput: String(ref.inches),
      canonicalCm: ref.cm,
      specialChoice: null,
    })
  }

  function toggleSpecial(choice: HeightSpecialChoice) {
    onChange({
      ...state,
      specialChoice: state.specialChoice === choice ? null : choice,
    })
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
    <section aria-labelledby="v2-height-heading" className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <h2
          id="v2-height-heading"
          className="font-display text-[26px] leading-[1.15] font-normal tracking-[-0.02em] text-deep-green sm:text-[30px]"
        >
          Your height
        </h2>

        <div
          role="radiogroup"
          aria-label="Height unit"
          className="inline-flex shrink-0 rounded-full bg-[#F1E8D6] p-1"
        >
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
                  "h-9 min-w-[64px] cursor-pointer rounded-full px-4 text-[15px] font-medium transition-colors duration-200 outline-none focus-visible:ring-4 focus-visible:ring-[rgba(185,228,207,0.75)]",
                  active
                    ? "bg-deep-green text-white"
                    : "text-[#3f4640] hover:text-deep-green"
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
        <div className="relative">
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
              "pr-36 pl-6 sm:pl-7",
              showGuidance ? "border-[#d8a14c]" : "border-[#E2D8C6]"
            )}
          />
          <span className="pointer-events-none absolute inset-y-0 right-6 flex items-center gap-3 text-[16px] text-[#6c6f68]">
            {conversion && (
              <span
                aria-live="polite"
                className="text-[14px] text-sniff-green/80"
              >
                {conversion}
              </span>
            )}
            <span aria-hidden="true">cm</span>
          </span>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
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
            <div key={f.field} className="relative">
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
                  "pr-14 pl-6",
                  (f.field === "inches" && inchesOutOfRange) ||
                    (f.field === "feet" && showGuidance && !inchesOutOfRange)
                    ? "border-[#d8a14c]"
                    : "border-[#E2D8C6]"
                )}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-5 flex items-center text-[16px] text-[#6c6f68]"
              >
                {f.suffix}
              </span>
            </div>
          ))}
        </div>
      )}

      <p
        id={helperId}
        className="px-1 text-[14.5px] leading-relaxed text-[#5b605a]"
      >
        {state.unit === "cm"
          ? `Accepted range: ${MIN_HEIGHT_CM} to ${MAX_HEIGHT_CM} cm. Switching to feet & inches converts automatically.`
          : `Enter feet and inches (0–11).${conversion ? ` That's ${conversion.replace("≈ ", "about ")}.` : ""}`}
      </p>

      {showGuidance && (
        <p
          role="status"
          className="flex items-start gap-2.5 rounded-2xl bg-[#FBF3E3] px-4 py-3 text-[14.5px] leading-snug text-[#6e4a16]"
        >
          <Info
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-[#b4741d]"
          />
          {inchesOutOfRange
            ? "Inches should be between 0 and 11 (for example, 5 ft 6 in)."
            : `Please enter a height between ${MIN_HEIGHT_CM} and ${MAX_HEIGHT_CM} cm, or choose one of the options below.`}
        </p>
      )}

      {/* Quick reference */}
      <div className="flex flex-wrap items-center gap-2.5 px-1 pt-1">
        <span className="mr-1 text-[15px] text-[#5b605a]">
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
              onClick={() => pickReference(ref)}
              className={cn(
                "h-10 cursor-pointer rounded-full px-4 text-[14.5px] font-medium transition-colors duration-200 outline-none focus-visible:ring-4 focus-visible:ring-[rgba(185,228,207,0.75)] sm:px-5 sm:text-[15px]",
                match
                  ? "bg-deep-green text-white"
                  : "bg-[#F3E9D7] text-shadow-ink hover:bg-[#ecdfc8]"
              )}
            >
              {ref.imperialLabel} = {ref.metricLabel}
            </button>
          )
        })}
      </div>

      {/* Not sure */}
      <div className="space-y-3 pt-3">
        <p className="text-[16px] text-shadow-ink">
          Or, if you aren&apos;t sure right now:
        </p>
        <div
          role="group"
          aria-label="Other height answers"
          className="grid grid-cols-1 gap-3 sm:grid-cols-2"
        >
          {SPECIAL_CHOICES.map((choice) => {
            const selected = state.specialChoice === choice.value
            return (
              <button
                key={choice.value}
                type="button"
                aria-pressed={selected}
                onClick={() => toggleSpecial(choice.value)}
                className={cn(
                  "flex h-14 w-full cursor-pointer items-center justify-between gap-3 rounded-full border px-6 text-left text-[17px] font-medium transition-all duration-200 outline-none focus-visible:ring-4 focus-visible:ring-[rgba(185,228,207,0.75)]",
                  selected
                    ? "border-sniff-green bg-[#EEF2E5] text-sniff-green ring-1 ring-sniff-green"
                    : "border-[#E2D8C6] bg-[#FDFAF4] text-shadow-ink hover:border-[#cfc2aa]"
                )}
              >
                {choice.label}
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex size-6 shrink-0 items-center justify-center rounded-full border transition-colors duration-200",
                    selected
                      ? "border-sniff-green bg-sniff-green text-white"
                      : "border-[#cfc5b2] bg-white"
                  )}
                >
                  <Check
                    className={cn(
                      "size-3.5 stroke-[2.8]",
                      selected ? "opacity-100" : "opacity-0"
                    )}
                  />
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
