"use client"

import * as React from "react"
import Image from "next/image"

import { cn } from "@/lib/utils"

import styles from "./companion.module.css"

/* -------------------------------------------------------------------------- */
/* State                                                                      */
/* -------------------------------------------------------------------------- */

export type DogMood = "idle" | "tilt" | "sniff" | "hop"

export interface CompanionState {
  message: string
  mood: DogMood
  /** Increments on every reaction so animations replay. */
  beat: number
}

export function useCompanion(initialMessage: string) {
  const [state, setState] = React.useState<CompanionState>({
    message: initialMessage,
    mood: "idle",
    beat: 0,
  })

  const react = React.useCallback((message: string, mood: DogMood = "tilt") => {
    setState((prev) => ({ message, mood, beat: prev.beat + 1 }))
  }, [])

  return { state, react }
}

/* -------------------------------------------------------------------------- */
/* Scent particles: an answer drifts from where it was given to the dog's nose */
/* -------------------------------------------------------------------------- */

const SCENT_COLOURS = ["#B9E4CF", "#8FD1B4", "#DCEFE5", "#FFAE32"]

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  )
}

/**
 * Animates a small cloud of scent particles from `from` to whichever dog nose
 * is currently on screen. Returns the delay (ms) until the scent "arrives",
 * or 0 when nothing was animated.
 */
export function sendScent(from: Element | null): number {
  if (!from || prefersReducedMotion()) return 0
  const nose = Array.from(document.querySelectorAll("[data-dog-nose]")).find(
    (el) => el.getClientRects().length > 0
  )
  if (!nose) return 0

  const fr = from.getBoundingClientRect()
  const to = nose.getBoundingClientRect()
  const tx = to.left + to.width / 2
  const ty = to.top + to.height / 2
  const count = 9

  for (let i = 0; i < count; i++) {
    const dot = document.createElement("span")
    const size = 5 + Math.random() * 6
    const sx = fr.left + fr.width * (0.25 + Math.random() * 0.5)
    const sy = fr.top + fr.height * (0.25 + Math.random() * 0.5)
    const dx = tx - sx
    const dy = ty - sy
    const lift = 50 + Math.random() * 90
    const sway = (Math.random() - 0.5) * 120

    Object.assign(dot.style, {
      position: "fixed",
      left: `${sx}px`,
      top: `${sy}px`,
      width: `${size}px`,
      height: `${size}px`,
      marginLeft: `${-size / 2}px`,
      marginTop: `${-size / 2}px`,
      borderRadius: "999px",
      background: SCENT_COLOURS[i % SCENT_COLOURS.length],
      boxShadow: "0 0 12px rgba(143, 209, 180, 0.9)",
      pointerEvents: "none",
      zIndex: "70",
      opacity: "0",
    } satisfies Partial<CSSStyleDeclaration>)
    document.body.appendChild(dot)

    const animation = dot.animate(
      [
        { transform: "translate(0, 0) scale(0.4)", opacity: 0 },
        {
          transform: `translate(${dx * 0.12}px, ${dy * 0.12 - 24}px) scale(1)`,
          opacity: 1,
          offset: 0.15,
        },
        {
          transform: `translate(${dx * 0.55 + sway}px, ${dy * 0.55 - lift}px) scale(0.85)`,
          opacity: 0.95,
          offset: 0.6,
        },
        { transform: `translate(${dx}px, ${dy}px) scale(0.2)`, opacity: 0 },
      ],
      {
        duration: 950 + i * 55,
        delay: i * 40,
        easing: "cubic-bezier(0.45, 0, 0.25, 1)",
        fill: "forwards",
      }
    )
    animation.onfinish = () => dot.remove()
    animation.oncancel = () => dot.remove()
  }

  return 1050
}

/* -------------------------------------------------------------------------- */
/* Dog figure (shared by both placements)                                     */
/* -------------------------------------------------------------------------- */

const MOOD_CLASS: Record<DogMood, string | undefined> = {
  idle: undefined,
  tilt: styles.tilt,
  sniff: styles.sniff,
  hop: styles.hop,
}

function DogFigure({
  state,
  className,
}: {
  state: CompanionState
  className?: string
}) {
  return (
    <div className={cn("relative aspect-[720/1074]", className)}>
      <div className={cn("absolute inset-0", styles.breathe)}>
        <div
          key={state.beat}
          className={cn("absolute inset-0", MOOD_CLASS[state.mood])}
        >
          <Image
            src="/brand/dog-portrait.webp"
            alt=""
            fill
            priority
            sizes="(min-width: 1024px) 420px, 160px"
            className="object-contain object-bottom select-none"
            draggable={false}
          />
          {/* Nose anchor: where scent particles land */}
          <span
            data-dog-nose
            aria-hidden="true"
            className="absolute top-[26%] left-[43%] size-3"
          />
          {state.mood === "sniff" && (
            <span
              aria-hidden="true"
              className={cn(
                "absolute top-[27%] left-[44%] size-10 rounded-full bg-[radial-gradient(circle,rgba(185,228,207,0.95)_0%,rgba(185,228,207,0)_70%)]",
                styles.noseGlow
              )}
            />
          )}
        </div>
      </div>
    </div>
  )
}

