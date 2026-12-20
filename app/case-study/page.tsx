import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"

import { cn } from "@/lib/utils"

import { Reveal } from "./reveal"
import {
  AnxietyMeter,
  CaseStudyHeader,
  CountUp,
  PictureReveal,
  PulsingNose,
  ScentShowcase,
  SweepUnderline,
  TrailSwitcher,
} from "./motion"
import { PARTICIPANTS, SCORE_BAND, TARGET } from "./results"

export const metadata: Metadata = {
  title: "Case Study | Dognosis Pre-Test Questionnaire",
  description:
    "Turning Dognosis's post-payment health questionnaire into a calm, dog-guided conversation before home sample collection.",
}

const NAV = [
  ["feedback", "Feedback"],
  ["problem", "Problem"],
  ["different", "Comparison"],
  ["thinking", "Approach"],
  ["objectives", "Goals"],
  ["flow", "Flow"],
  ["testing", "Testing"],
] as const

type Tone = "light" | "fur" | "green" | "deep"

const TONES: Record<Tone, string> = {
  light: "bg-[#F5F7F6] text-shadow-ink",
  fur: "bg-[#EFE5D2] text-shadow-ink",
  green: "bg-sniff-green text-white",
  deep: "bg-deep-green text-white",
}

const isDark = (t: Tone) => t === "green" || t === "deep"

function Eyebrow({
  children,
  dark,
  className,
}: {
  children: React.ReactNode
  dark?: boolean
  className?: string
}) {
  return (
    <p
      className={cn(
        "text-[12px] font-semibold tracking-[0.09em] uppercase",
        dark ? "text-[#B9E4CF]" : "text-sniff-green/80",
        className
      )}
    >
      {children}
    </p>
  )
}

function Band({
  id,
  tone = "light",
  grain,
  label,
  title,
  lead,
  children,
}: {
  id?: string
  tone?: Tone
  grain?: boolean
  label?: string
  title?: string
  lead?: string
  children?: React.ReactNode
}) {
  const dark = isDark(tone)
  return (
    <div className={cn("relative overflow-hidden", TONES[tone])}>
      {grain && (
        <Image
          src="/brand/grain-green.jpg"
          alt=""
          fill
          sizes="100vw"
          className="pointer-events-none object-cover opacity-35 mix-blend-screen"
        />
      )}
      <section
        id={id}
        aria-labelledby={id && title ? `${id}-title` : undefined}
        className="relative mx-auto w-full max-w-[1320px] scroll-mt-28 px-5 py-20 sm:px-10 sm:py-28"
      >
        {label && (
          <Reveal>
            <Eyebrow dark={dark}>{label}</Eyebrow>
          </Reveal>
        )}
        {title && (
          <Reveal delay={60}>
            <h2
              id={id ? `${id}-title` : undefined}
              className={cn(
                "mt-4 max-w-[18ch] font-display text-[38px] leading-[1.02] tracking-[-0.03em] text-balance sm:text-[56px] lg:text-[62px]",
                dark ? "text-white" : "text-deep-green"
              )}
            >
              {title}
            </h2>
          </Reveal>
        )}
        {lead && (
          <Reveal delay={120}>
            <p
              className={cn(
                "mt-5 max-w-[56ch] text-[17px] leading-[1.55]",
                dark ? "text-white/75" : "text-[#4f5751]"
              )}
            >
              {lead}
            </p>
          </Reveal>
        )}
        {children && <div className="mt-12 sm:mt-16">{children}</div>}
      </section>
    </div>
  )
}

function ActionArrow() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      className="size-3.5 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-[3px]"
    >
      <path
        d="M3.5 8h9m0 0L9 4.5M12.5 8 9 11.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function CtaButton({
  href,
  children,
  className,
}: {
  href: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex min-h-11 items-center justify-center gap-[10px] rounded-full bg-pawrange px-6 py-[13px] text-[15px] leading-none font-semibold text-white transition-[transform,box-shadow,background-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-px hover:bg-[#f27500] hover:shadow-[0_14px_28px_-12px_rgba(255,123,0,0.85)] focus-visible:ring-4 focus-visible:ring-[rgba(185,228,207,0.85)] focus-visible:outline-none active:translate-y-px",
        className
      )}
    >
      {children}
      <ActionArrow />
    </Link>
  )
}

function GhostButton({
  href,
  children,
}: {
  href: string
  children: React.ReactNode
}) {
  return (
    <a
      href={href}
      className="group inline-flex min-h-11 items-center justify-center gap-[10px] rounded-full border border-[rgba(10,78,70,0.35)] px-6 py-[13px] text-[15px] leading-none font-semibold text-sniff-green transition-colors duration-200 hover:border-sniff-green hover:bg-[#F1F8F5] focus-visible:ring-4 focus-visible:ring-[rgba(185,228,207,0.85)] focus-visible:outline-none"
    >
      {children}
      <ActionArrow />
    </a>
  )
}

function Media({
  src,
  alt,
  ratio,
  sizes,
  priority,
  position = "object-center",
  className,
}: {
  src: string
  alt: string
  ratio: string
  sizes: string
  priority?: boolean
  position?: string
  className?: string
}) {
  return (
    <PictureReveal className={className}>
      <div
        className="group/m relative overflow-hidden rounded-[22px] bg-[#ECEFED]"
        style={{ aspectRatio: ratio }}
      >
        <Image
          src={src}
          alt={alt}
          fill
          priority={priority}
          sizes={sizes}
          className={cn(
            "object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/m:scale-[1.03] motion-reduce:group-hover/m:scale-100",
            position
          )}
        />
      </div>
    </PictureReveal>
  )
}

