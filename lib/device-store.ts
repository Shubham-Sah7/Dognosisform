/*
 * Small wrapper around localStorage with an expiry, so someone can close the
 * tab and come back to the questionnaire later (from an SMS or email link)
 * without starting again, while health answers do not stay on a shared family
 * device for long.
 */

const DAY = 24 * 60 * 60 * 1000
export const KEEP_IN_PROGRESS = 7 * DAY
export const KEEP_AFTER_SUBMIT = 1 * DAY

type Stored = { v: string; exp: number }

export function readKept(key: string): string | null {
  if (typeof window === "undefined") return null
  try {
    const raw = window.localStorage.getItem(key)
    if (raw !== null) {
      const parsed = JSON.parse(raw) as Partial<Stored>
      if (typeof parsed.v === "string" && typeof parsed.exp === "number") {
        if (parsed.exp > Date.now()) return parsed.v
        window.localStorage.removeItem(key)
        return null
      }
    }
    // Answers saved by the earlier, tab-only version.
    return window.sessionStorage.getItem(key)
  } catch {
    return null
  }
}

export function writeKept(key: string, value: string, keepFor: number) {
  if (typeof window === "undefined") return
  try {
    const item: Stored = { v: value, exp: Date.now() + keepFor }
    window.localStorage.setItem(key, JSON.stringify(item))
  } catch {
    // Quota or privacy-mode failures should never block the questionnaire.
  }
}
