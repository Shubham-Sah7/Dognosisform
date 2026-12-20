"use client"

import * as React from "react"
import Image from "next/image"
import { ArrowRight, Check, Leaf } from "lucide-react"

import { cn } from "@/lib/utils"

import companion from "./companion.module.css"

/* -------------------------------------------------------------------------- */
/* Palette for the warm "golden hour" redesign                                */
/* -------------------------------------------------------------------------- */
/*
 * Kept local so this redesign never changes the shared questionnaire theme.
 *   cream     #F9F3E8  page ground
 *   paper     #FDFAF4  card / input surface
 *   line      #E7DECE  hairlines and resting borders
 *   sand      #F3E9D7  chips and toggles
 *   sage      #DEE6CF  portrait blobs
 *   sageTint  #EEF2E5  selected surfaces and the privacy pill
 */

export const STEPS = ["About you", "Health history", "Medical history"] as const

/* -------------------------------------------------------------------------- */
/* Step indicator                                                             */
/* -------------------------------------------------------------------------- */

export function StepIndicator({ current }: { current: 1 | 2 | 3 }) {
  return (
    <nav aria-label="Questionnaire progress" className="w-full max-w-[470px]">
      <ol className="grid grid-cols-3">
        {STEPS.map((label, index) => {
          const step = index + 1
          const isDone = step < current
          const isCurrent = step === current
          return (
            <li
              key={label}
              aria-current={isCurrent ? "step" : undefined}
              className="relative flex flex-col items-center gap-2 text-center"
            >
              {/* Connector to the next step */}
              {index < STEPS.length - 1 && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute top-[10px] left-[calc(50%+14px)] h-px w-[calc(100%-28px)]",
                    isDone ? "bg-sniff-green" : "bg-[rgba(10,78,70,0.28)]"
                  )}
                />
              )}
              <span
                aria-hidden="true"
                className={cn(
                  "relative z-10 flex size-[21px] items-center justify-center rounded-full border-[1.5px] transition-colors duration-300",
                  isDone && "border-sniff-green bg-sniff-green text-white",
                  isCurrent &&
                    "border-sniff-green bg-sniff-green ring-4 ring-[rgba(10,78,70,0.12)]",
                  !isDone &&
                    !isCurrent &&
                    "border-[rgba(10,78,70,0.55)] bg-[#F9F3E8]"
                )}
              >
                {isDone && <Check className="size-3 stroke-[3]" />}
              </span>
              <span
                className={cn(
                  "text-[12.5px] leading-tight sm:text-[14px]",
                  isCurrent
                    ? "font-semibold text-deep-green"
                    : "font-medium text-[#4b514c]"
                )}
              >
                {label}
                <span className="sr-only">
                  {isDone ? " (completed)" : isCurrent ? " (current step)" : ""}
                </span>
              </span>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

export function MembershipPill() {
  return (
    <span className="inline-flex h-9 shrink-0 items-center gap-2 rounded-full bg-[#F1E8D6] px-3.5 text-[13px] font-medium text-deep-green sm:h-10 sm:px-4 sm:text-[14px]">
      <Leaf
        aria-hidden="true"
        className="size-4 fill-[#5d8a4e]/80 text-[#3f6b3a]"
      />
      Annual membership
    </span>
  )
}

export function Logo({ className }: { className?: string }) {
  return (
    <Image
      src="/brand/dognosis-logo.svg"
      alt="Dognosis"
      width={150}
      height={22}
      priority
      className={cn("h-[20px] w-auto select-none sm:h-[24px]", className)}
    />
  )
}

/* -------------------------------------------------------------------------- */
/* Side visual with an organic, wave-cut edge                                 */
/* -------------------------------------------------------------------------- */

interface SideVisualProps {
  src: string
  alt: string
  objectPosition?: string
}

/**
 * Desktop: full-height photograph whose right edge is cut by a soft S-curve and
 * whose top dissolves into the cream page. A fine golden line echoes the cut.
 * Mobile: a short band with a gently waved lower edge.
 */
export function SideVisual({
  src,
  alt,
  objectPosition = "50% 30%",
}: SideVisualProps) {
  const clipId = React.useId().replace(/:/g, "")
  return (
    <>
      <svg width="0" height="0" aria-hidden="true" className="absolute">
        <defs>
          <clipPath id={`${clipId}-desk`} clipPathUnits="objectBoundingBox">
            <path d="M0,0 L0.9,0 C1,0.2 1,0.42 0.97,0.56 C0.94,0.72 0.86,0.82 0.78,0.9 C0.72,0.95 0.67,0.98 0.62,1 L0,1 Z" />
          </clipPath>
          <clipPath id={`${clipId}-mob`} clipPathUnits="objectBoundingBox">
            <path d="M0,0 L1,0 L1,0.78 C0.82,0.94 0.62,1 0.42,0.96 C0.26,0.93 0.12,0.86 0,0.9 Z" />
          </clipPath>
        </defs>
      </svg>

      {/* Desktop */}
      <div className="relative hidden h-full w-full lg:block">
        <div
          className="absolute inset-0 [mask-image:linear-gradient(180deg,transparent_0%,#000_20%)]"
          style={{ clipPath: `url(#${clipId}-desk)` }}
        >
          <Image
            src={src}
            alt={alt}
            fill
            priority
            sizes="40vw"
            className="animate-in object-cover duration-700 fade-in motion-reduce:animate-none"
            style={{ objectPosition }}
          />
          {/* Warm wash so the photo sits in the cream palette */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(180deg,rgba(249,243,232,0.35)_0%,rgba(249,243,232,0)_40%,rgba(193,129,60,0.08)_100%)]"
          />
        </div>

        {/* Fine golden lines tracing the cut */}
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
      </div>

      {/* Mobile */}
      <div
        className="relative h-[190px] w-full overflow-hidden sm:h-[240px] lg:hidden"
        style={{ clipPath: `url(#${clipId}-mob)` }}
      >
        <Image
          src={src}
          alt={alt}
          fill
          priority
          sizes="100vw"
          className="animate-in object-cover duration-700 fade-in motion-reduce:animate-none"
          style={{ objectPosition: "50% 22%" }}
        />
      </div>
    </>
  )
}

/* -------------------------------------------------------------------------- */
/* Footer                                                                     */
/* -------------------------------------------------------------------------- */

interface FooterProps {
  current: 1 | 2 | 3
  canContinue: boolean
  onContinue: () => void
  remainingCopy: string
  /** Gently pulses the Continue button once everything is answered. */
  pulse?: boolean
}

export function Footer({
  current,
  canContinue,
  onContinue,
  remainingCopy,
  pulse = false,
}: FooterProps) {
  return (
    <div className="flex flex-col-reverse gap-5 border-t border-[#E7DECE] pt-7 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3 text-[15px] text-[#5b605a]">
        <span aria-hidden="true" className="inline-flex items-center gap-1.5">
          {STEPS.map((label, index) => (
            <span
              key={label}
              className={cn(
                "size-2 rounded-full",
                index + 1 <= current ? "bg-sniff-green" : "bg-[#E3DBCB]"
              )}
            />
          ))}
        </span>
        <span>{remainingCopy}</span>
      </div>

      <button
        type="button"
        onClick={onContinue}
        disabled={!canContinue}
        className={cn(
          "group inline-flex h-14 w-full items-center justify-center gap-3 rounded-full px-10 text-[17px] font-semibold transition-all duration-200 outline-none sm:w-auto sm:text-[18px]",
          "focus-visible:ring-4 focus-visible:ring-[rgba(185,228,207,0.8)] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F9F3E8]",
          canContinue
            ? "cursor-pointer bg-deep-green text-white shadow-[0_16px_30px_-16px_rgba(9,56,52,0.75)] hover:bg-[#062a26] active:scale-[0.985]"
            : "cursor-not-allowed bg-[#E4DDCF] text-[#6f716b]",
          canContinue && pulse && companion.readyPulse
        )}
      >
        Continue
        <ArrowRight
          aria-hidden="true"
          className={cn(
            "size-5 transition-transform duration-200",
            canContinue && "group-hover:translate-x-1"
          )}
        />
      </button>
    </div>
  )
}
