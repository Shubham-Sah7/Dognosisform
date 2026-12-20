"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

/**
 * Content rises gently as it scrolls into view, matching dognosis.tech curves
 * (opacity 700ms ease-out, transform 900ms expo-out). Below-the-fold elements
 * stage only after mount so SSR content renders immediately.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  style,
  as: Tag = "div",
}: {
  children: React.ReactNode
  className?: string
  delay?: number
  style?: React.CSSProperties
  as?: "div" | "li" | "figure"
}) {
  const ref = React.useRef<HTMLElement | null>(null)

  React.useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const rect = el.getBoundingClientRect()
    if (rect.top < window.innerHeight * 0.92) return
    el.dataset.reveal = "hidden"
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            el.dataset.reveal = "shown"
            io.disconnect()
          }
        }
      },
      { rootMargin: "0px 0px -10% 0px" }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <Tag
      ref={ref as React.Ref<never>}
      style={{ transitionDelay: `${delay}ms`, ...style }}
      className={cn(
        "transition-[opacity,transform] duration-[850ms] ease-[cubic-bezier(0.16,1,0.3,1)] data-[reveal=hidden]:translate-y-6 data-[reveal=hidden]:opacity-0 motion-reduce:transition-none motion-reduce:data-[reveal=hidden]:translate-y-0 motion-reduce:data-[reveal=hidden]:opacity-100",
        className
      )}
    >
      {children}
    </Tag>
  )
}
