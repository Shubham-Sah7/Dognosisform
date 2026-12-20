"use client"

import * as React from "react"
import dynamic from "next/dynamic"

import { cn } from "@/lib/utils"

import styles from "../experience.module.css"
import {
  boopNose,
  hitTestDogEyes,
  hitTestDogNose,
  petDog,
  setDogHover,
  setDogPointer,
  triggerEyeSquint,
  updateDogSignals,
  useDogSignals,
} from "./signals"
import { dogBox, dogEyes, isDesktopWidth, type DogBox } from "./layout"

const DogCanvas = dynamic(() => import("./dog-canvas"), {
  ssr: false,
  loading: () => null,
})

/* CSS backdrops that mirror the 3D environment per stage (used before WebGL is ready, and as the fallback). */
const STAGE_BACKDROPS = [
  "radial-gradient(60% 55% at 25% 50%, #F7DDAE 0%, rgba(247,221,174,0) 70%), linear-gradient(180deg, #F8F2E7 0%, #E3EBDA 100%)",
  "radial-gradient(60% 55% at 25% 50%, #F6CB8C 0%, rgba(246,203,140,0) 70%), linear-gradient(180deg, #F9EFDD 0%, #EFDFBF 100%)",
  "radial-gradient(60% 55% at 25% 50%, #F2C29A 0%, rgba(242,194,154,0) 70%), linear-gradient(180deg, #F6ECDF 0%, #DCE7D7 100%)",
  "radial-gradient(60% 55% at 25% 50%, #F8DDA8 0%, rgba(248,221,168,0) 70%), linear-gradient(180deg, #F4F2E8 0%, #D3E8DD 100%)",
]

let webglSupport: boolean | null = null

/** Checked once: every probe creates a WebGL context, and browsers only allow a few at a time. */
function supportsWebGL() {
  if (webglSupport !== null) return webglSupport
  try {
    const canvas = document.createElement("canvas")
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl")
    webglSupport = Boolean(gl)
    gl?.getExtension("WEBGL_lose_context")?.loseContext()
  } catch {
    webglSupport = false
  }
  return webglSupport
}

