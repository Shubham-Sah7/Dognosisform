"use client"

import * as React from "react"
import { Check, Info, Minus, Plus } from "lucide-react"

import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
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
  type HeightReference,
  type HeightSpecialChoice,
  type HeightUnit,
} from "@/lib/height"
import { cn } from "@/lib/utils"

export interface HeightAnswerState {
  unit: HeightUnit
  cmInput: string
  feetInput: string
  inchesInput: string
  canonicalCm: number | null
  specialChoice: HeightSpecialChoice | null
}

const SPECIAL_CHOICES: Array<{
  value: HeightSpecialChoice
  label: string
}> = [
  { value: "dont-know", label: "Don't know" },
  { value: "prefer-not-to-say", label: "Prefer not to say" },
]

const DEFAULT_SLIDER_CM = 168

interface HeightQuestionProps {
  state: HeightAnswerState
  onChange: (next: HeightAnswerState) => void
}

export function HeightQuestion({ state, onChange }: HeightQuestionProps) {
  const [cmTouched, setCmTouched] = React.useState(false)
  const [imperialTouched, setImperialTouched] = React.useState(false)

  const cmId = React.useId()
  const feetId = React.useId()
  const inchesId = React.useId()

  const parsedCmFromInput =
    state.cmInput.trim() === "" ? null : Number(state.cmInput)
  const parsedFeet =
    state.feetInput.trim() === "" ? null : Number(state.feetInput)

  const inchesOutOfRange = isImperialInchesOutOfRange(
    state.unit,
    state.inchesInput
  )

  const activeCm = state.specialChoice !== null ? null : state.canonicalCm

  const isNumericValid =
    activeCm !== null && !inchesOutOfRange && isHeightInRange(activeCm)

  const clampedSliderCm =
    activeCm !== null && Number.isFinite(activeCm)
      ? Math.min(MAX_HEIGHT_CM, Math.max(MIN_HEIGHT_CM, Math.round(activeCm)))
      : DEFAULT_SLIDER_CM

  const showCmGuidance = React.useMemo(() => {
    if (state.unit !== "cm" || state.specialChoice !== null) return false
    if (parsedCmFromInput === null || Number.isNaN(parsedCmFromInput)) {
      return false
    }
    if (parsedCmFromInput > MAX_HEIGHT_CM) return true
    if (parsedCmFromInput < MIN_HEIGHT_CM) {
      return cmTouched || state.cmInput.trim().length >= 3
    }
    return false
  }, [
    state.unit,
    state.specialChoice,
    state.cmInput,
    parsedCmFromInput,
    cmTouched,
  ])

  const showImperialGuidance = React.useMemo(() => {
    if (state.unit !== "ft-in" || state.specialChoice !== null) return false
    if (inchesOutOfRange) return true
    if (parsedFeet === null) return false
    if (activeCm !== null && activeCm > MAX_HEIGHT_CM) return true
    if (activeCm !== null && activeCm < MIN_HEIGHT_CM) {
      return imperialTouched || parsedFeet >= 1
    }
    return false
  }, [
    state.unit,
    state.specialChoice,
    inchesOutOfRange,
    parsedFeet,
    activeCm,
    imperialTouched,
  ])

  function applyCmValue(nextCm: number) {
    const clamped = Math.min(
      MAX_HEIGHT_CM,
      Math.max(MIN_HEIGHT_CM, Math.round(nextCm))
    )
    const { feet, inches } = cmToFeetInches(clamped)
    setCmTouched(false)
    setImperialTouched(false)
    onChange({
      unit: state.unit,
      cmInput: String(clamped),
      feetInput: String(feet),
      inchesInput: String(inches),
      canonicalCm: clamped,
      specialChoice: null,
    })
  }

  function handleStepNudge(delta: -1 | 1) {
    if (state.unit === "ft-in") {
      const baseCm =
        isNumericValid && activeCm !== null ? activeCm : DEFAULT_SLIDER_CM
      const { feet, inches } = cmToFeetInches(baseCm)
      const nextTotalInches = feet * 12 + inches + delta
      const nextCm = Math.round(nextTotalInches * 2.54)
      if (!isHeightInRange(nextCm)) return
      const nextFeet = Math.floor(nextTotalInches / 12)
      const nextInches = nextTotalInches % 12
      setImperialTouched(false)
      onChange({
        unit: "ft-in",
        cmInput: String(nextCm),
        feetInput: String(nextFeet),
        inchesInput: String(nextInches),
        canonicalCm: nextCm,
        specialChoice: null,
      })
      return
    }

    const baseCm =
      isNumericValid && activeCm !== null
        ? Math.round(activeCm)
        : DEFAULT_SLIDER_CM
    applyCmValue(baseCm + delta)
  }

  function handleUnitSwitch(nextUnit: string) {
    if (nextUnit !== "cm" && nextUnit !== "ft-in") return
    if (nextUnit === state.unit) return

    if (nextUnit === "ft-in") {
      if (state.canonicalCm !== null && Number.isFinite(state.canonicalCm)) {
        const { feet, inches } = cmToFeetInches(state.canonicalCm)
        onChange({
          ...state,
          unit: "ft-in",
          feetInput: String(feet),
          inchesInput: String(inches),
        })
      } else {
        onChange({ ...state, unit: "ft-in" })
      }
      setImperialTouched(false)
      return
    }

    if (state.canonicalCm !== null && Number.isFinite(state.canonicalCm)) {
      onChange({
        ...state,
        unit: "cm",
        cmInput: String(state.canonicalCm),
      })
    } else {
      onChange({ ...state, unit: "cm" })
    }
    setCmTouched(false)
  }

  function handleCmChange(raw: string) {
    const clean = sanitizeNumericInput(raw, true)
    if (clean.length > 5) return

    const num = clean === "" || clean === "0." ? null : Number(clean)
    const validNum = num !== null && Number.isFinite(num) ? num : null
    const imperial =
      validNum !== null && validNum > 0
        ? cmToFeetInches(validNum)
        : { feet: null, inches: null }

    onChange({
      unit: "cm",
      cmInput: clean,
      feetInput: imperial.feet !== null ? String(imperial.feet) : "",
      inchesInput: imperial.inches !== null ? String(imperial.inches) : "",
      canonicalCm: validNum,
      specialChoice: null,
    })
  }

  function handleImperialChange(field: "feet" | "inches", raw: string) {
    const clean = sanitizeNumericInput(raw, false)
    if (field === "feet" && clean.length > 1) return
    if (field === "inches" && clean.length > 2) return

    const nextFeetStr = field === "feet" ? clean : state.feetInput
    const nextInchesStr = field === "inches" ? clean : state.inchesInput

    const feetNum = nextFeetStr === "" ? null : Number(nextFeetStr)
    const inchesNum = nextInchesStr === "" ? 0 : Number(nextInchesStr)

    if (feetNum === null) {
      onChange({
        unit: "ft-in",
        cmInput: "",
        feetInput: nextFeetStr,
        inchesInput: nextInchesStr,
        canonicalCm: null,
        specialChoice: null,
      })
      return
    }

    const computedCm = feetInchesToCm(feetNum, inchesNum)
    onChange({
      unit: "ft-in",
      cmInput: String(computedCm),
      feetInput: nextFeetStr,
      inchesInput: nextInchesStr,
      canonicalCm: computedCm,
      specialChoice: null,
    })
  }

  function handleReferenceSelect(ref: HeightReference) {
    setCmTouched(false)
    setImperialTouched(false)
    onChange({
      unit: state.unit,
      cmInput: String(ref.cm),
      feetInput: String(ref.feet),
      inchesInput: String(ref.inches),
      canonicalCm: ref.cm,
      specialChoice: null,
    })
  }

  function handleSpecialChoiceToggle(choice: HeightSpecialChoice) {
    const isAlreadySelected = state.specialChoice === choice
    onChange({
      ...state,
      specialChoice: isAlreadySelected ? null : choice,
    })
  }

  const liveImperialPreview =
    activeCm !== null && isNumericValid ? cmToFeetInches(activeCm) : null

  return (
    <section aria-labelledby="question-02-heading" className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] font-medium tracking-[0.14em] text-pawrange uppercase">
              02
            </span>
            <span
              aria-hidden="true"
              className="h-px w-4 bg-[rgba(10,78,70,0.2)]"
            />
            <span className="font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase">
              Measurement
            </span>
            <span
              className={cn(
                "ml-1 inline-flex items-center gap-1 rounded-full bg-sage-soft px-2.5 py-0.5 font-mono text-[10.5px] font-medium tracking-[0.06em] text-sniff-green uppercase transition-all duration-200",
                isNumericValid || state.specialChoice !== null
                  ? "scale-100 opacity-100"
                  : "pointer-events-none scale-95 opacity-0"
              )}
              aria-hidden={!(isNumericValid || state.specialChoice !== null)}
            >
              <Check aria-hidden="true" className="size-3 stroke-[2.5]" />
              <span>Done</span>
            </span>
          </div>
          <h2
            id="question-02-heading"
            className="font-display text-[26px] leading-[1.15] font-normal tracking-[-0.02em] text-sniff-green sm:text-[29px]"
          >
            Your height (cm)
          </h2>
        </div>

        <Tabs
          value={state.unit}
          onValueChange={handleUnitSwitch}
          className="w-fit gap-0"
        >
          <TabsList
            aria-label="Choose height unit"
            className="h-10 rounded-full border border-[rgba(10,78,70,0.14)] bg-fur-minor p-1"
          >
            <TabsTrigger
              value="cm"
              className="h-8 rounded-full px-3.5 text-[13px] font-medium text-muted-foreground transition-all data-active:bg-sniff-green data-active:text-light-minor data-active:shadow-xs"
            >
              cm
            </TabsTrigger>
            <TabsTrigger
              value="ft-in"
              className="h-8 rounded-full px-3.5 text-[13px] font-medium text-muted-foreground transition-all data-active:bg-sniff-green data-active:text-light-minor data-active:shadow-xs"
            >
              ft / in
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Interactive height entry & live tactile ruler slider */}
      <div
        className={cn(
          "space-y-4 rounded-2xl border p-4 transition-all duration-200 sm:p-5",
          state.specialChoice !== null
            ? "border-[rgba(10,78,70,0.1)] bg-fur-minor/55 opacity-75"
            : isNumericValid
              ? "border-[rgba(10,78,70,0.28)] bg-fur-minor/70"
              : "border-[rgba(10,78,70,0.14)] bg-fur-minor/55"
        )}
      >
        {state.unit === "cm" ? (
          <div className="space-y-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex flex-1 items-center gap-2">
                <button
                  type="button"
                  aria-label="Decrease height by 1 cm"
                  onClick={() => handleStepNudge(-1)}
                  className="dg-focus-ring flex size-13 shrink-0 cursor-pointer items-center justify-center rounded-[12px] border border-[rgba(10,78,70,0.18)] bg-white text-sniff-green transition-colors hover:border-sniff-green/45 hover:bg-sage-soft active:scale-95"
                >
                  <Minus aria-hidden="true" className="size-4" />
                </button>

                <div className="relative flex-1">
                  <Label htmlFor={cmId} className="sr-only">
                    Height in centimetres (120 to 210 cm)
                  </Label>
                  <input
                    id={cmId}
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    placeholder="168"
                    aria-describedby="height-cm-helper"
                    value={state.specialChoice !== null ? "" : state.cmInput}
                    onFocus={() => {
                      if (state.specialChoice !== null) {
                        setCmTouched(false)
                        onChange({
                          unit: "cm",
                          cmInput: "",
                          feetInput: "",
                          inchesInput: "",
                          canonicalCm: null,
                          specialChoice: null,
                        })
                      }
                    }}
                    onBlur={() => setCmTouched(true)}
                    onChange={(e) => handleCmChange(e.target.value)}
                    className={cn(
                      "dg-input h-13 w-full rounded-[12px] border bg-white px-4 pr-14 text-[20px] font-medium tracking-[-0.01em] text-shadow-ink tabular-nums transition-all placeholder:text-[#6f7671]",
                      showCmGuidance
                        ? "border-[#d8a14c] bg-[#fdfaf3]"
                        : "border-[rgba(10,78,70,0.2)]"
                    )}
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 rounded-md bg-fur-minor px-2 py-1 font-mono text-[11px] font-medium tracking-[0.08em] text-muted-foreground uppercase"
                  >
                    cm
                  </span>
                </div>

                <button
                  type="button"
                  aria-label="Increase height by 1 cm"
                  onClick={() => handleStepNudge(1)}
                  className="dg-focus-ring flex size-13 shrink-0 cursor-pointer items-center justify-center rounded-[12px] border border-[rgba(10,78,70,0.18)] bg-white text-sniff-green transition-colors hover:border-sniff-green/45 hover:bg-sage-soft active:scale-95"
                >
                  <Plus aria-hidden="true" className="size-4" />
                </button>
              </div>

              {liveImperialPreview !== null && (
                <div
                  aria-live="polite"
                  className="inline-flex h-13 shrink-0 items-center gap-2 rounded-xl border border-[rgba(10,78,70,0.14)] bg-sage-soft px-4 text-sm text-sniff-green"
                >
                  <span className="font-mono text-[10.5px] tracking-[0.1em] text-sniff-green/70 uppercase">
                    Converted
                  </span>
                  <span className="font-semibold tabular-nums">
                    {formatFeetInches(
                      liveImperialPreview.feet,
                      liveImperialPreview.inches
                    )}
                  </span>
                </div>
              )}
            </div>

            <p
              id="height-cm-helper"
              className="text-[13px] text-muted-foreground"
            >
              Drag the slider, use + / −, or type between {MIN_HEIGHT_CM} and{" "}
              {MAX_HEIGHT_CM} cm.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="flex flex-1 items-end gap-2">
                <div className="grid flex-1 grid-cols-2 gap-2.5">
                  <div className="space-y-1.5">
                    <Label
                      htmlFor={feetId}
                      className="font-mono text-[11px] font-medium tracking-[0.1em] text-sniff-green uppercase"
                    >
                      Feet
                    </Label>
                    <div className="relative">
                      <input
                        id={feetId}
                        type="text"
                        inputMode="numeric"
                        autoComplete="off"
                        placeholder="5"
                        value={
                          state.specialChoice !== null ? "" : state.feetInput
                        }
                        onFocus={() => {
                          if (state.specialChoice !== null) {
                            setImperialTouched(false)
                            onChange({
                              unit: "ft-in",
                              cmInput: "",
                              feetInput: "",
                              inchesInput: "",
                              canonicalCm: null,
                              specialChoice: null,
                            })
                          }
                        }}
                        onBlur={() => setImperialTouched(true)}
                        onChange={(e) =>
                          handleImperialChange("feet", e.target.value)
                        }
                        className={cn(
                          "dg-input h-13 w-full rounded-[12px] border bg-white px-4 pr-10 text-[20px] font-medium text-shadow-ink tabular-nums transition-all placeholder:text-[#6f7671]",
                          showImperialGuidance && !inchesOutOfRange
                            ? "border-[#d8a14c] bg-[#fdfaf3]"
                            : "border-[rgba(10,78,70,0.2)]"
                        )}
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md bg-fur-minor px-2 py-1 font-mono text-[11px] font-medium tracking-[0.06em] text-muted-foreground uppercase"
                      >
                        ft
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label
                      htmlFor={inchesId}
                      className="font-mono text-[11px] font-medium tracking-[0.1em] text-sniff-green uppercase"
                    >
                      Inches
                    </Label>
                    <div className="relative">
                      <input
                        id={inchesId}
                        type="text"
                        inputMode="numeric"
                        autoComplete="off"
                        placeholder="6"
                        value={
                          state.specialChoice !== null ? "" : state.inchesInput
                        }
                        onFocus={() => {
                          if (state.specialChoice !== null) {
                            setImperialTouched(false)
                            onChange({
                              unit: "ft-in",
                              cmInput: "",
                              feetInput: "",
                              inchesInput: "",
                              canonicalCm: null,
                              specialChoice: null,
                            })
                          }
                        }}
                        onBlur={() => setImperialTouched(true)}
                        onChange={(e) =>
                          handleImperialChange("inches", e.target.value)
                        }
                        className={cn(
                          "dg-input h-13 w-full rounded-[12px] border bg-white px-4 pr-10 text-[20px] font-medium text-shadow-ink tabular-nums transition-all placeholder:text-[#6f7671]",
                          inchesOutOfRange
                            ? "border-[#d8a14c] bg-[#fdfaf3]"
                            : "border-[rgba(10,78,70,0.2)]"
                        )}
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md bg-fur-minor px-2 py-1 font-mono text-[11px] font-medium tracking-[0.06em] text-muted-foreground uppercase"
                      >
                        in
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-1.5">
                  <button
                    type="button"
                    aria-label="Decrease height by 1 inch"
                    onClick={() => handleStepNudge(-1)}
                    className="dg-focus-ring flex size-13 shrink-0 cursor-pointer items-center justify-center rounded-[12px] border border-[rgba(10,78,70,0.18)] bg-white text-sniff-green transition-colors hover:border-sniff-green/45 hover:bg-sage-soft active:scale-95"
                  >
                    <Minus aria-hidden="true" className="size-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Increase height by 1 inch"
                    onClick={() => handleStepNudge(1)}
                    className="dg-focus-ring flex size-13 shrink-0 cursor-pointer items-center justify-center rounded-[12px] border border-[rgba(10,78,70,0.18)] bg-white text-sniff-green transition-colors hover:border-sniff-green/45 hover:bg-sage-soft active:scale-95"
                  >
                    <Plus aria-hidden="true" className="size-4" />
                  </button>
                </div>
              </div>

              {activeCm !== null && isNumericValid && (
                <div
                  aria-live="polite"
                  className="inline-flex h-13 shrink-0 items-center gap-2 rounded-xl border border-[rgba(10,78,70,0.14)] bg-sage-soft px-4 text-sm text-sniff-green"
                >
                  <span className="font-mono text-[10.5px] tracking-[0.1em] text-sniff-green/70 uppercase">
                    Converted
                  </span>
                  <span className="font-semibold tabular-nums">
                    {formatCm(activeCm)} cm
                  </span>
                </div>
              )}
            </div>

            <p className="text-[13px] text-muted-foreground">
              Drag the slider, tap + / −, or enter feet and inches (0–11). We
              convert automatically between {MIN_HEIGHT_CM} and {MAX_HEIGHT_CM}{" "}
              cm.
            </p>
          </div>
        )}

        {/* Interactive Dognosis botanical height slider */}
        <div className="space-y-2.5 border-t border-[rgba(10,78,70,0.09)] pt-3.5">
          <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.06em] text-muted-foreground uppercase">
            <span>{MIN_HEIGHT_CM} cm</span>
            <span className="font-medium text-sniff-green">
              {isNumericValid && activeCm !== null
                ? `${formatCm(activeCm)} cm · ${formatFeetInches(
                    cmToFeetInches(activeCm).feet,
                    cmToFeetInches(activeCm).inches
                  )}`
                : "Slide to set height"}
            </span>
            <span>{MAX_HEIGHT_CM} cm</span>
          </div>

          <Slider
            aria-label="Height slider in centimetres"
            min={MIN_HEIGHT_CM}
            max={MAX_HEIGHT_CM}
            step={1}
            value={[clampedSliderCm]}
            onValueChange={(vals) => {
              const next = vals[0]
              if (typeof next === "number") applyCmValue(next)
            }}
            className={cn(
              "py-1.5",
              "**:data-[slot=slider-track]:h-2 **:data-[slot=slider-track]:bg-[rgba(10,78,70,0.14)]",
              "**:data-[slot=slider-range]:bg-sniff-green",
              "**:data-[slot=slider-thumb]:size-5 **:data-[slot=slider-thumb]:cursor-grab **:data-[slot=slider-thumb]:border-2 **:data-[slot=slider-thumb]:border-sniff-green **:data-[slot=slider-thumb]:bg-white **:data-[slot=slider-thumb]:shadow-sm **:data-[slot=slider-thumb]:ring-whiff-mint/70 **:data-[slot=slider-thumb]:active:cursor-grabbing"
            )}
          />
        </div>

        {/* Calm, non-anxious guidance when value is outside 120-210 cm */}
        {(showCmGuidance || showImperialGuidance) && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-start gap-2.5 rounded-xl border border-[#e6c792] bg-[#fbf5e9] px-3.5 py-2.5 text-[13.5px] leading-snug text-[#734d17]"
          >
            <Info
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-[#b4741d]"
            />
            <span>
              {inchesOutOfRange
                ? "Inches should be between 0 and 11 (for example, 5 ft 6 in)."
                : `Please enter a height between ${MIN_HEIGHT_CM} and ${MAX_HEIGHT_CM} cm (about 4 ft 0 in to 6 ft 10 in), or choose one of the options below.`}
            </span>
          </div>
        )}

        {/* Quick reference conversions */}
        <div className="flex flex-wrap items-center gap-2 border-t border-[rgba(10,78,70,0.09)] pt-3.5">
          <span className="mr-1 font-mono text-[10.5px] tracking-[0.12em] text-muted-foreground uppercase">
            Quick reference:
          </span>
          {HEIGHT_REFERENCES.map((ref) => {
            const isMatch =
              state.specialChoice === null &&
              state.canonicalCm !== null &&
              Math.round(state.canonicalCm) === ref.cm

            return (
              <button
                key={ref.cm}
                type="button"
                onClick={() => handleReferenceSelect(ref)}
                className={cn(
                  "dg-focus-ring cursor-pointer rounded-full border px-3 py-1 text-[12.5px] font-medium transition-all duration-150 active:scale-[0.97]",
                  isMatch
                    ? "border-sniff-green bg-sniff-green text-light-minor"
                    : "border-[rgba(10,78,70,0.16)] bg-white/85 text-sniff-green hover:border-sniff-green/45 hover:bg-sage-soft"
                )}
              >
                {ref.imperialLabel} = {ref.metricLabel}
              </button>
            )
          })}
        </div>
      </div>

      {/* Alternative non-numeric choices */}
      <div className="space-y-2">
        <p className="text-[13px] font-medium text-muted-foreground">
          Or, if you aren&apos;t sure right now:
        </p>
        <div
          role="group"
          aria-label="Alternative height options"
          className="grid grid-cols-1 gap-2.5 sm:grid-cols-2"
        >
          {SPECIAL_CHOICES.map((choice) => {
            const isSelected = state.specialChoice === choice.value
            return (
              <button
                key={choice.value}
                type="button"
                aria-pressed={isSelected}
                onClick={() => handleSpecialChoiceToggle(choice.value)}
                className={cn(
                  "dg-focus-ring flex min-h-13 cursor-pointer items-center justify-between gap-3 rounded-[14px] border px-4 py-3 text-left text-[14.5px] font-medium transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.995]",
                  isSelected
                    ? "border-sniff-green bg-sage-soft text-sniff-green ring-1 ring-sniff-green"
                    : "border-[rgba(10,78,70,0.16)] bg-white text-shadow-ink hover:border-[rgba(10,78,70,0.34)] hover:bg-[#f8fbf9]"
                )}
              >
                <span>{choice.label}</span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex size-4.5 shrink-0 items-center justify-center rounded-full border transition-all duration-200",
                    isSelected
                      ? "border-sniff-green bg-sniff-green text-light-minor"
                      : "border-[rgba(10,78,70,0.28)] bg-white"
                  )}
                >
                  <Check
                    className={cn(
                      "size-2.5 stroke-[2.8] transition-all duration-200",
                      isSelected
                        ? "scale-100 opacity-100"
                        : "scale-75 opacity-0"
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