/** iPhone-style body: bezel, status bar, Dynamic Island, side buttons. */
function Phone({
  src,
  alt,
  caption,
  dark,
}: {
  src: string
  alt: string
  caption?: string
  dark?: boolean
}) {
  return (
    <figure className="mx-auto w-full max-w-[280px]">
      <div className="relative">
        {/* Side buttons */}
        <span
          aria-hidden="true"
          className="absolute top-[17%] -left-[3px] h-[5%] w-[3px] rounded-l-sm bg-[#2a302d]"
        />
        <span
          aria-hidden="true"
          className="absolute top-[25%] -left-[3px] h-[8%] w-[3px] rounded-l-sm bg-[#2a302d]"
        />
        <span
          aria-hidden="true"
          className="absolute top-[35%] -left-[3px] h-[8%] w-[3px] rounded-l-sm bg-[#2a302d]"
        />
        <span
          aria-hidden="true"
          className="absolute top-[27%] -right-[3px] h-[12%] w-[3px] rounded-r-sm bg-[#2a302d]"
        />
        <div className="rounded-[46px] bg-[#161a18] p-[9px] shadow-[0_30px_60px_-30px_rgba(9,56,52,0.55),inset_0_0_0_1.5px_#3a413d]">
          <div className="relative overflow-hidden rounded-[37px] bg-[#F7F1E6]">
            {/* Status bar */}
            <div
              aria-hidden="true"
              className="relative flex h-[38px] items-center justify-between px-[22px] pt-1 text-[12px] font-semibold text-[#141716]"
            >
              <span>9:41</span>
              <span className="absolute top-[9px] left-1/2 h-[22px] w-[78px] -translate-x-1/2 rounded-full bg-black" />
              <span className="flex items-center gap-[5px]">
                <svg
                  width="16"
                  height="10"
                  viewBox="0 0 16 10"
                  fill="currentColor"
                >
                  <rect x="0" y="7" width="3" height="3" rx="0.6" />
                  <rect x="4.3" y="5" width="3" height="5" rx="0.6" />
                  <rect x="8.6" y="2.6" width="3" height="7.4" rx="0.6" />
                  <rect x="12.9" y="0" width="3" height="10" rx="0.6" />
                </svg>
                <svg
                  width="14"
                  height="10"
                  viewBox="0 0 14 10"
                  fill="currentColor"
                >
                  <path d="M7 2.2c1.9 0 3.6.7 4.9 1.9l1-1C11.4 1.6 9.3.8 7 .8S2.6 1.6 1.1 3.1l1 1C3.4 2.9 5.1 2.2 7 2.2Zm0 2.9c1.1 0 2.1.4 2.9 1.1l1-1C9.8 4.2 8.5 3.7 7 3.7s-2.8.5-3.9 1.5l1 1c.8-.7 1.8-1.1 2.9-1.1Zm0 2.9c.4 0 .8.2 1 .4L7 9.4 6 8.4c.2-.2.6-.4 1-.4Z" />
                </svg>
                <svg width="24" height="11" viewBox="0 0 24 11" fill="none">
                  <rect
                    x="0.5"
                    y="0.5"
                    width="20"
                    height="10"
                    rx="3"
                    stroke="currentColor"
                    opacity="0.45"
                  />
                  <rect
                    x="2"
                    y="2"
                    width="15"
                    height="7"
                    rx="1.8"
                    fill="currentColor"
                  />
                  <path
                    d="M22 3.8v3.4c.7-.3 1.2-1 1.2-1.7s-.5-1.4-1.2-1.7Z"
                    fill="currentColor"
                    opacity="0.5"
                  />
                </svg>
              </span>
            </div>
            <div className="relative aspect-[390/844]">
              <Image
                src={src}
                alt={alt}
                fill
                sizes="(min-width: 640px) 262px, 70vw"
                className="object-cover object-top"
              />
            </div>
            {/* Home indicator */}
            <span
              aria-hidden="true"
              className="absolute bottom-[7px] left-1/2 h-[4px] w-[36%] -translate-x-1/2 rounded-full bg-black/70"
            />
          </div>
        </div>
      </div>
      {caption && (
        <figcaption
          className={cn(
            "mt-4 text-center text-[13.5px] leading-snug",
            dark ? "text-white/70" : "text-[#5b605a]"
          )}
        >
          {caption}
        </figcaption>
      )}
    </figure>
  )
}

/** Desktop browser window: traffic lights, address bar, the full page. */
function Screen({
  src,
  alt,
  caption,
  priority,
}: {
  src: string
  alt: string
  caption?: string
  priority?: boolean
}) {
  return (
    <figure>
      <div className="overflow-hidden rounded-[14px] bg-white shadow-[0_30px_70px_-34px_rgba(9,56,52,0.5)] ring-1 ring-black/[0.08]">
        <div
          aria-hidden="true"
          className="flex h-9 items-center gap-3 bg-[#ECEDEA] px-3.5 sm:h-10"
        >
          <span className="flex gap-[7px]">
            <span className="size-[11px] rounded-full bg-[#FF5F57]" />
            <span className="size-[11px] rounded-full bg-[#FEBC2E]" />
            <span className="size-[11px] rounded-full bg-[#28C840]" />
          </span>
          <span className="mx-auto flex h-[24px] w-full max-w-[340px] items-center justify-center gap-1.5 truncate rounded-[7px] bg-white/85 px-3 text-[12px] text-[#5b605a] max-sm:hidden">
            <svg
              width="9"
              height="11"
              viewBox="0 0 9 11"
              fill="currentColor"
              className="shrink-0 opacity-70"
            >
              <path d="M4.5.6A2.7 2.7 0 0 0 1.8 3.3v1.4H1.3c-.5 0-.8.4-.8.8v4.2c0 .5.3.8.8.8h6.4c.5 0 .8-.3.8-.8V5.5c0-.4-.3-.8-.8-.8h-.5V3.3A2.7 2.7 0 0 0 4.5.6Zm-1.6 4.1V3.3a1.6 1.6 0 1 1 3.2 0v1.4H2.9Z" />
            </svg>
            dognosisform.vercel.app
          </span>
          <span className="w-[47px] max-sm:hidden" />
        </div>
        <div className="relative aspect-[1440/900] bg-[#F5F2E9]">
          <Image
            src={src}
            alt={alt}
            fill
            priority={priority}
            sizes="(min-width: 1320px) 1240px, 100vw"
            className="object-cover object-top"
          />
        </div>
      </div>
      {caption && (
        <figcaption className="mt-3 text-[13.5px] leading-snug text-[#5b605a]">
          {caption}
        </figcaption>
      )}
    </figure>
  )
}

