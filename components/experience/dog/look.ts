import { setDogPointer, type DogSignals } from "./signals"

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
