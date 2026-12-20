import { setDogPointer, type DogSignals } from "./signals"
import { dogEyes } from "./layout"

/**
 * Turns the dog's gaze towards an element on screen (the answer being hovered
 * or focused), so it follows what the person is considering, on any device.
 */
export function lookAtElement(signals: DogSignals, el: Element) {
  if (typeof window === "undefined") return
  const rect = el.getBoundingClientRect()
  const w = window.innerWidth
  const h = window.innerHeight
  // On phones the dog stays put while the page scrolls, so compare on screen.
  const eyes = dogEyes(w, h)
  setDogPointer(
    signals,
    (rect.left + rect.width / 2 - eyes.x) / (w * 0.5),
    (rect.top + rect.height / 2 - eyes.y) / (h * 0.6)
  )
}