function Point({
  title,
  children,
  dark,
}: {
  title: string
  children: React.ReactNode
  dark?: boolean
}) {
  return (
    <li>
      <p
        className={cn(
          "text-[17px] font-semibold",
          dark ? "text-white" : "text-deep-green"
        )}
      >
        {title}
      </p>
      <p
        className={cn(
          "mt-1 text-[15.5px] leading-[1.55]",
          dark ? "text-white/72" : "text-[#4f5751]"
        )}
      >
        {children}
      </p>
    </li>
  )
}

function Panel({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn("rounded-[22px] p-6 sm:p-8", className)}>{children}</div>
  )
}

const OBJECTIVES = [
  [
    "01",
    "Complete in one session",
    "Make every question clear enough that nobody gets stuck or abandons midway.",
  ],
  [
    "02",
    "Match the Dognosis brand",
    "Carry the warmth, typography, and art direction of the main site into the post-payment flow.",
  ],
  [
    "03",
    "Keep anxiety below 3 out of 5",
    "Measured afterward by asking how anxious people felt throughout the process.",
  ],
]

const COMPARISON: [string, string, string][] = [
  [
    "Structure",
    "Three separate pages with reloads in between",
    "One continuous screen where questions update in place",
  ],
  ["Pace", "All questions stacked on one screen", "One question at a time"],
  [
    "Tone",
    "Clinical field labels and required asterisks",
    "Friendly prompts introduced by the dog",
  ],
  [
    "Feedback",
    "Static inputs or red validation warnings",
    "The dog acknowledges each answer with a gentle scent animation",
  ],
  [
    "Progress",
    "Generic step counters or percentages",
    "A paw-print trail divided into three named stages",
  ],
  [
    "Uncertainty",
    "Forced choices or unclear defaults",
    "Always includes “Don’t know” and “Prefer not to say”",
  ],
  [
    "Returning later",
    "Progress lost on close",
    "Saved locally so members can pick up where they left off",
  ],
]

const IDEAS: {
  n: string
  title: string
  why: string
  how: string[]
  visual: "screens" | "scent" | "trail" | "character" | "move"
}[] = [
  {
    n: "01",
    title: "One screen instead of three separate page loads",
    why: "Page reloads reset scroll position and break focus, which adds friction when someone is already feeling tense.",
    how: [
      "Kept all three stages inside one living layout so the dog and trail never vanish.",
      "Questions transition smoothly in place rather than jumping between URLs.",
      "Short chapter pauses still separate About you, Health history, and Medical history clearly.",
    ],
    visual: "screens",
  },
  {
    n: "02",
    title: "A subtle sniff reaction on every answer",
    why: "Dognosis relies on a dog's sense of smell to screen breath samples, so the UI echoes that metaphor instead of showing a sterile checkmark.",
    how: [
      "When you select an answer, soft mint and gold particles drift from your choice toward the dog.",
      "The dog gives a brief double sniff and responds calmly before advancing.",
      "It reinforces why the team asks these questions: preparing to read your breath sample accurately.",
    ],
    visual: "scent",
  },
  {
    n: "03",
    title: "Progress as a walk home",
    why: "Percentage bars highlight how much work remains; a small path feels calmer and gives a natural sense of arrival.",
    how: [
      "The dog's icon moves forward along a paw-print trail with each completed answer.",
      "Completed prints fill in green while markers separate the three sections.",
      "Reaching the end lights up the little home icon on the far right.",
    ],
    visual: "trail",
  },
  {
    n: "04",
    title: "A calm companion",
    why: "A cartoon mascot can trivialize health questions, so the experience uses Dognosis's own painted Labrador.",
    how: [
      "Subtle breathing, blinking, and gaze tracking make the portrait feel present without distracting from the form.",
      "Tilts its head when considering an option and brightens as each stage finishes.",
      "Optional interactions like petting or tapping its nose add lightness when wanted.",
      "Never reacts clinically or comments on what a specific medical answer might mean.",
    ],
    visual: "character",
  },
  {
    n: "05",
    title: "Automatic pacing for single choices",
    why: "Removing unnecessary extra clicks helps people move through straightforward single-select questions with less hesitation.",
    how: [
      "Single-select options pause briefly for the dog's acknowledgement, then advance to the next question.",
      "Changing a selection during that beat resets the transition so nothing feels rushed.",
      "Multi-select checklists always wait for Continue, pulsing softly once ready.",
      "Keyboard navigation stays completely manual so screen-reader and keyboard users remain in full control.",
    ],
    visual: "move",
  },
]

const ITERATIONS = [
  [
    "1",
    "Editorial form",
    "Clean and calm, though still felt like filling out standard paperwork.",
  ],
  ["2", "2D companion", "Introduced warmth alongside the questions."],
  [
    "3",
    "3D painted relief",
    "Unified everything into a single-screen, one-question flow.",
  ],
  [
    "4",
    "Quieter copy",
    "Removed extra icons, cut helper text, and stripped clinical weight.",
  ],
  [
    "5",
    "Mobile layout",
    "Compact portrait beside the dog's message so choices stay visible above the fold.",
  ],
]

const TEST_FIXES = [
  [
    "Answers pushed below the fold on mobile",
    "Placed a compact head portrait beside the prompt so choices fit immediately",
  ],
  [
    "“Yes” stood out too strongly on the lump question",
    "Gave Yes and No equal visual weight side by side",
  ],
  ["Closing a tab cleared progress", "Saved responses locally for 7 days"],
  [
    "Proxy wording felt ambiguous on health questions",
    "Added clear phrasing reminding helpers to answer for the member",
  ],
  [
    "Small hit targets on compact controls",
    "Enlarged all interactive targets to at least 44px",
  ],
  [
    "Truncated stage labels at smaller widths",
    "Increased minimum label size to 13px with full stage names visible",
  ],
]

