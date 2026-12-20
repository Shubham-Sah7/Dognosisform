"use client"

import * as React from "react"

/**
 * How the questionnaire talks to the dog.
 *
 * A single mutable object is shared between the DOM experience and the 3D
 * scene. The scene reads it every frame, so the dog can react instantly
 * without re-rendering React trees.
 */
export type DogMood = "idle" | "listening" | "acknowledge" | "happy" | "petted"

export interface ScentBurst {
  /** Start point in CSS pixels (viewport coordinates). */
  x: number
  y: number
  id: number
}

export interface DogSignals {
  mood: DogMood
  /** performance.now() / 1000 when the mood was set. */
  moodAt: number
  /** Environment stage: 1–3 for the phases, 4 when everything is complete. */
  stage: number
  reducedMotion: boolean
  hoveringDog: boolean
  /** performance.now() / 1000 when a sniff twitch was triggered. */
  sniffAt: number
  /** performance.now() / 1000 when the user booped the dog's nose directly. */
  boopAt: number
  /** performance.now() / 1000 when the user petted/tapped the dog directly. */
  petAt: number
  /** Independent eye-squint trigger timestamps & intensity multipliers. */
  eyeSquint: {
    leftAt: number
    rightAt: number
    leftPeak: number
    rightPeak: number
  }
  /** Live projected viewport CSS coordinates of the dog's left and right eyes. */
  eyesScreen: {
    lx: number
    ly: number
    rx: number
    ry: number
    radius: number
    ready: boolean
  }
  /** Live projected viewport CSS coordinates of the dog's nose. */
  noseScreen: {
    nx: number
    ny: number
    radius: number
    ready: boolean
  }
  /** Number of outward joy/scent sparkles to emit from the nose on direct pet. */
  outwardBursts: number
  pointer: { x: number; y: number; at: number; fine: boolean }
  scent: ScentBurst[]
}

export function createDogSignals(): DogSignals {
  return {
    mood: "idle",
    moodAt: 0,
    stage: 1,
    reducedMotion: false,
    hoveringDog: false,
    sniffAt: -10,
    boopAt: -10,
    petAt: -10,
    eyeSquint: { leftAt: -10, rightAt: -10, leftPeak: 1, rightPeak: 1 },
    eyesScreen: { lx: 0, ly: 0, rx: 0, ry: 0, radius: 44, ready: false },
    noseScreen: { nx: 0, ny: 0, radius: 32, ready: false },
    outwardBursts: 0,
    pointer: { x: 0, y: 0, at: 0, fine: false },
    scent: [],
  }
}

export const DogSignalsContext = React.createContext<DogSignals | null>(null)

export function useDogSignals(): DogSignals {
  const signals = React.useContext(DogSignalsContext)
  if (!signals)
    throw new Error("useDogSignals must be used inside DogSignalsContext")
  return signals
}

export function setDogMood(signals: DogSignals, mood: DogMood) {
  const now = performance.now() / 1000
  if (
    mood === "listening" &&
    ((signals.mood === "acknowledge" && now - signals.moodAt < 1.1) ||
      (signals.mood === "happy" && now - signals.moodAt < 2.2) ||
      (signals.mood === "petted" && now - signals.moodAt < 2.0))
  ) {
    return
  }
  signals.mood = mood
  signals.moodAt = now
}

export function updateDogSignals(
  signals: DogSignals,
  patch: Partial<Pick<DogSignals, "stage" | "reducedMotion">> & {
    finePointer?: boolean
  }
) {
  if (patch.stage !== undefined) signals.stage = patch.stage
  if (patch.reducedMotion !== undefined)
    signals.reducedMotion = patch.reducedMotion
  if (patch.finePointer !== undefined) signals.pointer.fine = patch.finePointer
}

export function setDogHover(signals: DogSignals, hovering: boolean) {
  signals.hoveringDog = hovering
  if (hovering) {
    setDogMood(signals, "listening")
  }
}

export function triggerDogSniff(signals: DogSignals) {
  signals.sniffAt = performance.now() / 1000
}

