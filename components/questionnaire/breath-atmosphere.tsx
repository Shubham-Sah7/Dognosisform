"use client"

import { cn } from "@/lib/utils"

interface BreathAtmosphereProps {
  className?: string
  intense?: boolean
}

/**
 * Translates breath.dognosis.tech's multi-layered blurred breath wisps
 * into a subtle, non-distracting ambient atmosphere behind the form.
 */
export function BreathAtmosphere({
  className,
  intense = false,
}: BreathAtmosphereProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none overflow-hidden select-none",
        className
      )}
    >
      <span
        className={cn(
          "dg-breath-1 absolute -top-8 right-10 block h-44 w-56 rounded-full blur-[44px]",
          intense ? "opacity-80" : "opacity-45"
        )}
        style={{
          background:
            "radial-gradient(closest-side, rgba(255,255,255,0.9), rgba(185,228,207,0.45) 60%, rgba(185,228,207,0))",
        }}
      />
      <span
        className={cn(
          "dg-breath-2 absolute top-16 right-28 block h-40 w-40 rounded-full blur-[42px]",
          intense ? "opacity-75" : "opacity-35"
        )}
        style={{
          background:
            "radial-gradient(closest-side, rgba(120,190,163,0.48), rgba(120,190,163,0))",
        }}
      />
      <span
        className={cn(
          "dg-breath-3 absolute top-6 right-48 block h-32 w-40 rounded-full blur-[36px]",
          intense ? "opacity-70" : "opacity-30"
        )}
        style={{
          background:
            "radial-gradient(closest-side, rgba(239,229,210,0.8), rgba(239,229,210,0))",
        }}
      />
    </div>
  )
}