/** WhatsApp replies, cropped, with names, numbers and photos blurred. */
const REPLY_SHOTS = [
  {
    id: "Participant 1",
    src: "/case-study/fb-1.webp",
    w: 1400,
    h: 305,
    alt: "WhatsApp reply: “0, Not anxious at all. Loved the dog interactions! They made the whole experience feel more friendly and comfortable.”",
  },
  {
    id: "Participant 3",
    src: "/case-study/fb-3.webp",
    w: 1400,
    h: 609,
    alt: "WhatsApp chat: after the 0 to 5 anxiety scale is sent, the reply is “Not anxious at all”.",
  },
  {
    id: "Participant 2",
    src: "/case-study/fb-2.webp",
    w: 1400,
    h: 191,
    alt: "WhatsApp group reply: “Dog-guided?” then “Pretty cool”, with a heart reaction.",
  },
  {
    id: "Participant 4",
    src: "/case-study/fb-4.webp",
    w: 1282,
    h: 330,
    alt: "WhatsApp group reply to the questionnaire message: “cool”.",
  },
  {
    id: "Participant 5",
    src: "/case-study/fb-5.webp",
    w: 1400,
    h: 291,
    alt: "WhatsApp chat: the 0 to 5 anxiety scale, and the reply “0”.",
  },
]

const PALETTE = [
  ["Sniff green", "#0A4E46", true],
  ["Deep green", "#093834", true],
  ["Pawrange", "#FF7B00", true],
  ["Soft mint", "#B9E4CF", false],
  ["Warm sand", "#EFE5D2", false],
  ["Surface", "#F5F7F6", false],
] as const

