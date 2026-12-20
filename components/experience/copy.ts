/**
 * Every word the dog says, and the questionnaire's own supporting copy.
 *
 * This is the single source of truth for wording. Edit lines here, not in
 * components. Rules for anything added:
 *  - Short: about 12 words or fewer.
 *  - Calm companion, not a medical authority.
 *  - Never comment on what an answer means, and never explain how answers
 *    affect the test. Sensitive answers get the same reply as any other.
 *  - No long dashes.
 *
 * The question wording and answer options themselves live in
 * lib/questionnaire-store.ts and the step list, and are fixed by the brief.
 */
export const COPY = {
  /** Said when each question appears. Stage openers are from the brief. */
  intro: {
    respondent: "Hey! Let’s start with getting to know you.",
    height: "Lovely. Next, your height. It’s okay if you’re not sure.",
    heightOnBehalf:
      "Thank you for helping. Next, their height. It’s okay if you’re not sure.",
    lump: "Thanks! Let’s talk a little about your health history.",
    /** Same moment when someone is answering for another person. */
    lumpOnBehalf:
      "Thanks! Now a little about their health history. Answer each one for them.",
    tobacco: "Take your time. Tick everything that applies.",
    alcohol: "Thank you. One more in this part.",
    conditions: "Almost there. Just a couple more things.",
    family: "You’re doing great. Last one.",
  },

  review: "That’s everything. Have a quick look, then submit.",
  done: "Thank you for taking the time. See you at your visit.",
  welcomeBack: "Welcome back. Your answers are saved.",
  /** Said once if someone stays on a question for a while without answering. */
  pause: "Take your time. It’s okay if you’re not sure.",

  /** Neutral acknowledgements, used in rotation for every kind of answer. */
  acks: ["Got it.", "Thank you.", "Okay, noted.", "Thanks."],

  respondent: {
    Myself: "Lovely to meet you.",
    "Myself, with help from family": "Lovely. It’s nice to have help.",
    "A family member or friend, on my behalf": "Thank you for helping them.",
  } as Record<string, string>,

  height: {
    noted: "Noted.",
    notSure: "That’s completely fine.",
    reference: (label: string) => `${label}. Noted.`,
  },

  /** For the stand-alone options in tick-all-that-apply questions. */
  exclusive: {
    dontKnow: "That’s okay.",
    preferNot: "That’s completely fine.",
  },

  nudge: {
    height:
      "Whenever you’re ready. A number from 120 to 210 works, or ‘Don’t know’.",
    multi: "Pick whatever fits. ‘Don’t know’ is okay too.",
    single: "Whenever you’re ready. Any answer is okay.",
  },

  /** When someone taps or pets the dog. */
  pet: [
    "Hello! I’m right here with you.",
    "Take your time. There’s no rush.",
    "Your answers stay private.",
  ],
  /** When someone taps the dog's nose. */
  boop: ["Boop! Hello there.", "That tickles. Take your time."],
  squint: ["A slow blink back at you.", "No rush at all."],

  /** Review and finish screens. */
  screens: {
    reviewLabel: "Review & submit",
    reviewTitle: "Ready to submit.",
    reviewBody:
      "Have a quick look at your answers. You can change any of them.",
    doneLabel: "Submitted",
    doneTitle: "You’re all set.",
    doneBody:
      "Thank you. Your sample collector will visit at the time you booked. There’s nothing else you need to do.",
    notAnswered: "Not answered",
  },
} as const
