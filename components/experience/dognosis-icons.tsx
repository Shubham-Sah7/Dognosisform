import * as React from "react"

import { cn } from "@/lib/utils"

/*
 * Official SVG icons aligned directly with https://www.dognosis.tech/ and
 * https://www.dognosis.tech/contact-us (clean 1.6–1.8 stroke weight).
 */

export function DognosisArrow({
  direction = "right",
  className,
}: {
  direction?: "right" | "left"
  className?: string
}) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      <path
        d={
          direction === "right" ? "M1 7h12M8 2l5 5-5 5" : "M13 7H1M6 2L1 7l5 5"
        }
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function DognosisCheck({ className }: { className?: string }) {
  return (
    <svg
      width="12"
      height="9"
      viewBox="0 0 12 9"
      fill="none"
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      <path
        d="M1 4.5 4.3 7.5 11 1"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export type DognosisIconName =
  | "user"
  | "ruler"
  | "plus-box"
  | "wind"
  | "cup"
  | "notes"
  | "family"
  | "yes"
  | "no"
  | "none"
  | "unsure"
  | "lock"
  | "leaf"
  | "droplet"
  | "heart"
  | "spark"
  | "info"

export function DognosisIcon({
  name,
  className,
}: {
  name: DognosisIconName
  className?: string
}) {
  const shared = cn("size-[17px] shrink-0", className)

  switch (name) {
    case "user":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={shared}
        >
          <circle cx="12" cy="8.5" r="3.5" />
          <path d="M5.5 19.5a6.5 6.5 0 0 1 13 0" />
        </svg>
      )
    case "ruler":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={shared}
        >
          <rect x="7" y="3" width="10" height="18" rx="2" />
          <path d="M7 8h4M7 12h3M7 16h4" />
        </svg>
      )
    case "plus-box":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={shared}
        >
          <rect x="4" y="4" width="16" height="16" rx="4" />
          <path d="M12 8v8M8 12h8" />
        </svg>
      )
    case "wind":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={shared}
        >
          <path d="M3 8h10a3 3 0 1 0-3-3" />
          <path d="M3 12h15a3 3 0 1 1-3 3" />
          <path d="M3 16h7" />
        </svg>
      )
    case "cup":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={shared}
        >
          <path d="M7 4h10l-1 6.5a4 4 0 0 1-8 0L7 4Z" />
          <path d="M12 14.5V20M8.5 20h7" />
        </svg>
      )
    case "notes":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={shared}
        >
          <path d="M5 4h11l3 3v13H5z" />
          <path d="M9 10h6M9 14h6M9 18h3" />
        </svg>
      )
    case "family":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={shared}
        >
          <circle cx="9" cy="12" r="5" />
          <circle cx="15" cy="12" r="5" />
        </svg>
      )
    case "yes":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={shared}
        >
          <circle cx="12" cy="12" r="8.5" />
          <path d="m8.5 12.2 2.4 2.4 4.8-4.8" />
        </svg>
      )
    case "no":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={shared}
        >
          <circle cx="12" cy="12" r="8.5" />
          <path d="M8.5 12h7" />
        </svg>
      )
    case "none":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={shared}
        >
          <circle cx="12" cy="12" r="8.5" />
          <path d="M8 12h8" />
        </svg>
      )
    case "unsure":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={shared}
        >
          <circle cx="12" cy="12" r="8.5" />
          <path d="M9.75 9.5a2.35 2.35 0 0 1 4.45 1.05c0 1.4-2.2 1.9-2.2 3.15" />
          <circle cx="12" cy="16.8" r="0.6" fill="currentColor" />
        </svg>
      )
    case "lock":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={shared}
        >
          <rect x="5" y="11" width="14" height="9" rx="2" />
          <path d="M8 11V8a4 4 0 0 1 8 0v3" />
        </svg>
      )
    case "leaf":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={shared}
        >
          <path d="M18.5 5.5c-6.5 0-12 3.5-12 10.5 0 1 .2 1.8.4 2.5C14 18.5 18.5 13 18.5 5.5Z" />
          <path d="M6.5 18.5 13 12" />
        </svg>
      )
    case "droplet":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={shared}
        >
          <path d="M12 4.5s5.5 6.2 5.5 10a5.5 5.5 0 1 1-11 0c0-3.8 5.5-10 5.5-10Z" />
        </svg>
      )
    case "heart":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={shared}
        >
          <path d="M3.5 12h4l2.2-4.5 4.2 9 2.3-4.5h4.3" />
        </svg>
      )
    case "spark":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={shared}
        >
          <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" />
        </svg>
      )
    case "info":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={shared}
        >
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 11.5v4.5" />
          <circle cx="12" cy="8.2" r="0.6" fill="currentColor" />
        </svg>
      )
  }
}