export default function CaseStudyPage() {
  const scored = PARTICIPANTS.filter((p) => p.score !== null)
  const average = scored.length
    ? scored.reduce((sum, p) => sum + (p.score ?? 0), 0) / scored.length
    : null
  const meetsTarget = average !== null && average < TARGET
  const visibleParticipants = PARTICIPANTS.filter(
    (p) => p.score !== null || Boolean(p.quote)
  )
  const featured = [...visibleParticipants]
    .filter((p) => p.score !== null && p.quote)
    .sort((a, b) => (b.quote?.length ?? 0) - (a.quote?.length ?? 0))[0]
  const others = visibleParticipants
    .filter((p) => p !== featured)
    .sort((a, b) => Number(a.score === null) - Number(b.score === null))
  const avgText = average === null ? "–" : average.toFixed(1)

  function ideaVisual(kind: (typeof IDEAS)[number]["visual"]) {
    switch (kind) {
      case "screens":
        return (
          <div className="grid gap-3 sm:grid-cols-2">
            <Panel className="bg-[#F5F7F6]">
              <Eyebrow>Typical flow</Eyebrow>
              <ul className="mt-4 space-y-2.5">
                {[
                  "Page 1: About you",
                  "Page 2: Health history",
                  "Page 3: Medical history",
                ].map((pg, i) => (
                  <li key={pg}>
                    <div className="rounded-[12px] bg-[#ECEFED] px-4 py-3 text-[15px] font-medium text-[#646C68]">
                      {pg}
                    </div>
                    {i < 2 && (
                      <p className="py-1 text-center text-[12.5px] text-[#646C68]">
                        Full page reload
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </Panel>
            <Panel className="flex flex-col bg-sniff-green text-white">
              <Eyebrow dark>This experience</Eyebrow>
              <p className="mt-4 font-display text-[24px] leading-[1.12]">
                One continuous screen where the dog stays with you.
              </p>
              <ol className="mt-auto space-y-2.5 pt-8 text-[15px]">
                {[
                  "Getting to know you",
                  "Health history",
                  "Medical history",
                ].map((s, i) => (
                  <li key={s} className="flex items-center gap-2.5">
                    <span className="flex size-6 items-center justify-center rounded-full bg-[#B9E4CF] text-[13px] font-semibold text-deep-green">
                      {i + 1}
                    </span>
                    {s}
                  </li>
                ))}
              </ol>
            </Panel>
          </div>
        )
      case "scent":
        return (
          <ScentShowcase
            src="/case-study/scent.webp"
            alt="Mint and gold particles drifting from the selected Myself option toward the painted Labrador's nose while it responds."
            caption="The scent trail carrying an answer toward the dog"
          />
        )
      case "trail":
        return <TrailSwitcher />
      case "character":
        return (
          <Phone
            src="/case-study/m-ack.webp"
            alt="Mobile view showing the dog's portrait next to a speech bubble acknowledging an answer."
            caption="The dog responds calmly after each selection"
          />
        )
      case "move":
        return (
          <Phone
            src="/case-study/m-lump.webp"
            alt="Mobile view of the lump question presenting Yes, No, Don't know, and Prefer not to say with equal weight."
            caption="Four equal options with no alarming highlights"
          />
        )
    }
  }

  return (
    <div className="min-h-svh bg-[#F5F7F6] text-shadow-ink">
      <CaseStudyHeader
        nav={NAV}
        cta={
          <CtaButton href="/" className="px-5">
            <span className="max-sm:hidden">Try the prototype</span>
            <span className="sm:hidden">Try it</span>
          </CtaButton>
        }
      />

      <main>
        <section className="mx-auto w-full max-w-[1320px] px-5 pt-14 pb-16 sm:px-10 sm:pt-20">
          <div className="grid items-end gap-10 lg:grid-cols-[1.3fr_1fr]">
            <div>
              <Reveal>
                <Eyebrow>Post-payment questionnaire</Eyebrow>
              </Reveal>
              <Reveal delay={60}>
                <h1 className="mt-5 max-w-[15ch] font-display text-[clamp(42px,5.4vw,84px)] leading-[0.98] tracking-[-0.035em] text-balance text-deep-green">
                  A health questionnaire that feels like{" "}
                  <SweepUnderline>a walk with a friend.</SweepUnderline>
                </h1>
              </Reveal>
            </div>
            <Reveal delay={120}>
              <p className="max-w-[44ch] text-[17px] leading-[1.6] text-[#4f5751]">
                Seven personal health questions right after paying ₹12,000 for a
                breath screening appointment. We turned them into a calm,
                step-by-step conversation with the Dognosis Labrador.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <CtaButton href="/">Try the prototype</CtaButton>
                <GhostButton href="#thinking">Read the case study</GhostButton>
              </div>
              <p className="mt-6 text-[13.5px] font-medium text-[#5b605a]">
                Product design and interactive prototype
              </p>
            </Reveal>
          </div>

          <Reveal delay={160} className="mt-14">
            <div className="grid items-end gap-6 lg:grid-cols-[1fr_250px]">
              <Screen
                src="/case-study/d-welcome.webp"
                alt="Desktop view of the painted Labrador introducing the first question alongside three illustrated choices."
                priority
              />
              <Phone
                src="/case-study/m-welcome.webp"
                alt="Mobile view with the dog portrait and speech bubble above the question cards."
              />
            </div>
          </Reveal>

          <dl className="mt-16 grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
            <Reveal delay={0}>
              <dt className="font-display text-[48px] leading-none tracking-[-0.03em] text-deep-green sm:text-[60px]">
                <CountUp value={7} />
              </dt>
              <dd className="mt-3 text-[14px] text-[#4f5751]">
                Health and history questions
              </dd>
            </Reveal>
            <Reveal delay={70}>
              <dt className="font-display text-[48px] leading-none tracking-[-0.03em] text-deep-green sm:text-[60px]">
                <CountUp value={3} />
              </dt>
              <dd className="mt-3 text-[14px] text-[#4f5751]">
                Stages on a single calm screen
              </dd>
            </Reveal>
            <Reveal delay={140}>
              <dt className="font-display text-[48px] leading-none tracking-[-0.03em] text-deep-green sm:text-[60px]">
                <CountUp value={2} prefix="~" suffix=" min" />
              </dt>
              <dd className="mt-3 text-[14px] text-[#4f5751]">
                Average time to finish
              </dd>
            </Reveal>
            <Reveal delay={210}>
              <dt className="font-display text-[48px] leading-none tracking-[-0.03em] text-deep-green sm:text-[60px]">
                {average === null ? (
                  `${avgText} / 5`
                ) : (
                  <CountUp value={average} decimals={1} suffix=" / 5" />
                )}
              </dt>
              <dd className="mt-3 text-[14px] text-[#4f5751]">
                Mean anxiety score ({scored.length} rated)
              </dd>
            </Reveal>
          </dl>
        </section>

        <Band id="feedback" tone="deep" grain label="Participant feedback">
          <div className="grid items-center gap-12 lg:grid-cols-[1fr_360px]">
            <div>
              {featured && (
                <Reveal as="figure">
                  <blockquote className="max-w-[24ch] font-display text-[34px] leading-[1.1] tracking-[-0.02em] text-balance sm:text-[52px]">
                    “{featured.quote}”
                  </blockquote>
                  <figcaption className="mt-6 flex flex-wrap items-center gap-3">
                    <Eyebrow dark>{featured.id}</Eyebrow>
                    {featured.score !== null && (
                      <span className="rounded-full bg-[#B9E4CF] px-3 py-1 text-[14px] font-semibold text-deep-green">
                        Anxiety {featured.score} / 5
                      </span>
                    )}
                  </figcaption>
                </Reveal>
              )}
              <ul className="mt-12 grid gap-3 sm:grid-cols-2">
                {others.map((p, i) => (
                  <Reveal
                    as="li"
                    key={p.id}
                    delay={i * 70}
                    className="rounded-[20px] bg-white/[0.07] p-5"
                  >
                    <p className="font-display text-[22px] leading-snug">
                      {p.quote
                        ? `“${p.quote}”`
                        : `Rated it ${p.score}: ${SCORE_BAND.find((b) => b.score === p.score)?.label.toLowerCase()}.`}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <Eyebrow dark>{p.id}</Eyebrow>
                      {p.score !== null && (
                        <span className="rounded-full bg-[#B9E4CF] px-2.5 py-0.5 text-[13px] font-semibold text-deep-green">
                          {p.score} / 5
                        </span>
                      )}
                    </div>
                  </Reveal>
                ))}
              </ul>
            </div>
            <Reveal delay={120}>
              <Media
                src="/brand/dog-looking-up.webp"
                alt="A beagle looking up attentively."
                ratio="4 / 5"
                sizes="(min-width: 1024px) 360px, 100vw"
                position="object-[60%_50%]"
              />
            </Reveal>
          </div>

          <div className="mt-20">
            <Reveal>
              <Eyebrow dark>The actual replies</Eyebrow>
              <p className="mt-3 max-w-[60ch] text-[16px] leading-[1.55] text-white/75">
                Unedited WhatsApp screenshots. Names, numbers and photos are
                blurred for privacy.
              </p>
            </Reveal>
            <ul className="mt-8 columns-1 gap-4 md:columns-2 [&>li]:mb-4 [&>li]:break-inside-avoid">
              {REPLY_SHOTS.map((s, i) => (
                <Reveal as="li" key={s.src} delay={(i % 2) * 70}>
                  <figure>
                    <Image
                      src={s.src}
                      alt={s.alt}
                      width={s.w}
                      height={s.h}
                      sizes="(min-width: 768px) 620px, 100vw"
                      className="h-auto w-full rounded-[16px] ring-1 ring-white/10"
                    />
                    <figcaption className="mt-2 text-[13.5px] text-white/65">
                      {s.id}
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </ul>
          </div>
        </Band>

        <Band
          tone="fur"
          label="Project goals"
          title="Three parts, three clear targets."
          lead="Right after booking a home sample collection three days out, members fill in their pre-test health context."
        >
          <ol className="grid gap-10 sm:grid-cols-3">
            {OBJECTIVES.map(([n, t, b], i) => (
              <Reveal as="li" key={n} delay={i * 80}>
                <p className="font-display text-[64px] leading-none text-pawrange">
                  {n}
                </p>
                <p className="mt-5 text-[20px] leading-snug font-semibold text-deep-green">
                  {t}
                </p>
                <p className="mt-2 text-[16px] leading-[1.55] text-[#4f5751]">
                  {b}
                </p>
              </Reveal>
            ))}
          </ol>
        </Band>

        <Band
          id="problem"
          tone="light"
          label="The challenge"
          title="The person filling this in is already carrying some worry."
        >
          <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-center">
            <Reveal>
              <Media
                src="/brand/scene-rooftop.webp"
                alt="A woman outdoors at golden hour with eyes closed, breathing slowly."
                ratio="4 / 5"
                sizes="(min-width: 1024px) 560px, 100vw"
                position="object-[58%_50%]"
              />
            </Reveal>
            <div>
              <ul className="space-y-8">
                {[
                  [
                    "₹12,000 paid upfront",
                    "Any awkwardness right after checkout can quickly erode confidence.",
                  ],
                  [
                    "An unfamiliar test",
                    "Because breath-based screening is new to most people, extra clarity helps.",
                  ],
                  [
                    "Sensitive topics",
                    "Questions around lumps, habits, and family medical history need calm phrasing.",
                  ],
                ].map(([big, small], i) => (
                  <Reveal as="li" key={big} delay={i * 80}>
                    <p className="font-display text-[36px] leading-none tracking-[-0.02em] text-deep-green sm:text-[44px]">
                      {big}
                    </p>
                    <p className="mt-2 text-[17px] leading-[1.5] text-[#4f5751]">
                      {small}
                    </p>
                  </Reveal>
                ))}
              </ul>
              <Reveal delay={240} className="mt-10">
                <Eyebrow>Topics covered in the flow</Eyebrow>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {[
                    "Recent or growing lumps",
                    "Tobacco and alcohol history",
                    "16 medical conditions",
                    "Height in cm or ft/in",
                    "Family history",
                  ].map((c) => (
                    <li
                      key={c}
                      className="rounded-full bg-[#E4F3EC] px-3.5 py-1.5 text-[14.5px] font-medium text-deep-green"
                    >
                      {c}
                    </li>
                  ))}
                </ul>
              </Reveal>
            </div>
          </div>
        </Band>

        <Band
          tone="green"
          label="Brand foundation"
          title="Dognosis already puts the dog at the centre."
          lead="Built directly from dognosis.tech's palette, typography, photography, and tone. Since dogs and breath sit at the heart of the service, the guide grew naturally out of the brand."
        >
          <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr]">
            <Reveal>
              <Media
                src="/brand/founders-all-dogs.webp"
                alt="The Dognosis team outdoors smiling alongside a group of dogs."
                ratio="16 / 13"
                sizes="(min-width: 1024px) 640px, 100vw"
              />
            </Reveal>
            <div className="flex flex-col gap-8">
              <ul className="grid grid-cols-3 gap-2">
                {PALETTE.map(([name, hex, onDark], i) => (
                  <Reveal
                    as="li"
                    key={hex}
                    delay={i * 45}
                    className="flex aspect-[5/4] flex-col justify-end rounded-[16px] p-3 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 motion-reduce:hover:translate-y-0"
                    style={{ background: hex }}
                  >
                    <span
                      className={cn(
                        "text-[13px] font-medium",
                        onDark ? "text-white/90" : "text-deep-green"
                      )}
                    >
                      {name}
                    </span>
                  </Reveal>
                ))}
              </ul>
              <Reveal delay={80}>
                <Eyebrow dark>Display font: Glyseric</Eyebrow>
                <p className="mt-2 font-display text-[40px] leading-none tracking-[-0.02em]">
                  Take your time.
                </p>
                <Eyebrow dark className="mt-6">
                  Body font: General Sans
                </Eyebrow>
                <p className="mt-2 text-[17px] leading-[1.55] text-white/85">
                  Your answers stay private, and they help us prepare accurately
                  for your breath sample.
                </p>
                <Eyebrow dark className="mt-6">
                  Visual tone
                </Eyebrow>
                <p className="mt-2 text-[17px] leading-[1.55] text-white/85">
                  Warm scientific restraint: generous space, light iconography,
                  and orange reserved strictly for actions.
                </p>
              </Reveal>
            </div>
          </div>
        </Band>

        <Band
          id="different"
          tone="light"
          label="What changed"
          title="From a multi-page survey to a guided conversation."
          lead="All seven questions keep their exact wording. Only the pacing and atmosphere change."
        >
          <ul className="space-y-3 sm:hidden">
            {COMPARISON.map(([k, typical, ours]) => (
              <li key={k} className="rounded-[20px] bg-[#FBFDFC] p-5">
                <Eyebrow>{k}</Eyebrow>
                <p className="mt-2 text-[15px] leading-[1.45] text-[#646C68]">
                  <span className="sr-only">A typical health form: </span>
                  {typical}
                </p>
                <p className="mt-2 rounded-[12px] bg-[#E4F3EC] px-3 py-2 text-[15.5px] leading-[1.45] font-medium text-deep-green">
                  <span className="sr-only">This experience: </span>
                  {ours}
                </p>
              </li>
            ))}
          </ul>
          <Reveal className="overflow-hidden rounded-[22px] bg-[#FBFDFC] max-sm:hidden">
            <table className="w-full border-collapse text-left">
              <caption className="sr-only">
                A typical health form compared with this experience
              </caption>
              <thead>
                <tr>
                  <th scope="col" className="w-[20%] p-5">
                    <span className="sr-only">Aspect</span>
                  </th>
                  <th
                    scope="col"
                    className="p-5 text-[12px] font-semibold tracking-[0.08em] text-[#646C68] uppercase"
                  >
                    Typical health form
                  </th>
                  <th
                    scope="col"
                    className="bg-[#B9E4CF] p-5 text-[12px] font-semibold tracking-[0.08em] text-deep-green uppercase"
                  >
                    Dognosis experience
                  </th>
                </tr>
              </thead>
              <tbody>
                {COMPARISON.map(([k, typical, ours]) => (
                  <tr key={k}>
                    <th
                      scope="row"
                      className="p-5 align-top text-[15.5px] font-semibold text-deep-green"
                    >
                      {k}
                    </th>
                    <td className="p-5 align-top text-[15.5px] leading-[1.45] text-[#646C68]">
                      {typical}
                    </td>
                    <td className="bg-[#B9E4CF]/45 p-5 align-top text-[15.5px] leading-[1.45] font-medium text-deep-green">
                      {ours}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Reveal>
        </Band>

        <Band
          id="thinking"
          tone="fur"
          label="Design approach"
          title="Five decisions that lower friction."
        >
          <div className="space-y-24 sm:space-y-32">
            {IDEAS.map((idea, i) => (
              <article
                key={idea.n}
                className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16"
              >
                <Reveal className={cn(i % 2 === 1 && "lg:order-last")}>
                  <Eyebrow>{idea.n}</Eyebrow>
                  <h3 className="mt-3 font-display text-[32px] leading-[1.04] tracking-[-0.025em] text-deep-green sm:text-[42px]">
                    {idea.title}
                  </h3>
                  <p className="mt-4 text-[17px] leading-[1.55] text-[#3f4640]">
                    <span className="font-semibold text-deep-green">Why: </span>
                    {idea.why}
                  </p>
                  <ul className="mt-5 list-disc space-y-2.5 pl-5 marker:text-pawrange">
                    {idea.how.map((h) => (
                      <li
                        key={h}
                        className="text-[16px] leading-[1.5] text-[#3f4640]"
                      >
                        {h}
                      </li>
                    ))}
                  </ul>
                </Reveal>
                <Reveal delay={100}>{ideaVisual(idea.visual)}</Reveal>
              </article>
            ))}
          </div>
        </Band>

        <Band
          id="objectives"
          tone="light"
          label="Design principles"
          title="How each target shaped the interface."
        >
          <div className="grid gap-12 lg:grid-cols-3">
            {[
              {
                n: "01",
                t: "Completion",
                points: [
                  [
                    "One question per step",
                    "Breaking the flow into seven focused prompts avoids long scrolling forms.",
                  ],
                  [
                    "Honest uncertainty options",
                    "“Don’t know” and “Prefer not to say” appear consistently throughout.",
                  ],
                  [
                    "Gentle validation",
                    "Continue explains what is still needed rather than flashing red errors.",
                  ],
                  [
                    "Saved across visits",
                    "Answers persist locally for 7 days if someone leaves and returns.",
                  ],
                ],
              },
              {
                n: "02",
                t: "Calm tone",
                points: [
                  [
                    "Neutral responses",
                    "The dog acknowledges every answer warmly without clinical interpretation.",
                  ],
                  [
                    "No alarm cues",
                    "Avoids red error states, warning icons, and required asterisks.",
                  ],
                  [
                    "Equal option weight",
                    "Yes and No sit side by side without emphasizing alarming answers.",
                  ],
                  [
                    "Quiet reassurance",
                    "After 30 seconds of inactivity, one gentle line encourages taking your time.",
                  ],
                ],
              },
              {
                n: "03",
                t: "Visual identity",
                points: [
                  [
                    "Interactive relief painting",
                    "Dognosis's Labrador artwork brought to life in real-time 3D.",
                  ],
                  [
                    "Shifting lighting",
                    "Background warmth subtly evolves as members progress through stages.",
                  ],
                  [
                    "Restrained editorial layout",
                    "Glyseric headings, open whitespace, and orange kept strictly for actions.",
                  ],
                  [
                    "Graceful 2D fallback",
                    "Displays the painted still cleanly on devices without WebGL support.",
                  ],
                ],
              },
            ].map((col, i) => (
              <Reveal key={col.n} delay={i * 80}>
                <p className="font-display text-[36px] leading-none text-deep-green">
                  <span className="text-pawrange">{col.n}</span> {col.t}
                </p>
                <ul className="mt-7 space-y-5">
                  {col.points.map(([t, b]) => (
                    <Point key={t} title={t}>
                      {b}
                    </Point>
                  ))}
                </ul>
              </Reveal>
            ))}
          </div>
        </Band>

        <Band
          id="flow"
          tone="fur"
          label="Screen walkthrough"
          title="Seven questions, one review, done."
          lead="Before submitting, members can inspect and edit any answer inline, followed by a quiet confirmation."
        >
          <div className="grid gap-10 md:grid-cols-2">
            {[
              [
                "d-interlude",
                "Stage transition screen showing Stage 02 of 03, Health history.",
                "Brief chapter pause between stages",
              ],
              [
                "d-tobacco",
                "Tobacco question with Beedi checked and a subtle privacy note.",
                "Full option wording preserved cleanly",
              ],
              [
                "d-review",
                "Summary screen listing all seven responses with individual Edit actions.",
                "Inline review with direct Edit controls",
              ],
              [
                "d-done",
                "Completion state reading You're all set.",
                "Warm confirmation after submitting",
              ],
            ].map(([f, alt, c], i) => (
              <Reveal key={f} delay={(i % 2) * 80}>
                <Screen src={`/case-study/${f}.webp`} alt={alt} caption={c} />
              </Reveal>
            ))}
          </div>
          <div className="mt-14 grid grid-cols-2 gap-6 sm:grid-cols-4">
            {[
              ["m-height", "Height in cm or ft/in"],
              ["m-conditions", "16 conditions with mutual exclusions"],
              ["m-review", "Review screen on mobile"],
              ["m-done", "Completion state on mobile"],
            ].map(([f, c], i) => (
              <Reveal key={f} delay={i * 60}>
                <Phone src={`/case-study/${f}.webp`} alt={c} caption={c} />
              </Reveal>
            ))}
          </div>
        </Band>

        <Band
          tone="light"
          label="Iterations"
          title="Five rounds, simplifying at each step."
        >
          <ol className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-5">
            {ITERATIONS.map(([n, t, b], i) => (
              <Reveal as="li" key={n} delay={i * 60}>
                <Eyebrow>Round {n}</Eyebrow>
                <p className="mt-2 font-display text-[26px] leading-tight text-deep-green">
                  {t}
                </p>
                <p className="mt-2 text-[15.5px] leading-[1.5] text-[#4f5751]">
                  {b}
                </p>
              </Reveal>
            ))}
          </ol>
          <Reveal className="mt-14">
            <Panel className="bg-[#E4F3EC]">
              <Eyebrow>Why a painted 3D relief</Eyebrow>
              <p className="mt-3 max-w-[70ch] text-[17px] leading-[1.6] text-[#3f4640]">
                A fully rigged 3D Labrador with simulated fur requires dedicated
                character modelling. Converting Dognosis&apos;s own painting
                into a 3D relief kept the brand artwork authentic, stayed fast
                on phones, and leaves room to swap in a rigged character later.
              </p>
            </Panel>
          </Reveal>
        </Band>

        <Band
          id="testing"
          tone="deep"
          grain
          label="Usability check"
          title="How anxious did people feel?"
          lead={`Participants tried the live prototype and rated anxiety from 0 to 5, targeting an average below ${TARGET}.`}
        >
          <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
            <Reveal>
              <Panel className="bg-white/[0.07]">
                <Eyebrow dark>Average score</Eyebrow>
                <p className="mt-3 font-display text-[80px] leading-none tracking-[-0.03em]">
                  {average === null ? (
                    avgText
                  ) : (
                    <CountUp value={average} decimals={1} />
                  )}
                  <span className="text-[30px] text-white/60"> / 5</span>
                </p>
                <p className="mt-3 text-[15px] text-white/75">
                  Based on {scored.length} rated{" "}
                  {scored.length === 1 ? "response" : "responses"}.
                </p>
                <AnxietyMeter average={average} target={TARGET} />
                {average !== null && (
                  <p
                    className={cn(
                      "mt-4 inline-flex rounded-full px-3 py-1.5 text-[14px] font-semibold",
                      meetsTarget
                        ? "bg-[#B9E4CF] text-deep-green"
                        : "bg-white/15 text-white"
                    )}
                  >
                    {meetsTarget
                      ? `Below the target of ${TARGET}`
                      : `At or above ${TARGET}`}
                  </p>
                )}
                <ul className="mt-7 space-y-1.5 text-[13.5px] text-white/75">
                  {SCORE_BAND.map((b) => (
                    <li key={b.score} className="flex gap-3">
                      <span className="w-3 font-medium text-white">
                        {b.score}
                      </span>
                      {b.label}
                    </li>
                  ))}
                </ul>
              </Panel>
            </Reveal>

            <ul className="grid content-start gap-3 sm:grid-cols-2">
              {visibleParticipants.map((p, i) => {
                const band = SCORE_BAND.find((b) => b.score === p.score)
                return (
                  <Reveal
                    as="li"
                    key={p.id}
                    delay={(i % 2) * 60}
                    className={cn(
                      "flex flex-col rounded-[20px] p-5",
                      p.score === null ? "bg-white/[0.06]" : "bg-white/[0.1]"
                    )}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Eyebrow dark>{p.id}</Eyebrow>
                      {p.score !== null && (
                        <span className="rounded-full bg-[#B9E4CF] px-3 py-1 text-[13.5px] font-semibold text-deep-green">
                          {p.score} / 5{band ? `: ${band.label}` : ""}
                        </span>
                      )}
                    </div>
                    {p.quote && (
                      <p className="mt-3 font-display text-[20px] leading-snug text-white/90">
                        “{p.quote}”
                      </p>
                    )}
                    {p.date && (
                      <p className="mt-auto pt-3 text-[13px] text-white/55">
                        {p.date}
                      </p>
                    )}
                  </Reveal>
                )
              })}
            </ul>
          </div>

          <div className="mt-20">
            <Reveal>
              <p className="font-display text-[30px] leading-tight sm:text-[36px]">
                Issues caught during testing.
              </p>
              <p className="mt-3 max-w-[66ch] text-[16px] leading-[1.55] text-white/75">
                Testing the build across mobile viewports, landscape mode,
                larger system text, keyboard navigation, screen readers, and
                reloads surfaced six specific fixes:
              </p>
            </Reveal>
            <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {TEST_FIXES.map(([found, fix], i) => (
                <Reveal
                  as="li"
                  key={found}
                  delay={(i % 3) * 60}
                  className="rounded-[20px] bg-white/[0.07] p-5"
                >
                  <p className="text-[14.5px] text-white/70">{found}</p>
                  <p className="mt-2 text-[15.5px] font-semibold text-white">
                    {fix}
                  </p>
                </Reveal>
              ))}
            </ul>
          </div>
        </Band>

        <Band
          tone="light"
          label="Accessibility & engineering"
          title="Built to work calmly across devices."
        >
          <Reveal>
            <ul className="flex flex-wrap gap-2">
              {[
                "44px minimum touch targets",
                "13px minimum label size",
                "Full keyboard navigation",
                "Screen-reader announcements",
                "Respects reduced motion",
                "Static portrait fallback",
                "320px to desktop layouts",
              ].map((c) => (
                <li
                  key={c}
                  className="rounded-full bg-[#E4F3EC] px-3.5 py-1.5 text-[14.5px] font-medium text-deep-green"
                >
                  {c}
                </li>
              ))}
            </ul>
          </Reveal>
          <div className="mt-20 grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-center">
            <Reveal>
              <Media
                src="/brand/step-breathe.webp"
                alt="A woman in orange linen breathing calmly through a sage-green mask against a mint backdrop."
                ratio="4 / 5"
                sizes="(min-width: 1024px) 500px, 100vw"
              />
            </Reveal>
            <div>
              <Reveal>
                <Eyebrow>Next steps</Eyebrow>
                <p className="mt-4 font-display text-[38px] leading-[1.02] tracking-[-0.03em] text-deep-green sm:text-[52px]">
                  Moving from prototype into production.
                </p>
              </Reveal>
              <ul className="mt-8 grid gap-6 sm:grid-cols-2">
                <Point title="Booking persistence">
                  Save submitted answers directly against each appointment for
                  the clinical team.
                </Point>
                <Point title="Member observation">
                  Run moderated sessions with upcoming members before rollout.
                </Point>
                <Point title="Drop-off instrumentation">
                  Track completion rates and time spent per stage.
                </Point>
                <Point title="Regional languages">
                  Localize prompts alongside a fully rigged character upgrade.
                </Point>
              </ul>
            </div>
          </div>
        </Band>

        <div className="relative overflow-hidden bg-deep-green text-white">
          <Image
            src="/brand/grain-green.jpg"
            alt=""
            fill
            sizes="100vw"
            className="pointer-events-none object-cover opacity-35 mix-blend-screen"
          />
          <section className="relative mx-auto grid w-full max-w-[1320px] items-center gap-10 px-5 py-20 sm:px-10 sm:py-28 lg:grid-cols-[1fr_auto]">
            <Reveal>
              <Eyebrow dark>Interactive prototype</Eyebrow>
              <p className="mt-4 max-w-[16ch] font-display text-[40px] leading-[1.02] tracking-[-0.03em] sm:text-[60px]">
                Try the questionnaire as a member would.
              </p>
              <p className="mt-4 text-[17px] text-white/75">
                Takes around two minutes. Answers stay saved locally in your
                browser.
              </p>
              <div className="mt-8">
                <CtaButton href="/">Open the prototype</CtaButton>
              </div>
            </Reveal>
            <Reveal delay={120}>
              <PulsingNose />
            </Reveal>
          </section>
        </div>
      </main>
    </div>
  )
}
