"use client"

import * as React from "react"
import Image from "next/image"

import { cn } from "@/lib/utils"

interface InteractiveDogPortraitProps {
  src: string
  alt: string
  /** Current answered count; incrementing triggers a calm acknowledgment sniff. */
  reactionCount?: number
  /** Optional floating pill label shown beside the snout (dognosis.tech motif). */
  badgeText?: string
  /** Optional handler when user clicks/taps the dog directly. */
  onDogInteract?: () => void
  onHoverChange?: (hovering: boolean) => void
  className?: string
  imageClassName?: string
  sizes?: string
  showNoseGuide?: boolean
}

/**
 * Living painted Dognosis dog portrait:
 * - Subtle organic resting breath cycle
 * - Smooth cursor/pointer head-tilt & lean tracking around the shoulders
 * - Interactive nose scent ripples and gentle sniff nudge on click or progress
 */
export function InteractiveDogPortrait({
  src,
  alt,
  reactionCount = 0,
  badgeText,
  onDogInteract,
  onHoverChange,
  className,
  imageClassName,
  sizes = "(min-width: 1024px) 380px, 260px",
  showNoseGuide = true,
}: InteractiveDogPortraitProps) {
  const containerRef = React.useRef<HTMLDivElement | null>(null)
  const prevReactionRef = React.useRef(reactionCount)

  const [tilt, setTilt] = React.useState({ x: 0, y: 0, deg: 0 })
  const [isHovered, setIsHovered] = React.useState(false)
  const [sniffBurstId, setSniffBurstId] = React.useState(0)

  const triggerSniff = React.useCallback(() => {
    setSniffBurstId((id) => id + 1)
  }, [])

  // React gently whenever the member answers a question
  React.useEffect(() => {
    if (reactionCount > prevReactionRef.current) {
      const id = window.requestAnimationFrame(() => triggerSniff())
      prevReactionRef.current = reactionCount
      return () => window.cancelAnimationFrame(id)
    }
    prevReactionRef.current = reactionCount
  }, [reactionCount, triggerSniff])

  // Subtle global pointer tracking so the dog stays quietly attentive
  React.useEffect(() => {
    if (typeof window === "undefined") return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    if (!window.matchMedia("(hover: hover)").matches) return

    let raf = 0
    function onPointerMove(e: PointerEvent) {
      const el = containerRef.current
      if (!el) return
      if (raf) window.cancelAnimationFrame(raf)
      raf = window.requestAnimationFrame(() => {
        const rect = el.getBoundingClientRect()
        const cx = rect.left + rect.width * 0.475
        const cy = rect.top + rect.height * 0.255
        const nx = Math.max(-1, Math.min(1, (e.clientX - cx) / 520))
        const ny = Math.max(-1, Math.min(1, (e.clientY - cy) / 480))
        setTilt({
          x: Number((nx * 6).toFixed(2)),
          y: Number((ny * 4).toFixed(2)),
          deg: Number((nx * 1.9).toFixed(2)),
        })
      })
    }

    window.addEventListener("pointermove", onPointerMove, { passive: true })
    return () => {
      if (raf) window.cancelAnimationFrame(raf)
      window.removeEventListener("pointermove", onPointerMove)
    }
  }, [])

  function handleClick() {
    triggerSniff()
    onDogInteract?.()
  }

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative mx-auto aspect-[639/954] max-h-full max-w-full select-none",
        className
      )}
    >
      <button
        type="button"
        onClick={handleClick}
        onMouseEnter={() => {
          setIsHovered(true)
          onHoverChange?.(true)
          triggerSniff()
        }}
        onMouseLeave={() => {
          setIsHovered(false)
          onHoverChange?.(false)
        }}
        aria-label={badgeText ? `${alt}. ${badgeText}` : alt}
        className="dg-focus-ring group relative block size-full cursor-pointer rounded-2xl text-left outline-none"
      >
        {/* Pointer-responsive head/shoulder tilt layer */}
        <div
          style={{
            transform: `translate3d(${tilt.x}px, ${tilt.y}px, 0) rotate(${tilt.deg}deg)`,
            transformOrigin: "50% 72%",
          }}
          className="relative size-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transform-none motion-reduce:transition-none"
        >
          {/* Resting organic breathing & click sniff nudge */}
          <div
            key={sniffBurstId > 0 ? `sniff-${sniffBurstId}` : "rest"}
            className={cn(
              "relative size-full",
              sniffBurstId > 0 ? "dg-sniff-nudge" : ""
            )}
          >
            <div className="dg-dog-breathe relative size-full">
              <Image
                src={src}
                alt={alt}
                fill
                priority
                sizes={sizes}
                className={cn(
                  "object-contain object-bottom transition-[filter] duration-300 group-hover:brightness-[1.03]",
                  imageClassName
                )}
              />

              {/* Nose hotspot & scent-ripple anchor calibrated at 47.5% 25.5% */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-[25.5%] left-[47.5%]"
              >
                {/* Gentle baseline presence ring around the nose */}
                {showNoseGuide && (
                  <span
                    className={cn(
                      "absolute top-0 left-0 block size-7 -translate-x-1/2 -translate-y-1/2 rounded-full border transition-all duration-300",
                      isHovered
                        ? "scale-115 border-pawrange/70 bg-pawrange/15"
                        : "scale-100 border-whiff-mint/55 bg-whiff-mint/10"
                    )}
                  />
                )}

                {/* Expanding mint & amber scent ripples on sniff/hover/answer */}
                {sniffBurstId > 0 && (
                  <React.Fragment key={sniffBurstId}>
                    <span
                      className="dg-sniff-ripple absolute top-0 left-0 block size-12 rounded-full border-2 border-whiff-mint/85"
                      style={{
                        background:
                          "radial-gradient(closest-side, rgba(185,228,207,0.35), rgba(185,228,207,0))",
                      }}
                    />
                    <span
                      className="dg-sniff-ripple absolute top-0 left-0 block size-9 rounded-full border border-pawrange/75"
                      style={{ animationDelay: "140ms" }}
                    />
                  </React.Fragment>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Floating Dognosis callout pill beside the snout (inspired by dognosis.tech) */}
        {badgeText && (
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute top-[24%] left-[57%] z-20 hidden items-center gap-2 rounded-full border border-[rgba(10,78,70,0.12)] bg-white/95 py-1 pr-3 pl-1.5 text-[11.5px] font-medium whitespace-nowrap text-deep-green shadow-[0_8px_20px_-8px_rgba(9,56,52,0.35)] backdrop-blur-xs transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:inline-flex",
              isHovered || sniffBurstId > 0
                ? "translate-x-0 opacity-100"
                : "translate-x-1 opacity-90"
            )}
          >
            <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-pawrange text-white">
              <span className="size-1.5 rounded-full bg-white" />
            </span>
            <span>{badgeText}</span>
          </span>
        )}
      </button>
    </div>
  )
}
