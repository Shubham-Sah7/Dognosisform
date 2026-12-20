export const MIN_HEIGHT_CM = 120
export const MAX_HEIGHT_CM = 210
const CM_PER_INCH = 2.54

export type HeightUnit = "cm" | "ft-in"

export type HeightSpecialChoice = "dont-know" | "prefer-not-to-say"

export interface HeightReference {
  feet: number
  inches: number
  cm: number
  imperialLabel: string
  metricLabel: string
}

export const HEIGHT_REFERENCES: HeightReference[] = [
  {
    feet: 5,
    inches: 0,
    cm: 152,
    imperialLabel: "5 ft",
    metricLabel: "152 cm",
  },
  {
    feet: 5,
    inches: 6,
    cm: 168,
    imperialLabel: "5 ft 6 in",
    metricLabel: "168 cm",
  },
  {
    feet: 6,
    inches: 0,
    cm: 183,
    imperialLabel: "6 ft",
    metricLabel: "183 cm",
  },
]

/**
 * Converts feet and inches to centimetres rounded to the nearest integer.
 * Matches standard clinical benchmarks:
 * 5 ft 0 in -> 152 cm, 5 ft 6 in -> 168 cm, 6 ft 0 in -> 183 cm.
 */
export function feetInchesToCm(feet: number, inches: number): number {
  const totalInches = feet * 12 + inches
  return Math.round(totalInches * CM_PER_INCH)
}

/**
 * Converts centimetres into whole feet and remaining inches (0-11).
 */
export function cmToFeetInches(cm: number): { feet: number; inches: number } {
  const totalInches = Math.round(cm / CM_PER_INCH)
  const feet = Math.floor(totalInches / 12)
  const inches = totalInches % 12
  return { feet, inches }
}

/**
 * Formats feet and inches cleanly for inline conversion readouts.
 */
export function formatFeetInches(feet: number, inches: number): string {
  return `${feet} ft ${inches} in`
}

/**
 * Checks whether a numeric height in centimetres falls within the accepted range.
 */
export function isHeightInRange(cm: number): boolean {
  return Number.isFinite(cm) && cm >= MIN_HEIGHT_CM && cm <= MAX_HEIGHT_CM
}

/**
 * Formats a centimetre reading without unnecessary trailing decimal zeros.
 */
export function formatCm(cm: number): string {
  return Number.isInteger(cm) ? String(cm) : Number(cm.toFixed(1)).toString()
}

/**
 * Evaluates whether the imperial inches field is outside the valid 0-11 range.
 */
export function isImperialInchesOutOfRange(
  unit: HeightUnit,
  inchesInput: string
): boolean {
  if (unit !== "ft-in" || inchesInput.trim() === "") return false
  const parsed = Number(inchesInput)
  return Number.isNaN(parsed) || parsed < 0 || parsed > 11
}

/**
 * Sanitizes raw text input so only non-negative numeric characters are retained.
 */
export function sanitizeNumericInput(
  raw: string,
  allowDecimal: boolean
): string {
  if (!allowDecimal) {
    return raw.replace(/\D+/g, "")
  }
  let seenDot = false
  let result = ""
  for (const ch of raw) {
    if (ch >= "0" && ch <= "9") {
      result += ch
    } else if (ch === "." && !seenDot) {
      seenDot = true
      result += result.length === 0 ? "0." : "."
    }
  }
  return result
}