function Bubble({
  state,
  className,
  tail = "bottom-right",
}: {
  state: CompanionState
  className?: string
  tail?: "bottom-right" | "right"
}) {
  return (
    <div
      key={state.beat}
      className={cn(
        "relative rounded-[20px] border border-[#E7DECE] bg-[#FFFCF6] px-5 py-4 shadow-[0_18px_40px_-24px_rgba(9,56,52,0.45)]",
        styles.bubbleIn,
        className
      )}
    >
      <p className="font-display text-[19px] leading-[1.3] tracking-[-0.01em] text-deep-green">
        {state.message}
      </p>
      <span
        aria-hidden="true"
        className={cn(
          "absolute size-4 rotate-45 border-[#E7DECE] bg-[#FFFCF6]",
          tail === "bottom-right" && "right-14 -bottom-2 border-r border-b",
          tail === "right" &&
            "top-1/2 -right-2 -translate-y-1/2 border-t border-r"
        )}
      />
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Desktop: the dog lives in the art-directed left panel                       */
/* -------------------------------------------------------------------------- */

export function CompanionPanel({ state }: { state: CompanionState }) {
  const clipId = React.useId().replace(/:/g, "")
  return (
    <div className="relative h-full w-full overflow-hidden">
      <svg width="0" height="0" aria-hidden="true" className="absolute">
        <defs>
          <clipPath id={clipId} clipPathUnits="objectBoundingBox">
            <path d="M0,0 L0.9,0 C1,0.2 1,0.42 0.97,0.56 C0.94,0.72 0.86,0.82 0.78,0.9 C0.72,0.95 0.67,0.98 0.62,1 L0,1 Z" />
          </clipPath>
        </defs>
      </svg>

      {/* Golden-hour ground, cut by the same wave as the mockup */}
      <div
        aria-hidden="true"
        className="absolute inset-0 [mask-image:linear-gradient(180deg,transparent_0%,#000_22%)]"
        style={{
          clipPath: `url(#${clipId})`,
          background:
            "radial-gradient(circle at 48% 60%, #F8DDA8 0%, rgba(248,221,168,0.55) 18%, rgba(248,221,168,0) 38%), linear-gradient(180deg, #F9F3E8 0%, #EEF0E1 46%, #D9E3C8 100%)",
        }}
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <path
          d="M58,14 C80,24 92,40 90,56 C88,70 78,80 64,90 C58,94 54,97 51,100"
          fill="none"
          stroke="#D9B56E"
          strokeOpacity="0.75"
          strokeWidth="1.25"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M2,66 C12,74 18,86 20,100"
          fill="none"
          stroke="#D9B56E"
          strokeOpacity="0.6"
          strokeWidth="1.25"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      {/* Dog + speech bubble */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center">
        <div className={cn("relative h-[min(60svh,600px)]", styles.rise)}>
          <DogFigure state={state} className="h-full" />
          <div
            role="status"
            aria-live="polite"
            className="absolute bottom-[calc(100%-2%)] left-[-14%] w-[min(300px,82%)]"
          >
            <Bubble state={state} />
          </div>
        </div>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Mobile: the dog peeks up from the bottom corner                            */
/* -------------------------------------------------------------------------- */

export function CompanionFloating({ state }: { state: CompanionState }) {
  // The bubble is hidden for a given reaction ("beat"); a new reaction re-opens it.
  const [hiddenBeat, setHiddenBeat] = React.useState<number | null>(null)
  const [typing, setTyping] = React.useState(false)
  // Never cover the page's main action (marked with data-companion-avoid).
  const [actionInView, setActionInView] = React.useState(false)
  const bubbleOpen = hiddenBeat !== state.beat && !actionInView

  React.useEffect(() => {
    const target = document.querySelector("[data-companion-avoid]")
    if (!target) return
    const observer = new IntersectionObserver(
      ([entry]) => setActionInView(entry.isIntersecting),
      { rootMargin: "0px 0px -40px 0px" }
    )
    observer.observe(target)
    return () => observer.disconnect()
  }, [])

  // Let each message rest after a while so the dog doesn't crowd small screens.
  React.useEffect(() => {
    const timer = window.setTimeout(() => setHiddenBeat(state.beat), 6500)
    return () => window.clearTimeout(timer)
  }, [state.beat])

  // Step aside while the on-screen keyboard is likely open.
  React.useEffect(() => {
    const isField = (el: EventTarget | null) =>
      el instanceof HTMLElement &&
      (el.tagName === "INPUT" || el.tagName === "TEXTAREA")
    const onIn = (e: FocusEvent) => isField(e.target) && setTyping(true)
    const onOut = (e: FocusEvent) => isField(e.target) && setTyping(false)
    document.addEventListener("focusin", onIn)
    document.addEventListener("focusout", onOut)
    return () => {
      document.removeEventListener("focusin", onIn)
      document.removeEventListener("focusout", onOut)
    }
  }, [])

  return (
    <div
      className={cn(
        "fixed right-2 bottom-0 z-40 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] lg:hidden",
        typing && "translate-y-[110%]"
      )}
    >
      <div className={styles.rise}>
        {bubbleOpen && (
          <div
            role="status"
            aria-live="polite"
            className="pointer-events-none absolute right-[88%] bottom-[62px] w-[min(240px,62vw)]"
          >
            <Bubble
              state={state}
              tail="right"
              className="px-4 py-3 [&_p]:text-[16px]"
            />
          </div>
        )}
        <button
          type="button"
          onClick={() =>
            setHiddenBeat(hiddenBeat === state.beat ? null : state.beat)
          }
          aria-label={
            bubbleOpen ? "Hide the dog's message" : "Show the dog's message"
          }
          className="block h-[118px] cursor-pointer overflow-hidden rounded-t-[999px] outline-none focus-visible:ring-4 focus-visible:ring-[rgba(185,228,207,0.8)]"
        >
          <DogFigure state={state} className="h-[176px]" />
        </button>
      </div>
    </div>
  )
}

export const companionStyles = styles
