"use client"

import * as React from "react"
import Image from "next/image"

import { cn } from "@/lib/utils"

import styles from "./case-study.module.css"

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  )
}

/**
 * Sticky top header with a continuous scroll-progress hairline and active
 * section tracking across the case study bands.
 */
export function CaseStudyHeader({
  nav,
  cta,
}: {
  nav: readonly (readonly [string, string])[]
  cta: React.ReactNode
}) {
  const [progress, setProgress] = React.useState(0)
  const [activeId, setActiveId] = React.useState<string>(nav[0]?.[0] ?? "")

  React.useEffect(() => {
    let raf = 0
    const measure = () => {
      raf = 0
      const doc = document.documentElement
      const max = Math.max(1, doc.scrollHeight - window.innerHeight)
      setProgress(Math.min(1, Math.max(0, window.scrollY / max)))

      // Determine which section currently leads near the upper third.
      const triggerY = window.innerHeight * 0.34
      let current = nav[0]?.[0] ?? ""
      for (const [id] of nav) {
        const section = document.getElementById(id)
        if (!section) continue
        if (section.getBoundingClientRect().top <= triggerY) {
          current = id
        }
      }
      setActiveId(current)
    }

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(measure)
    }

    measure()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll, { passive: true })
    return () => {
      if (raf) window.cancelAnimationFrame(raf)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [nav])

  return (
    <header className="sticky top-0 z-30 border-b border-[rgba(20,23,22,0.06)] bg-[#F5F7F6]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-[1320px] items-center justify-between gap-4 px-5 sm:px-10">
        <Image
          src="/brand/dognosis-logo.svg"
          alt="Dognosis"
          width={132}
          height={28}
          className="h-[22px] w-auto sm:h-6"
          style={{ width: "auto" }}
        />
        <nav aria-label="Sections" className="hidden lg:block">
          <ul className="flex gap-1 text-[14px] font-medium">
            {nav.map(([id, label]) => {
              const active = activeId === id
              return (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    aria-current={active ? "location" : undefined}
                    className={cn(
                      "inline-flex min-h-11 items-center rounded-full px-3.5 transition-colors duration-200 focus-visible:ring-4 focus-visible:ring-[rgba(185,228,207,0.85)] focus-visible:outline-none",
                      active
                        ? "bg-[#E4F3EC] font-semibold text-deep-green"
                        : "text-[#4f5751] hover:bg-[#ECEFED] hover:text-deep-green"
                    )}
                  >
                    {label}
                  </a>
                </li>
              )
            })}
          </ul>
        </nav>
        {cta}
      </div>
      <nav aria-label="Sections" className="px-3 pb-2 lg:hidden">
        <ul className="flex [scrollbar-width:none] gap-1 overflow-x-auto text-[13.5px] font-medium">
          {nav.map(([id, label]) => {
            const active = activeId === id
            return (
              <li key={id} className="shrink-0">
                <a
                  href={`#${id}`}
                  aria-current={active ? "location" : undefined}
                  className={cn(
                    "inline-flex min-h-11 items-center rounded-full px-3 transition-colors",
                    active
                      ? "bg-[#E4F3EC] font-semibold text-deep-green"
                      : "text-[#4f5751] hover:bg-[#ECEFED]"
                  )}
                >
                  {label}
                </a>
              </li>
            )
          })}
        </ul>
      </nav>
      <div
        aria-hidden="true"
        className="h-[2px] w-full origin-left bg-pawrange transition-transform duration-100 ease-out motion-reduce:transition-none"
        style={{ transform: `scaleX(${progress})` }}
      />
    </header>
  )
}

/**
 * Curtain-wipe reveal for photography and product screenshots, echoing
 * dognosis.tech's `[data-reveal="picture"]`: frame unfolds upward over 1.15s
 * while the inner image settles from 1.08x down to 1x.
 */
export function PictureReveal({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  const ref = React.useRef<HTMLDivElement | null>(null)

  React.useEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion()) return
    const rect = el.getBoundingClientRect()
    if (rect.top < window.innerHeight * 0.94) return

    el.dataset.picture = "hidden"
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            el.dataset.picture = "shown"
            io.disconnect()
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px" }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div ref={ref} className={cn(styles.pictureFrame, className)}>
      <div className={styles.pictureInner}>{children}</div>
    </div>
  )
}

/**
 * Orange underline sweep inspired by dognosis.tech `.rv-sweep`.
 */