class CanvasBoundary extends React.Component<
  { onError: () => void; children: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onError()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

type Mode = "pending" | "3d" | "fallback"

function subscribeNoop() {
  return () => {}
}

/** The dog and its environment: a fixed layer behind the conversation, with direct eye & pet interactions. */
export function DogStage({
  stage,
  onPet,
  onEyeSquint,
  onNoseBoop,
}: {
  stage: number
  onPet?: () => void
  onEyeSquint?: () => void
  onNoseBoop?: () => void
}) {
  const signals = useDogSignals()
  const webgl = React.useSyncExternalStore(
    subscribeNoop,
    supportsWebGL,
    () => true
  )
  const [failed, setFailed] = React.useState(false)
  const [ready, setReady] = React.useState(false)
  // On phones the questions scroll up over the dog; once it is fully covered,
  // pause the 3D scene until it comes back into view.
  const [covered, setCovered] = React.useState(false)
  React.useEffect(() => {
    const update = () =>
      setCovered(
        window.innerWidth < 1024 && window.scrollY > window.innerHeight * 0.55
      )
    update()
    window.addEventListener("scroll", update, { passive: true })
    window.addEventListener("resize", update)
    return () => {
      window.removeEventListener("scroll", update)
      window.removeEventListener("resize", update)
    }
  }, [])
  // Where the dog is drawn (pixels), kept in step with the page layout.
  const [box, setBox] = React.useState<DogBox | null>(null)
  React.useEffect(() => {
    const measure = () => {
      const w = window.innerWidth
      setBox(isDesktopWidth(w) ? null : dogBox(w, window.innerHeight))
    }
    measure()
    const slot = document.getElementById("dog-slot")
    const ro = slot ? new ResizeObserver(measure) : null
    if (slot) ro?.observe(slot)
    window.addEventListener("resize", measure)
    return () => {
      ro?.disconnect()
      window.removeEventListener("resize", measure)
    }
  }, [])
  const phoneStyle: React.CSSProperties | undefined = box
    ? { left: box.left, top: box.top, height: box.height, width: box.width }
    : undefined
  const [petRipple, setPetRipple] = React.useState(0)
  const [fallbackSquint, setFallbackSquint] = React.useState(false)
  const [hoverTarget, setHoverTarget] = React.useState<"dog" | "eyes" | "nose">(
    "dog"
  )
  const fallbackSquintTimer = React.useRef<number | null>(null)
  const mode: Mode = !webgl || failed ? "fallback" : ready ? "3d" : "pending"

  React.useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    const fine = window.matchMedia("(pointer: fine)")
    const sync = () =>
      updateDogSignals(signals, {
        reducedMotion: motion.matches,
        finePointer: fine.matches,
      })
    sync()
    motion.addEventListener("change", sync)
    fine.addEventListener("change", sync)

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return
      const w = window.innerWidth
      const h = window.innerHeight
      const eyes = dogEyes(w, h)
      setDogPointer(
        signals,
        (e.clientX - eyes.x) / (w * 0.5),
        (e.clientY - eyes.y) / (h * 0.6)
      )
    }
    window.addEventListener("pointermove", onMove, { passive: true })
    return () => {
      if (fallbackSquintTimer.current)
        window.clearTimeout(fallbackSquintTimer.current)
      motion.removeEventListener("change", sync)
      fine.removeEventListener("change", sync)
      window.removeEventListener("pointermove", onMove)
    }
  }, [signals])

  React.useEffect(() => {
    updateDogSignals(signals, { stage })
  }, [signals, stage])

  const onReady = React.useCallback(() => setReady(true), [])
  const onError = React.useCallback(() => setFailed(true), [])

  function triggerFallbackSquint() {
    setFallbackSquint(true)
    if (fallbackSquintTimer.current)
      window.clearTimeout(fallbackSquintTimer.current)
    fallbackSquintTimer.current = window.setTimeout(
      () => setFallbackSquint(false),
      1200
    )
  }

  function handleDogClick(e: React.MouseEvent<HTMLButtonElement>) {
    const eyeSide = hitTestDogEyes(signals, e.clientX, e.clientY)
    const rect = e.currentTarget.getBoundingClientRect()
    const relY = rect.height > 0 ? (e.clientY - rect.top) / rect.height : 1
    const isFallbackEyeZone =
      !signals.eyesScreen.ready && e.detail > 0 && relY < 0.34

    if (eyeSide !== null || isFallbackEyeZone) {
      triggerEyeSquint(signals, eyeSide ?? "both")
      triggerFallbackSquint()
      onEyeSquint?.()
      return
    }

    const isNoseHit =
      hitTestDogNose(signals, e.clientX, e.clientY) ||
      (!signals.noseScreen.ready &&
        e.detail > 0 &&
        relY >= 0.34 &&
        relY <= 0.48)
    if (isNoseHit) {
      boopNose(signals)
      setPetRipple((n) => n + 1)
      onNoseBoop?.()
      return
    }

    petDog(signals)
    setPetRipple((n) => n + 1)
    onPet?.()
  }

  function handleDogPointerMove(e: React.PointerEvent<HTMLButtonElement>) {
    if (e.pointerType !== "mouse") return
    if (hitTestDogEyes(signals, e.clientX, e.clientY) !== null) {
      setHoverTarget("eyes")
    } else if (hitTestDogNose(signals, e.clientX, e.clientY)) {
      setHoverTarget("nose")
    } else {
      setHoverTarget("dog")
    }
  }

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        {/* CSS environment: visible until the 3D scene is ready, and the permanent fallback. */}
        <div
          className={cn(
            "absolute inset-0 transition-opacity duration-1000",
            mode === "3d" && "opacity-0"
          )}
        >
          {STAGE_BACKDROPS.map((bg, i) => (
            <div
              key={i}
              className="absolute inset-0 transition-opacity duration-[1600ms] ease-out"
              style={{ backgroundImage: bg, opacity: stage === i + 1 ? 1 : 0 }}
            />
          ))}
          <div
            style={phoneStyle}
            className={cn(
              "absolute aspect-[886/1322] select-none",
              !box && "-translate-x-1/2",
              "lg:top-auto lg:bottom-[-16svh] lg:left-[25vw] lg:h-[84svh]",
              mode === "fallback" && styles.fallbackBreathe,
              petRipple > 0 && styles.fallbackPetted
            )}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- positioned like the 3D dog */}
            <img
              key={petRipple > 0 ? `pet-${petRipple}` : "still"}
              src="/brand/dog-relief.webp"
              alt=""
              className="h-full w-full object-contain"
            />
            {fallbackSquint && (
              <svg
                viewBox="0 0 100 150"
                className={cn(
                  "pointer-events-none absolute inset-0 h-full w-full",
                  styles.fallbackSquint
                )}
              >
                <path
                  d="M25.5 22.5 Q29.5 19.8 33.5 22.5"
                  fill="none"
                  stroke="#1c2718"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <path
                  d="M57 23 Q60.5 20.3 64 23"
                  fill="none"
                  stroke="#1c2718"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            )}
          </div>
        </div>

        {webgl && !failed && (
          <div
            className={cn(
              "absolute inset-0 transition-opacity duration-1000",
              mode === "3d" ? "opacity-100" : "opacity-0"
            )}
          >
            <CanvasBoundary onError={onError}>
              <DogCanvas
                signals={signals}
                onReady={onReady}
                onError={onError}
                paused={covered}
              />
            </CanvasBoundary>
          </div>
        )}
      </div>

      {/* Direct interactive hit area aligned over the dog's head, eyes, nose, and chest */}
      <button
        type="button"
        onClick={handleDogClick}
        onPointerEnter={() => {
          setDogHover(signals, true)
        }}
        onPointerMove={handleDogPointerMove}
        onPointerLeave={() => {
          setDogHover(signals, false)
          setHoverTarget("dog")
        }}
        aria-label="Say hello to your Dognosis companion"
        tabIndex={-1}
        style={
          box
            ? {
                left: box.left + box.width * 0.12,
                top: box.top,
                width: box.width * 0.62,
                height: box.height * 0.4,
              }
            : undefined
        }
        className={cn(
          "group cursor-pointer rounded-[44px] outline-none focus-visible:ring-4 focus-visible:ring-[rgba(185,228,207,0.8)]",
          box ? "absolute z-[25]" : "fixed z-[15]",
          "lg:top-auto lg:bottom-0 lg:left-[25vw] lg:h-[68svh] lg:w-[min(32vw,410px)] lg:-translate-x-1/2"
        )}
      >
        {petRipple > 0 && (
          <span
            key={petRipple}
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute block size-12 rounded-full border-2 border-[#B9E4CF]/90",
              "top-[36%] left-[47%] lg:top-[22%] lg:left-[47%]",
              styles.noseRipple
            )}
          />
        )}

        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-6 left-1/2 hidden -translate-x-1/2 items-center gap-2 rounded-full border border-[#093834]/12 bg-[#FBFDFC]/95 px-3.5 py-1.5 text-[12.5px] font-medium whitespace-nowrap text-deep-green opacity-0 shadow-[0_10px_24px_-12px_rgba(9,56,52,0.3)] backdrop-blur-sm transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:opacity-100 lg:inline-flex lg:translate-y-1"
        >
          <span className="size-1.5 rounded-full bg-pawrange" />
          {hoverTarget === "eyes"
            ? "Click eyes to squint"
            : hoverTarget === "nose"
              ? "Boop nose to sniff"
              : "Tap to say hello"}
        </span>
      </button>
    </>
  )
}
