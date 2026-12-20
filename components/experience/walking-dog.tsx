"use client"

import * as React from "react"
import Image from "next/image"

import { cn } from "@/lib/utils"

import styles from "./experience.module.css"

/*
 * The journey timeline: a trail of paw prints leading home.
 *
 * The painted dog's head (cut out, no frame) travels along the trail. Every
 * answer moves it forward with a little sniffing wiggle, leaving green paw
 * prints behind; the prints ahead stay faint. The home visit waits at the end,
 * and its door lights up warm orange when everything is done. Small on
 * purpose, so the questions keep the attention.
 */

const HEAD_W = 32
const HEAD_H = Math.round((HEAD_W * 79) / 120)
const HOUSE_W = 34
const SPEED = 150 // px per second

// Two alternating paw prints per tile, like real footsteps.
function pawTrail(color: string) {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='26' height='12' viewBox='0 0 26 12'><g fill='${color}'><ellipse cx='5' cy='9' rx='2.1' ry='1.8'/><circle cx='2.7' cy='6' r='0.9'/><circle cx='5' cy='5.3' r='0.9'/><circle cx='7.3' cy='6' r='0.9'/><ellipse cx='18' cy='6' rx='2.1' ry='1.8'/><circle cx='15.7' cy='3' r='0.9'/><circle cx='18' cy='2.3' r='0.9'/><circle cx='20.3' cy='3' r='0.9'/></g></svg>`
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}

const TRAIL_DONE = pawTrail("#0A4E46")
const TRAIL_AHEAD = pawTrail("#B9AD95")

export function WalkingDog({
  progress,
  complete,
}: {
  progress: number
  complete: boolean
}) {
  const trackRef = React.useRef<HTMLDivElement>(null)
  const markerRef = React.useRef<HTMLDivElement>(null)
  const headRef = React.useRef<HTMLDivElement>(null)
  const doneRef = React.useRef<HTMLDivElement>(null)
  const target = React.useRef(progress)
  const [arrivals, setArrivals] = React.useState(0)

  React.useEffect(() => {
    target.current = progress
  }, [progress])

  React.useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")
    let raf = 0
    let last = performance.now()
    let x = -1
    let wasMoving = false

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      const t = now / 1000
      const track = trackRef.current
      if (!track) return
      const trail = track.clientWidth - HOUSE_W - 8
      const p = Math.max(0, Math.min(1, target.current))
      // At the end the dog arrives at the door of the house.
      const goal =
        p >= 1
          ? trail - HEAD_W * 0.55
          : Math.max(0, Math.min(trail - HEAD_W, p * trail - HEAD_W / 2))

      if (x < 0 || reduced.matches) x = goal
      const diff = goal - x
      const step =
        Math.sign(diff) *
        Math.min(
          Math.abs(diff),
          Math.max(SPEED * dt, Math.abs(diff) * (1 - Math.exp(-dt * 6)))
        )
      x += step
      const moving = Math.abs(diff) > 0.6
      if (wasMoving && !moving) setArrivals((n) => n + 1)
      wasMoving = moving

      if (markerRef.current)
        markerRef.current.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`
      if (doneRef.current)
        doneRef.current.style.width = `${Math.max(0, x + HEAD_W * 0.3).toFixed(1)}px`
      if (headRef.current) {
        // Nose down and sniffing side to side while travelling; calm and upright at rest.
        const rot = reduced.matches
          ? 0
          : moving
            ? Math.sin(t * 20) * 6
            : Math.sin(t * 1.2) * 1.5
        const bob = reduced.matches
          ? 0
          : moving
            ? Math.abs(Math.sin(t * 10)) * -2.5 + 1
            : Math.sin(t * 2) * 0.4
        headRef.current.style.transform = `translateY(${bob.toFixed(2)}px) rotate(${rot.toFixed(2)}deg)`
      }
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <div
      ref={trackRef}
      aria-hidden="true"
      className="pointer-events-none relative w-full select-none"
      style={{ height: HEAD_H + 16 }}
    >
      {/* Trail ahead (faint) and behind (green paw prints) */}
      <div
        className="absolute bottom-0 left-0 h-3 opacity-60"
        style={{
          right: HOUSE_W + 8,
          backgroundImage: TRAIL_AHEAD,
          backgroundRepeat: "repeat-x",
        }}
      />
      <div
        ref={doneRef}
        className="absolute bottom-0 left-0 h-3 w-0 opacity-80"
        style={{ backgroundImage: TRAIL_DONE, backgroundRepeat: "repeat-x" }}
      />
      {/* Stage stones */}
      {[1 / 3, 2 / 3].map((f) => (
        <span
          key={f}
          className="absolute bottom-[3px] size-1.5 rounded-full bg-[#C9BBA0] ring-2 ring-[#FDFAF4]"
          style={{ left: `calc(${f} * (100% - ${HOUSE_W + 8}px) - 3px)` }}
        />
      ))}

      {/* Home, where the visit happens: a small cottage in brand colours */}
      <svg
        viewBox="0 0 34 30"
        className="absolute right-0 bottom-0 overflow-visible"
        style={{ width: HOUSE_W, height: 30 }}
      >
        {complete && (
          <circle
            cx="16"
            cy="18"
            r="14"
            fill="#FFAE32"
            className={styles.homeGlow}
          />
        )}
        <ellipse
          cx="17"
          cy="28.6"
          rx="15"
          ry="1.4"
          fill="#093834"
          opacity="0.12"
        />
        {/* Chimney */}
        <rect x="21.5" y="5" width="3.6" height="7" rx="0.8" fill="#0A4E46" />
        {/* Walls */}
        <rect x="6" y="13" width="20" height="15" rx="1.6" fill="#EFE5D2" />
        <rect x="6" y="25.6" width="20" height="2.4" rx="1" fill="#E2D4B9" />
        {/* Roof with soft eaves */}
        <path
          d="M3.2 14.6 L16 4 L28.8 14.6"
          fill="#093834"
          stroke="#093834"
          strokeWidth="2.4"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <path d="M9 13 L16 7.4 L23 13 Z" fill="#0A4E46" />
        {/* Window and arched door light up when the journey is complete */}
        <rect
          x="8.6"
          y="16.6"
          width="4"
          height="4"
          rx="0.8"
          fill={complete ? "#FFAE32" : "#B9E4CF"}
          className="transition-colors duration-700"
        />
        <path
          d="M14 28 V21.6 a2.6 2.6 0 0 1 5.2 0 V28 Z"
          fill={complete ? "#FF7B00" : "#0A4E46"}
          className="transition-colors duration-700"
        />
        <circle cx="17.9" cy="24.8" r="0.55" fill="#EFE5D2" />
        {/* Shrub */}
        <circle cx="28.6" cy="25.6" r="2.8" fill="#4FA88A" />
        <circle cx="31.4" cy="26.8" r="1.9" fill="#0A4E46" opacity="0.85" />
      </svg>

      {/* The dog's head */}
      <div
        ref={markerRef}
        className="absolute bottom-[10px] left-0 will-change-transform"
        style={{ width: HEAD_W, height: HEAD_H }}
      >
        <span
          key={arrivals}
          className={cn(
            "absolute -bottom-1 left-1/2 h-2 w-9 -translate-x-1/2 rounded-full",
            styles.markerPulse,
            complete ? "bg-pawrange/50" : "bg-[#B9E4CF]"
          )}
        />
        <div
          ref={headRef}
          className="relative size-full origin-bottom drop-shadow-[0_4px_5px_rgba(9,56,52,0.25)]"
        >
          <Image
            src="/brand/dog-head.webp"
            alt=""
            width={HEAD_W}
            height={HEAD_H}
            className="size-full object-contain"
          />
        </div>
      </div>
    </div>
  )
}
