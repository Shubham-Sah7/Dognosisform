import { cn } from "@/lib/utils"

interface BrandDividerProps {
  className?: string
  accent?: boolean
}

/**
 * Editorial hairline divider inspired by dognosis.tech's section rules,
 * replacing enclosed boxes with clean rhythm and breathing room.
 */
export function BrandDivider({ className, accent = false }: BrandDividerProps) {
  return (
    <div
      aria-hidden="true"
      className={cn("flex items-center gap-3 py-1", className)}
    >
      <span className="h-px flex-1 bg-[rgba(10,78,70,0.12)]" />
      {accent && (
        <span className="flex items-center gap-1.5">
          <span className="size-1 rounded-full bg-[rgba(10,78,70,0.28)]" />
          <span className="size-1.5 rounded-full bg-pawrange/85" />
          <span className="size-1 rounded-full bg-[rgba(10,78,70,0.28)]" />
        </span>
      )}
      <span className="h-px flex-1 bg-[rgba(10,78,70,0.12)]" />
    </div>
  )
}
