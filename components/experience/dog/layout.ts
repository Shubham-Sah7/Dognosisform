/**
 * Where the dog sits on screen. Shared by the 3D scene, the CSS fallback, the
 * tap area and the gaze helpers so they always agree.
 *
 * Desktop: the painting stands large on the left half.
 * Phones and tablets: only the head shows, small, at the top left, beside the
 * speech bubble. Its size and place come from the #dog-slot element in the
 * page, so the layout is defined once, in CSS.
 */

export const PAINT_ASPECT = 886 / 1322 // width / height of the painting
/** The head (ear tips to chin) fills the top of the painting. */
export const HEAD_FRAC = 0.42
/** Eyes, as fractions of the painting (x from left, y from top). */
const EYES_X = 0.47
const EYES_Y = 0.15

export const DESKTOP_MIN_WIDTH = 1024

export function isDesktopWidth(width: number) {
  return width >= DESKTOP_MIN_WIDTH
}

/** Painting box in viewport pixels, at page scroll 0. */
export type DogBox = {
  left: number
  top: number
  width: number
  height: number
}

export function desktopDogBox(w: number, h: number): DogBox {
  const height = 0.84 * h
  const width = height * PAINT_ASPECT
  return {
    left: 0.25 * w - width / 2,
    top: h - height + 0.16 * h,
    width,
    height,
  }
}

/** Reads the head slot laid out by the page; null if it is not on the page. */
export function mobileDogBox(): DogBox | null {
  if (typeof document === "undefined") return null
  const el = document.getElementById("dog-slot")
  if (!el) return null
  const r = el.getBoundingClientRect()
  if (!r.height) return null
  const height = r.height / HEAD_FRAC
  const width = height * PAINT_ASPECT
  return { left: r.left, top: r.top + window.scrollY, width, height }
}

export function dogBox(w: number, h: number): DogBox {
  if (isDesktopWidth(w)) return desktopDogBox(w, h)
  return (
    mobileDogBox() ?? {
      left: 16,
      top: 64,
      width: (110 * PAINT_ASPECT) / HEAD_FRAC,
      height: 110 / HEAD_FRAC,
    }
  )
}

/** Where the dog's eyes are on screen right now. */
export function dogEyes(w: number, h: number) {
  const b = dogBox(w, h)
  return { x: b.left + b.width * EYES_X, y: b.top + b.height * EYES_Y }
}
