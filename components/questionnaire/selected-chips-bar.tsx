"use client"

import { X } from "lucide-react"

interface SelectedChipsBarProps<T extends string> {
  items: readonly T[]
  onRemove: (item: T) => void
}

/**
 * Interactive removable chip summary bar for multi-select questions.
 */
export function SelectedChipsBar<T extends string>({
  items,
  onRemove,
}: SelectedChipsBarProps<T>) {
  if (items.length === 0) return null

  return (
    <div className="dg-enter flex flex-wrap items-center gap-1.5 rounded-xl border border-[rgba(10,78,70,0.1)] bg-fur-minor/65 px-3 py-2.5">
      <span className="mr-1 font-mono text-[10.5px] tracking-[0.08em] text-muted-foreground uppercase">
        Selected:
      </span>
      {items.map((item) => (
        <button
          key={item}
          type="button"
          onClick={() => onRemove(item)}
          aria-label={`Remove ${item}`}
          className="dg-focus-ring inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[rgba(10,78,70,0.18)] bg-white px-2.5 py-1 text-[12px] font-medium text-sniff-green transition-colors hover:bg-sage-soft active:scale-95"
        >
          <span className="max-w-[230px] truncate">{item}</span>
          <X aria-hidden="true" className="size-3 shrink-0 opacity-70" />
        </button>
      ))}
    </div>
  )
}