export function SweepUnderline({ children }: { children: React.ReactNode }) {
  const ref = React.useRef<HTMLSpanElement | null>(null)

  React.useEffect(() => {
    const el = ref.current
    if (!el) return
    if (prefersReducedMotion()) {
      el.dataset.shown = "true"
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            el.dataset.shown = "true"
            io.disconnect()
          }
        }
      },
      { threshold: 0.35 }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <span ref={ref} className={styles.sweep}>
      {children}
    </span>
  )
}

/**
 * Cubic ease-out count-up animation for metrics (`1 - (1 - p)^3` over 1.3s),
 * matching dognosis.tech `[data-count]`.
 */
export function CountUp({
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
}: {
  value: number
  decimals?: number
  prefix?: string
  suffix?: string
}) {
  const ref = React.useRef<HTMLSpanElement | null>(null)
  const [display, setDisplay] = React.useState(value.toFixed(decimals))

  React.useEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion()) {
      setDisplay(value.toFixed(decimals))
      return
    }

    let raf = 0
    const startAnim = () => {
      const t0 = performance.now()
      const duration = 1250
      const tick = (now: number) => {
        const p = Math.min(1, (now - t0) / duration)
        const eased = 1 - Math.pow(1 - p, 3)
        setDisplay((value * eased).toFixed(decimals))
        if (p < 1) {
          raf = window.requestAnimationFrame(tick)
        } else {
          setDisplay(value.toFixed(decimals))
        }
      }
      setDisplay((0).toFixed(decimals))
      raf = window.requestAnimationFrame(tick)
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            io.disconnect()
            startAnim()
          }
        }
      },
      { threshold: 0.4 }
    )
    io.observe(el)
    return () => {
      io.disconnect()
      if (raf) window.cancelAnimationFrame(raf)
    }
  }, [value, decimals])

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {display}
      {suffix}
    </span>
  )
}

const SCENT_MOTES = [
  {
    top: "58%",
    left: "66%",
    color: "#B9E4CF",
    size: 8,
    dur: "3.8s",
    delay: "0s",
  },
  {
    top: "52%",
    left: "72%",
    color: "#FFAE32",
    size: 6,
    dur: "4.4s",
    delay: "0.7s",
  },
  {
    top: "63%",
    left: "62%",
    color: "#B9E4CF",
    size: 7,
    dur: "4.1s",
    delay: "1.4s",
  },
  {
    top: "49%",
    left: "68%",
    color: "#FF7B00",
    size: 5,
    dur: "3.9s",
    delay: "2.1s",
  },
  {
    top: "60%",
    left: "76%",
    color: "#DCE9DF",
    size: 6,
    dur: "4.6s",
    delay: "2.8s",
  },
]

/**
 * Adds subtle drifting scent particles matching dognosis.tech's VOC puff motif
 * over the scent-trail screenshot.
 */
