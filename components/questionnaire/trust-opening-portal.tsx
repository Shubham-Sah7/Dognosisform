"use client"

import * as React from "react"
import Image from "next/image"
import { ArrowRight } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { BreathAtmosphere } from "@/components/questionnaire/breath-atmosphere"
import { InteractiveDogPortrait } from "@/components/questionnaire/interactive-dog-portrait"
import { cn } from "@/lib/utils"

const HEADLINE_WORDS = [
  "Every",
  "sample",
  "is",
  "read",
  "by",
  "a",
  "nose",
  "built",
  "for",
  "this",
]

type Phase = "idle" | "arrive" | "push" | "flood" | "exit"

interface TrustOpeningPortalProps {
  open: boolean
  onFinish: () => void
}

/**
 * Trust-building welcome portal adapted directly from breath.dognosis.tech:
 * warm cream ground -> interactive breathing & pointer-tracking dog portrait ->
 * tap or scroll to zoom gently toward the nose -> deep green flood -> Page 01.
 */
export function TrustOpeningPortal({
  open,
  onFinish,
}: TrustOpeningPortalProps) {
  if (!open) return null
  return <TrustOpeningPortalSequence onFinish={onFinish} />
}

function TrustOpeningPortalSequence({ onFinish }: { onFinish: () => void }) {
  const [phase, setPhase] = React.useState<Phase>("idle")
  const [isHoveringDog, setIsHoveringDog] = React.useState(false)
  const finishedRef = React.useRef(false)
  const timersRef = React.useRef<number[]>([])

  const clearTimers = React.useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id))
    timersRef.current = []
  }, [])

  const completeNow = React.useCallback(() => {
    if (finishedRef.current) return
    finishedRef.current = true
    clearTimers()
    setPhase("exit")
    const doneId = window.setTimeout(() => {
      onFinish()
    }, 340)
    timersRef.current.push(doneId)
  }, [clearTimers, onFinish])

  const triggerPortalPush = React.useCallback(() => {
    if (finishedRef.current) return
    clearTimers()
    setPhase("push")
    const tFlood = window.setTimeout(() => setPhase("flood"), 760)
    const tExit = window.setTimeout(() => completeNow(), 1360)
    timersRef.current.push(tFlood, tExit)
  }, [clearTimers, completeNow])

  React.useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const reducedId = window.setTimeout(() => onFinish(), 0)
      return () => window.clearTimeout(reducedId)
    }

    const rafId = window.requestAnimationFrame(() => setPhase("arrive"))

    function onKeyDown(event: KeyboardEvent) {
      if (
        event.key === "Escape" ||
        event.key === "Enter" ||
        event.key === " "
      ) {
        event.preventDefault()
        completeNow()
      }
    }

    window.addEventListener("keydown", onKeyDown)
    return () => {
      window.cancelAnimationFrame(rafId)
      clearTimers()
      window.removeEventListener("keydown", onKeyDown)
    }
  }, [onFinish, clearTimers, completeNow])

  // Gentle auto-advance after 4.6s unless the user is actively interacting with the dog
  React.useEffect(() => {
    if (phase !== "arrive" || isHoveringDog) return
    const autoPushId = window.setTimeout(() => {
      triggerPortalPush()
    }, 4600)
    return () => window.clearTimeout(autoPushId)
  }, [phase, isHoveringDog, triggerPortalPush])

  const isPushing = phase === "push" || phase === "flood" || phase === "exit"
  const isFlooded = phase === "flood" || phase === "exit"
  const isExiting = phase === "exit"

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to your Dognosis pre-test questionnaire"
      onWheel={(e) => {
        if (e.deltaY > 12) triggerPortalPush()
      }}
      className={cn(
        "fixed inset-0 z-50 flex flex-col overflow-hidden bg-[#f2e9d5] transition-opacity duration-350 ease-[cubic-bezier(0.22,1,0.36,1)]",
        isExiting ? "pointer-events-none opacity-0" : "opacity-100"
      )}
    >
      {/* Top slim bar */}
      <div
        className={cn(
          "relative z-30 mx-auto flex w-full max-w-[1380px] items-center justify-between px-5 py-4 transition-opacity duration-300 sm:px-8",
          isFlooded ? "opacity-0" : "opacity-100"
        )}
      >
        <div className="flex items-center gap-3.5">
          <Image
            src="/brand/dognosis-logo.svg"
            alt="Dognosis"
            width={122}
            height={18}
            priority
            className="h-[18px] w-auto select-none sm:h-[19px]"
          />
          <Badge
            variant="secondary"
            className="hidden h-6 rounded-full border border-[rgba(10,78,70,0.12)] bg-sage-soft px-2.5 font-sans text-[11.5px] font-medium text-sniff-green sm:inline-flex"
          >
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-sniff-green/75"
            />
            Annual membership
          </Badge>
        </div>

        <button
          type="button"
          onClick={completeNow}
          className="dg-focus-ring inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[rgba(10,78,70,0.2)] bg-white/65 px-3.5 py-1.5 text-[13px] font-medium text-sniff-green backdrop-blur-xs transition-colors hover:bg-white"
        >
          <span>Skip to form</span>
          <ArrowRight aria-hidden="true" className="size-3.5" />
        </button>
      </div>

      {/* Organic drifting breath cloud layer from breath.dognosis.tech */}
      <BreathAtmosphere
        intense
        className={cn(
          "absolute inset-0 z-10 transition-opacity duration-500",
          isFlooded ? "opacity-0" : "opacity-100"
        )}
      />

      {/* Portal headline matching uploaded breath.dognosis.tech reference */}
      <div
        className={cn(
          "relative z-20 mx-auto max-w-[660px] px-6 pt-3 text-center transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:pt-6",
          isPushing ? "-translate-y-8 opacity-0" : "translate-y-0 opacity-100"
        )}
      >
        <p className="mb-3 font-mono text-[11px] font-medium tracking-[0.12em] text-sniff-green/75 uppercase">
          [ visit confirmed · preparing together ]
        </p>

        <h2 className="font-display text-[32px] leading-[1.06] font-normal tracking-[-0.025em] text-balance text-sniff-green sm:text-[48px]">
          {HEADLINE_WORDS.map((word, idx) => (
            <React.Fragment key={`${word}-${idx}`}>
              <span
                className="dg-word"
                style={{ animationDelay: `${idx * 42}ms` }}
              >
                {word}
              </span>
              {idx < HEADLINE_WORDS.length - 1 ? " " : ""}
            </React.Fragment>
          ))}
        </h2>

        <p
          className="dg-enter mt-3.5 text-[16px] text-[#5e5647] sm:text-[17px]"
          style={{ animationDelay: "360ms" }}
        >
          And confirmed by our AI.
        </p>
      </div>

      {/* Living painted dog portrait: breathing, cursor tracking, tap nose to enter */}
      <div className="relative z-20 flex min-h-0 flex-1 items-end justify-center overflow-hidden pt-4">
        <div
          style={{ transformOrigin: "47.5% 25.5%" }}
          className={cn(
            "relative h-[min(58vh,510px)] transition-all sm:h-[min(62vh,560px)]",
            phase === "idle" && "translate-y-8 opacity-0",
            phase === "arrive" &&
              "translate-y-0 scale-100 opacity-100 duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
            phase === "push" &&
              "scale-[11] opacity-95 blur-[3px] duration-1000 ease-[cubic-bezier(0.5,0,0.85,0.4)]",
            (phase === "flood" || phase === "exit") &&
              "scale-[14] opacity-0 blur-[6px] duration-500 ease-in"
          )}
        >
          <InteractiveDogPortrait
            src="/brand/mj-dogface.webp"
            alt="A trained Dognosis detection dog looking warmly forward"
            badgeText={isPushing ? undefined : "Tap to say hello & begin"}
            onDogInteract={triggerPortalPush}
            onHoverChange={setIsHoveringDog}
            className="h-full"
            sizes="(min-width: 640px) 380px, 82vw"
          />
        </div>
      </div>

      {/* Bottom interactive CTA */}
      <div
        className={cn(
          "relative z-30 pb-6 text-center transition-opacity duration-300",
          isPushing ? "pointer-events-none opacity-0" : "opacity-100"
        )}
      >
        <button
          type="button"
          onClick={triggerPortalPush}
          className="dg-focus-ring inline-flex cursor-pointer items-center gap-2 rounded-full bg-sniff-green px-5 py-2.5 text-[13.5px] font-semibold text-light-minor shadow-[0_12px_28px_-12px_rgba(10,78,70,0.55)] transition-all hover:bg-deep-green"
        >
          <span>Begin your check-in</span>
          <ArrowRight aria-hidden="true" className="size-3.5" />
        </button>
      </div>

      {/* Deep botanical green flood layer matching breath.dognosis.tech's #flood */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 z-20 transition-opacity duration-600 ease-in-out",
          isFlooded ? "opacity-100" : "opacity-0"
        )}
        style={{
          background: "linear-gradient(160deg, #0a4e46 0%, #063029 100%)",
        }}
      >
        <div className="flex h-full flex-col items-center justify-center gap-5 px-6 text-center">
          <div className="relative flex size-24 items-center justify-center rounded-full border border-whiff-mint/25 bg-deep-green/40">
            <span className="dg-breath-ring absolute -inset-3 rounded-full border border-whiff-mint/25" />
            <Image
              src="/brand/nose.png"
              alt=""
              width={72}
              height={72}
              className="size-16 rounded-full object-cover"
            />
          </div>
          <p className="font-display text-[26px] font-normal tracking-[-0.02em] text-light-minor sm:text-[32px]">
            Let&apos;s get you ready for your visit.
          </p>
        </div>
      </div>
    </div>
  )
}
