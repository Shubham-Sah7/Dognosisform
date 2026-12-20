/**
 * Internal anxiety check results.
 *
 * Question asked after trying the live prototype:
 * "How anxious did you feel during the experience?" (0 to 5)
 *
 * Participants are anonymous on purpose. Leave `score` as null when only a
 * comment was shared.
 */

export type Score = 0 | 1 | 2 | 3 | 4 | 5

export type Participant = {
  id: string
  score: Score | null
  quote?: string
  /** When they replied, e.g. "20 Dec 2026". */
  date?: string
}

export const SCORE_BAND: { score: Score; label: string }[] = [
  { score: 0, label: "Not anxious at all" },
  { score: 1, label: "A little anxious" },
  { score: 2, label: "Slightly anxious" },
  { score: 3, label: "Moderately anxious" },
  { score: 4, label: "Very anxious" },
  { score: 5, label: "Extremely anxious" },
]

/** Target average score: below 3 out of 5. */
export const TARGET = 3

export const PARTICIPANTS: Participant[] = [
  {
    id: "Participant 1",
    score: 0,
    quote:
      "Loved the dog interactions! They made the whole experience feel more friendly and comfortable.",
    date: "20 Dec 2026",
  },
  {
    id: "Participant 2",
    score: null,
    quote: "Dog-guided? Pretty cool.",
    date: "20 Dec 2026",
  },
  {
    id: "Participant 3",
    score: 0,
    quote: "Not anxious at all.",
    date: "20 Dec 2026",
  },
  {
    id: "Participant 4",
    score: null,
    quote: "Cool.",
    date: "20 Dec 2026",
  },
  {
    id: "Participant 5",
    score: 0,
    date: "20 Dec 2026",
  },
]