export function ScentShowcase({
  src,
  alt,
  caption,
}: {
  src: string
  alt: string
  caption: string
}) {
  return (
    <figure>
      <PictureReveal>
        <div
          className="group/m relative overflow-hidden rounded-[22px] bg-[#ECEFED]"
          style={{ aspectRatio: "1800 / 1120" }}
        >
          <Image
            src={src}
            alt={alt}
            fill
            sizes="(min-width: 1024px) 600px, 100vw"
            className="object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/m:scale-[1.03] motion-reduce:group-hover/m:scale-100"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
          >
            {SCENT_MOTES.map((m, idx) => (
              <span
                key={idx}
                className={cn(
                  "absolute rounded-full shadow-[0_0_12px_rgba(255,255,255,0.45)]",
                  styles.mote
                )}
                style={
                  {
                    top: m.top,
                    left: m.left,
                    width: m.size,
                    height: m.size,
                    background: m.color,
                    "--dur": m.dur,
                    "--delay": m.delay,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
        </div>
      </PictureReveal>
      <figcaption className="mt-3 text-[13.5px] text-[#5b605a]">
        {caption}
      </figcaption>
    </figure>
  )
}

const TRAIL_STATES = [
  {
    id: "start",
    label: "Start",
    fill: 12,
    src: "/case-study/trail-start.webp",
    caption: "Start of the walk with the three stage markers ahead",
  },
  {
    id: "mid",
    label: "Stage 2",
    fill: 58,
    src: "/case-study/trail-mid.webp",
    caption: "Stage 2 in progress with completed green prints behind",
  },
  {
    id: "done",
    label: "Done",
    fill: 100,
    src: "/case-study/trail-done.webp",
    caption: "Completed trail with the home icon lit at the end",
  },
] as const

/**
 * Interactive 3-state tab switcher inspired by dognosis.tech's `[data-rt]`
 * report range widget and `[data-fill]` bar.
 */
export function TrailSwitcher() {
  const [selected, setSelected] = React.useState(0)
  const active = TRAIL_STATES[selected]

  return (
    <div className="space-y-4">
      <div
        role="tablist"
        aria-label="Trail progress states"
        className="inline-flex flex-wrap gap-1.5 rounded-full bg-[#FBFDFC] p-1.5"
      >
        {TRAIL_STATES.map((item, idx) => {
          const isSelected = idx === selected
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setSelected(idx)}
              className={cn(
                "min-h-11 cursor-pointer rounded-full px-4 text-[13.5px] font-semibold transition-colors duration-200 focus-visible:ring-4 focus-visible:ring-[rgba(185,228,207,0.85)] focus-visible:outline-none",
                isSelected
                  ? "bg-sniff-green text-white"
                  : "text-[#4f5751] hover:bg-[#ECEFED] hover:text-deep-green"
              )}
            >
              {item.label}
            </button>
          )
        })}
      </div>

      <figure className="rounded-[22px] bg-[#FBFDFC] p-4 sm:p-5">
        <div className="relative aspect-[1196/172] overflow-hidden">
          {TRAIL_STATES.map((item, idx) => (
            <Image
              key={item.id}
              src={item.src}
              alt={item.caption}
              fill
              sizes="(min-width: 1024px) 600px, 100vw"
              className={cn(
                "object-contain transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                idx === selected ? "opacity-100" : "opacity-0"
              )}
            />
          ))}
        </div>

        <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[#ECEFED]">
          <div
            className="h-full rounded-full bg-sniff-green transition-[width] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
            style={{ width: `${active.fill}%` }}
          />
        </div>

        <figcaption className="mt-3 text-[13.5px] text-[#5b605a]">
          {active.caption}
        </figcaption>
      </figure>
    </div>
  )
}

/**
 * Animated 0 to 5 anxiety meter inspired by dognosis.tech's `[data-fill]`
 * and `[data-rt]` range bar.
 */
export function AnxietyMeter({
  average,
  target,
}: {
  average: number | null
  target: number
}) {
  const ref = React.useRef<HTMLDivElement | null>(null)
  const [entered, setEntered] = React.useState(false)

  React.useEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion()) {
      setEntered(true)
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setEntered(true)
            io.disconnect()
          }
        }
      },
      { threshold: 0.4 }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const targetLeft = (target / 5) * 100
  const markerLeft =
    average === null ? 0 : Math.min(100, Math.max(4, (average / 5) * 100))

  return (
    <div ref={ref} className="mt-6">
      <div className="flex items-center justify-between text-[12px] text-white/65">
        <span>0 (calm)</span>
        <span>Target &lt; {target}</span>
        <span>5</span>
      </div>
      <div className="relative mt-2 h-2.5 w-full rounded-full bg-white/15">
        <div
          className="h-full rounded-full bg-[#B9E4CF] transition-[width] duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
          style={{ width: entered ? `${targetLeft}%` : "0%" }}
        />
        <span
          aria-hidden="true"
          className="absolute top-[-3px] h-4 w-[2px] rounded-full bg-pawrange"
          style={{ left: `${targetLeft}%` }}
        />
        {average !== null && (
          <span
            aria-hidden="true"
            className="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-deep-green bg-white shadow transition-[left,opacity] duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
            style={{
              left: entered ? `${markerLeft}%` : "0%",
              opacity: entered ? 1 : 0,
            }}
          />
        )}
      </div>
    </div>
  )
}

/**
 * Closing nose motif with concentric warm pulse rings and gentle float,
 * inspired by the climax of dognosis.tech's breath story.
 */
export function PulsingNose() {
  return (
    <div className="relative mx-auto flex size-[230px] items-center justify-center sm:size-[290px]">
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-3 rounded-full border border-[#B9E4CF]/40",
          styles.ring
        )}
      />
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-3 rounded-full border border-[#FF7B00]/35",
          styles.ring,
          styles.ringDelay1
        )}
      />
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-3 rounded-full border border-[#B9E4CF]/30",
          styles.ring,
          styles.ringDelay2
        )}
      />
      <Image
        src="/brand/nose.png"
        alt=""
        width={273}
        height={273}
        className={cn(
          "relative size-[186px] rounded-full sm:size-[236px]",
          styles.noseFloat
        )}
      />
    </div>
  )
}