/** Updates projected viewport coordinates for both eyes every animation frame. */
export function setEyesScreen(
  signals: DogSignals,
  lx: number,
  ly: number,
  rx: number,
  ry: number,
  radius: number
) {
  signals.eyesScreen.lx = lx
  signals.eyesScreen.ly = ly
  signals.eyesScreen.rx = rx
  signals.eyesScreen.ry = ry
  signals.eyesScreen.radius = radius
  signals.eyesScreen.ready = true
}

/** Updates projected viewport coordinates for the nose every animation frame. */
export function setNoseScreen(
  signals: DogSignals,
  nx: number,
  ny: number,
  radius: number
) {
  signals.noseScreen.nx = nx
  signals.noseScreen.ny = ny
  signals.noseScreen.radius = radius
  signals.noseScreen.ready = true
}

/** Checks whether a viewport click landed on the dog's nose. */
export function hitTestDogNose(
  signals: DogSignals,
  clientX: number,
  clientY: number
): boolean {
  const { nx, ny, radius, ready } = signals.noseScreen
  if (!ready) return false
  return Math.hypot(clientX - nx, clientY - ny) <= radius
}

/** Plays a gentle nose-boop sniff reaction when clicked on the nose. */
export function boopNose(signals: DogSignals) {
  const now = performance.now() / 1000
  signals.sniffAt = now
  signals.boopAt = now
  signals.mood = "happy"
  signals.moodAt = now
  if (!signals.reducedMotion) {
    signals.outwardBursts += 2
  }
}

/** Checks whether a viewport click landed on the dog's left eye, right eye, or bridge. */
export function hitTestDogEyes(
  signals: DogSignals,
  clientX: number,
  clientY: number
): "left" | "right" | "both" | null {
  const { lx, ly, rx, ry, radius, ready } = signals.eyesScreen
  if (!ready) return null
  const distL = Math.hypot(clientX - lx, clientY - ly)
  const distR = Math.hypot(clientX - rx, clientY - ry)
  if (distL <= radius && distR <= radius) return "both"
  if (distL <= radius) return "left"
  if (distR <= radius) return "right"
  // Midpoint between eyes (upper nose bridge) squints both gently.
  const midX = (lx + rx) / 2
  const midY = (ly + ry) / 2
  if (Math.hypot(clientX - midX, clientY - midY) <= radius * 0.9) return "both"
  return null
}

/** Makes the dog squint its eyes happily when clicked on the eyes. */
export function triggerEyeSquint(
  signals: DogSignals,
  side: "left" | "right" | "both" = "both"
) {
  const now = performance.now() / 1000
  signals.eyeSquint.leftAt = now
  signals.eyeSquint.rightAt = now
  signals.eyeSquint.leftPeak = side === "right" ? 0.72 : 1.0
  signals.eyeSquint.rightPeak = side === "left" ? 0.72 : 1.0
  signals.mood = "happy"
  signals.moodAt = now
}

export function petDog(signals: DogSignals) {
  const now = performance.now() / 1000
  signals.mood = "petted"
  signals.moodAt = now
  signals.petAt = now
  signals.sniffAt = now
  if (!signals.reducedMotion) {
    signals.outwardBursts += 1
  }
}

export function setDogPointer(signals: DogSignals, x: number, y: number) {
  signals.pointer.x = Math.max(-1, Math.min(1, x))
  signals.pointer.y = Math.max(-1, Math.min(1, y))
  signals.pointer.at = performance.now() / 1000
}

/**
 * Turns the dog's gaze towards an element on screen (the answer being hovered
 * or focused), so it follows what the person is considering, on any device.
 */
export function lookAtElement(signals: DogSignals, el: Element) {
  if (typeof window === "undefined") return
  const rect = el.getBoundingClientRect()
  const w = window.innerWidth
  const h = window.innerHeight
  const desktop = w >= 1024
  // Approximate screen position of the dog's eyes (matches the scene layout).
  const headX = desktop ? w * 0.25 : w * 0.5
  const headY = desktop ? h * 0.44 : h * 0.13
  setDogPointer(
    signals,
    (rect.left + rect.width / 2 - headX) / (w * 0.5),
    (rect.top + rect.height / 2 - headY) / (h * 0.6)
  )
}

let scentId = 0

export function emitScent(signals: DogSignals, from: Element | null) {
  if (!from || signals.reducedMotion) return
  const rect = from.getBoundingClientRect()
  signals.scent.push({
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height / 2,
    id: ++scentId,
  })
}
