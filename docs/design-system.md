# Dognosis Questionnaire — Visual Direction & Design System

Scope: the three-page health questionnaire a member completes after paying for the annual membership (₹12,000) and booking a home sample collection.
Source of truth: the live site at dognosis.tech (home, /breath-test, /contact-us, /science-technology, /about-us, /clinical), studied December 2026. Every value marked **(site)** was read directly from the site's CSS or markup, not estimated.

---

## Part 1 — Brand analysis

### 1.1 Colour

The site names its colours in its own CSS, with dog-themed names. These are the real tokens:

| Token (site name) | Hex | Role on the site |
|---|---|---|
| `--sniff-green` | `#0A4E46` | Primary brand colour. Headings (`--text-heading`), emphasis backgrounds, rules, focus borders |
| `--deep-green` | `#093834` | Darkest surface (the membership section), hero heading colour |
| `--pawrange` | `#FF7B00` | CTA orange (`--accent-cta`). Buttons, flags, small highlights |
| `--soft-paw` | `#FFAE32` | Secondary accent (`--accent-secondary`) |
| `--light` | `#F5F7F6` | Page background (`--bg-page`). A cool, very slightly green off-white |
| `--light-minor` | `#FBFDFC` | Lifted surface |
| `--light-major` | `#ECEFED` | Recessed surface |
| `--nav-bg` | `#F1F8F5` | Navigation background |
| `--fur` | `#EFE5D2` | Warm sand card background (`--bg-card`) |
| `--fur-minor` | `#F5F2E9` | Lighter sand |
| `--whiff-mint` | (mint) | Clinical background (`--bg-clinical`) |
| `--shadow` | `#141716` | Body text (`--text-body`). Near-black with a green cast |
| `--muted-text` | `#646C68` | Secondary text |
| `--error` / `--error-soft` | `#A2301C` / `#FBEAE6` | Error text / error background |

Secondary values used repeatedly in the markup **(site)**:

- `#B9E4CF`: soft mint. Step-card background; at 65% opacity it is the input focus ring.
- `#E4F3EC`: pale mint. Ring around completed-step check marks.
- `#4FA88A`: mid green. Check-mark discs on dark backgrounds.
- `#C45200`: burnt orange. Orange used as **text** (for example "changes flagged").
- `#5E6A65`: secondary label grey.
- Contact form: field border `rgba(10,78,70,.2)`, hairline `rgba(20,23,22,.1)`, label `#5B625D`, error `#B3261E`.

**How the palette works:** green carries trust and science. Sand and off-white carry warmth and calm. Orange is a small, warm spark of energy and action. The site never uses purple, blue or gradients except photo overlays, which fade into the section's own colour.

### 1.2 Typography

| Role | Family | Site alias | Source |
|---|---|---|---|
| Display / headings | **Glyseric** (serif) | `"DG Display"` → `--font-display` | `/fonts/Glyseric.woff2`, falls back to Georgia |
| Body / UI | **General Sans** (variable, 200–700) | `"DG Sans"` → `--font-body` | `/fonts/GeneralSans-Variable.woff2`, falls back to Inter |
| Labels / metadata | **IBM Plex Mono** 400, 500 | `"DG Mono"` → `--font-mono` | `/site/fonts/ibm-plex-mono-*.woff2` |

**Hierarchy, as the site uses it (site):**

- **Hero H1:** Glyseric, `clamp(38px, 4.3vw, 84px)`, line-height 0.98, tracking −0.035em, colour `#093834`, `text-wrap: balance`.
- **Section H2:** Glyseric, 32–42px on mobile and 52–64px on desktop, line-height 0.96–1.1, tracking −0.02 to −0.03em.
- **Card H3:** Glyseric, 34px on mobile and 44px on desktop, line-height 1.
- **Body:** General Sans, 15–17px, line-height 1.55. On dark backgrounds it is white at 75% opacity.
- **Small print:** 14px, line-height 1.5, at 65–70% opacity.
- **Mono label (`.label-mono`):** IBM Plex Mono, 12px, uppercase, tracking 0.06em, about 55–70% opacity. Written in lower case with code-like prefixes: `## the membership`, `step 01`, `→ no needles · no fasting`.
- **Weights:** headings use the serif at its single weight and are never bold. UI text uses 500 (medium) for labels and 600 (semibold) for buttons.

**The pairing explains the brand:** a warm, slightly literary serif (human), a clean grotesk (clear and modern), and a lab-notebook mono (science, quietly). The mono is the only "techy" signal; there are almost no icons.

### 1.3 Photography and illustration

What the photography shows:

1. **Warm, golden-hour human portraits.** A woman on a rooftop at sunset, eyes closed, breathing (`scene-rooftop`). Burnt-orange linen, soft focus, plants in the foreground, the city in haze. Calm, unposed, dignified.
2. **Studio portraits with a flat mint backdrop.** A woman breathing into a sage-green mask, eyes closed, in orange linen (`step-breathe`). The palette inside the photo (mint, orange, skin) is the brand palette.
3. **Real, documentary dog photography.** A beagle resting its chin at the sniffing station, in natural light (`beagle-cap-station`). The founders laughing with a dozen dogs on leads, outdoors (`founders-all-dogs`). Not staged stock: real people and real dogs.
4. **Place:** the Vidhana Soudha in Bengaluru (`soudha-sun`, `soudha-front`, `soudha-sky`), a local, civic, rooted feeling.
5. **Graphic marks:** a soft, blurred mint dog-nose shape inside a thin circle on deep green (`nose.png`). Flat orange discs with a subtle grain (`silhouette.png`). The only illustration is this one abstract nose motif.

The common thread: **eyes closed, breathing, warm light, linen, plants, real dogs.** Nobody looks ill and nothing looks clinical. There are no lab coats, no sterile white and no anxious faces.

**Treatment (site):** large radius (20–24px) on mobile and full bleed on desktop. Bottom gradients fade into the section's colour: `transparent 40% → colour/60% at 60% → colour/90% at 78% → solid`. Images slowly scale to 1.03 on hover over 1200ms.

### 1.4 Surfaces, borders, spacing

- **Backgrounds:** whole sections are flooded with a single colour (`#F5F7F6`, `#EFE5D2`, `#0A4E46`, `#093834`). Between dark sections, a stepped gradient makes the transition seamless. There is no drop-shadow card stack.
- **Rules instead of boxes:** lists are separated by 1px hairlines (`border-white/15` on dark, `rgba(20,23,22,.1)` on light), not cards.
- **Radius (site):** `--radius-sm` 4px, `--radius-md` 8px, inputs 10–12px, media and cards 20–24px, pills 999px.
- **Spacing scale (site):** 4, 8, 12, 16, 24, 32, 48, 80px. Content max-width is 1320px, with 20px gutters on mobile and 40px on desktop.
- **Shadows:** almost none. One soft, warm-glow shadow on CTA hover: `0 14px 28px -12px rgba(255,123,0,.85)`.

### 1.5 Buttons, inputs, interaction

**Buttons (site):**

- `.btn`: pill (999px), padding 13px × 24px, 15px/600, gap 10px. Transitions transform and colour over 0.2s on the `--ease-out` curve.
- `.btn-cta`: orange fill with white text.
- `.btn-ghost-dark`: 1px border at `rgba(10,78,70,.35)` with green text.
- `.btn-ghost-light`: white-outline variant for dark backgrounds.
- Contact form submit: 52px tall, 12px radius, orange, 17px/500. On hover it rises 1px and gets the orange glow, and the arrow moves 3px right. On press it moves down 1px. It shows a spinner while loading.

**Inputs (site, contact form):**

- 10–12px radius and a 1px border at `rgba(10,78,70,.2)`.
- On hover the border becomes `rgba(10,78,70,.3)`.
- **On focus:** white background, `#0A4E46` border and a `0 0 0 4px rgba(185,228,207,.65)` mint ring. This is the brand's signature focus state.
- Invalid: border `#B3261E`.
- Labels: 14.4px/500. An "Optional" hint sits right-aligned in a lighter weight.
- Dropdown options: 10px radius rows. The active row gets a sand background (`#F6F1E7`), and the selected row is green at 500 weight.

**Motion (site):** `--ease-out: cubic-bezier(0.22,1,0.36,1)` and `--ease-expo: cubic-bezier(0.16,1,0.3,1)`. Content reveals on scroll with staggered delays (`--d`). Checkmarks draw in, and completed steps use a green disc with a pale-mint ring.

### 1.6 Personality

**Warm science.** It is confident but soft-spoken: short sentences, lower-case mono asides, and real numbers stated plainly ("90.8% sensitivity"). It is optimistic about early detection without fear-mongering. Medically it is careful: the site's own framing is *"cancer risk assessment"*, *"early signals"* and *"a consulting doctor reviews your report… whatever your risk profile."* It never says *diagnose*.

---

## Part 2 — Visual direction for the questionnaire

### 2.1 Concept: *"A quiet room before the visit."*

The website persuades. The questionnaire must **settle** the member. We keep the brand's materials (serif, mint, sand, real photography, hairlines, mono asides) but turn the energy down:

| Website (landing) | Questionnaire (post-payment) |
|---|---|
| Huge display type (84px+) | Moderate display (32–44px): readable, not shouting |
| Orange CTA everywhere | **Green** primary action; orange only as a tiny progress spark |
| Dark green full-bleed drama | Light, airy `--light` and `--fur` grounds; green used sparingly |
| Statistics about cancer | No statistics, no survival charts, no disease language beyond what the questions require |
| Scroll-driven reveals | Gentle 200–300ms fades only; respects `prefers-reduced-motion` |

### 2.2 Layout

**Desktop (≥1024px): editorial split.**

- **Left, 40%:** a sticky photograph panel, full height, flush to the viewport edge. A sand-to-transparent gradient rises from the bottom. Over it sits a short reassurance line in Glyseric and one mono aside (for example `→ takes about 4 minutes`). The photo changes per page, so the three pages feel like chapters.
- **Right, 60%:** the form on a `--light` background. Content column max 560px, with generous top padding (80px).

**Mobile (<1024px): single column.**

- The photograph becomes a 200–240px header band with a 20px bottom radius. The reassurance line moves into the band.
- The primary button sits in a sticky footer with a hairline top border, a light background and safe-area padding.

One persistent element appears on every page: a slim header with the Dognosis logo on the left and `step 1 of 3` in mono on the right. **There is no site navigation.** Members cannot drift away mid-task.

### 2.3 Progress

- **Three segments, not a percentage:** three 4px rounded bars at the top of the form column.
  - Completed: `#0A4E46`.
  - Current: `#0A4E46` with a small `#FF7B00` dot at the leading edge (the single orange spark).
  - Upcoming: `#ECEFED`.
- Each segment has a mono caption under it, for example `01 · about you` / `02 · …` / `03 · …`. Final names come once the questions are supplied.
- The page H1 is phrased as a sentence, not a form title. Every page states its length ("A few quick questions · about 2 minutes").

### 2.4 Photography plan (from existing brand assets only)

| Page | Image | Why |
|---|---|---|
| 1 | `scene-rooftop` (woman breathing at golden hour) | Opens with calm. Sets the "you're in good hands" mood |
| 2 | `beagle-cap-station` or `founders-all-dogs` | The middle page is the long stretch. Real dogs bring warmth and remind members who is working for them |
| 3 | `step-breathe` (mask portrait on mint) | Bridges to the upcoming visit: this is what the sample collection looks like. Gentle, not clinical |

Rules:

- No stock medical imagery and no AI illustration.
- Request the original high-resolution files from the Dognosis brand team; the web versions are compressed WebP.
- Always set meaningful alt text, as the site does.

### 2.5 Voice for supporting copy

The questions themselves will not change. These rules apply only to the text around them: headings, helper text, reassurance and errors.

- **Do:** explain *why* each question is asked, in one line, in second person. For example: "This helps the doctor reading your report see the full picture."
- **Do:** name the human next step: the sample collector's visit, and the consulting doctor.
- **Do:** use the site's own careful terms: *risk assessment*, *screening*, *early signals*, *your report*.
- **Don't:** use *diagnose*, *detect cancer*, *results will show*, or any accuracy or survival statistics.
- **Don't:** create urgency ("Hurry", "Required!", countdowns).
- Errors are kind and specific. For example, "Please choose one option so we can continue", not "Field required".
- Mono asides stay lower case and plain, for example `→ only your doctor sees this` (only where true).

---

## Part 3 — Design system tokens

### 3.1 Colour tokens (for `app/globals.css`, mapped to shadcn variables)

```css
:root {
  /* Brand (from dognosis.tech) */
  --dg-sniff-green: #0A4E46;
  --dg-deep-green:  #093834;
  --dg-pawrange:    #FF7B00;
  --dg-burnt:       #C45200;   /* orange for text and small marks */
  --dg-soft-paw:    #FFAE32;
  --dg-light:       #F5F7F6;
  --dg-light-minor: #FBFDFC;
  --dg-light-major: #ECEFED;
  --dg-fur:         #EFE5D2;
  --dg-fur-minor:   #F5F2E9;
  --dg-mint:        #B9E4CF;
  --dg-mint-pale:   #E4F3EC;
  --dg-ink:         #141716;
  --dg-muted:       #646C68;
  --dg-error:       #A2301C;
  --dg-error-soft:  #FBEAE6;

  /* shadcn mapping */
  --background: var(--dg-light);
  --foreground: var(--dg-ink);
  --card: var(--dg-light-minor);
  --card-foreground: var(--dg-ink);
  --popover: #FFFFFF;
  --popover-foreground: var(--dg-ink);
  --primary: var(--dg-sniff-green);
  --primary-foreground: #FFFFFF;
  --secondary: var(--dg-fur-minor);
  --secondary-foreground: var(--dg-sniff-green);
  --muted: var(--dg-light-major);
  --muted-foreground: var(--dg-muted);
  --accent: var(--dg-mint-pale);
  --accent-foreground: var(--dg-sniff-green);
  --destructive: var(--dg-error);
  --border: rgba(20, 23, 22, 0.10);
  --input: rgba(10, 78, 70, 0.20);
  --ring: rgba(185, 228, 207, 0.65);
  --radius: 0.75rem; /* 12px: inputs and option rows */
}
```

The questionnaire is **light mode only**. Dark mode is not part of this flow.

### 3.2 Contrast (calculated, WCAG 2.2)

| Pair | Ratio | Verdict |
|---|---|---|
| White on `#0A4E46` (primary button) | 9.58 | AAA |
| `#141716` on `#F5F7F6` (body) | 16.77 | AAA |
| `#0A4E46` on `#F5F7F6` (headings) | 8.91 | AAA |
| `#646C68` on `#F5F7F6` (helper text) | 5.02 | AA |
| `#646C68` on `#EFE5D2` (helper on sand) | 4.32 | AA large only: use `#5B625D` or ink on sand |
| `#A2301C` on `#F5F7F6` (error) | 6.56 | AA |
| `#0A4E46` on `#E4F3EC` (selected option) | 8.37 | AAA |
| **White on `#FF7B00` (site's CTA)** | **2.60** | **Fails.** Not used for text in this flow |
| White on `#C45200` | 4.61 | AA, if an orange text button is ever needed |
| `#A3A8A4` placeholder on white (site) | 2.42 | Fails. Use `#6F7671` (4.66) |

This is why the primary action is **green, not orange**. It meets the accessibility requirement, and it is also the calmer choice for an anxious member who has already paid: orange is the website's "act now" colour.

### 3.3 Typography scale

| Token | Font | Mobile | Desktop | Line height | Tracking |
|---|---|---|---|---|---|
| `display` (page H1) | Glyseric | 32px | 44px | 1.05 | −0.025em |
| `title` (section / question group) | Glyseric | 24px | 28px | 1.15 | −0.02em |
| `question` (question text) | General Sans 500 | 18px | 19px | 1.4 | 0 |
| `body` | General Sans 400 | 17px | 17px | 1.55 | 0 |
| `option` (answer label) | General Sans 400 | 17px | 17px | 1.4 | 0 |
| `helper` (why we ask) | General Sans 400 | 15px | 15px | 1.5 | 0 |
| `label-mono` | IBM Plex Mono 500 | 12px | 12px | 1.3 | 0.06em, uppercase |
| `button` | General Sans 600 | 17px | 16px | 1 | 0 |

The minimum size for any text a member must read is 15px. Question text is never lighter than `--foreground`.

**Font loading:** use `next/font/local` with the three families.

- **General Sans:** Fontshare, free licence.
- **IBM Plex Mono:** SIL OFL.
- **Glyseric:** a commercial typeface. Confirm the licence with Dognosis before shipping. Until then, fall back to Georgia, as the site does.

### 3.4 Spacing, radius, elevation, motion

- **Spacing:** 4 / 8 / 12 / 16 / 24 / 32 / 48 / 80. Use 32px between questions, 12px between options and 8px from label to helper.
- **Radius:**
  - Option rows and inputs: 12px.
  - Buttons: pill (999px), as on the site.
  - Photo panel on mobile: 20px.
  - Chips: 999px.
- **Elevation:** none. Separation comes from colour and hairlines only. A dropdown popover may use `0 12px 32px -12px rgba(20,23,22,.18)`.
- **Motion:**
  - Easing: `cubic-bezier(0.22,1,0.36,1)`.
  - Durations: 200ms for state changes, 300ms for page transitions (fade plus a 12px rise).
  - Under `prefers-reduced-motion`, everything becomes an instant swap.

### 3.5 Components

**Primary button**

- Pill, minimum height 52px, padding 0 × 28px.
- `--primary` fill, white text, label followed by a right arrow.
- Hover: background `#093834`, and the arrow moves 3px right.
- Focus-visible: 2px `#0A4E46` outline, 3px offset.
- Disabled: 40% opacity with `aria-disabled`. Prefer validating on submit over disabling.
- Loading: spinner replaces the arrow, and the label stays.

**Secondary / back**

- Ghost pill: 1px `rgba(10,78,70,.35)` border, green text, 52px tall.
- On mobile, "Back" becomes a text link in the header to save footer space.

**Single-choice option (radio row).** This replaces the default small radio buttons.

- Full-width row, minimum height 56px, 12px radius, 1px `--input` border, white background.
- Radio mark on the left (20px circle) and label text on the right.
- The whole row is the tap target.
- Hover: border `rgba(10,78,70,.3)`.
- **Selected:** `#E4F3EC` background, `#0A4E46` border at 1.5px, and the radio filled green with a white centre. The label turns to 500 weight.
- Focus-visible: the mint ring `0 0 0 4px rgba(185,228,207,.65)`.
- Use shadcn `RadioGroup` underneath for keyboard and ARIA behaviour.

**Multi-choice option (checkbox row)**

- Same row as above with a 20px rounded-square (4px radius) check.
- When checked, the check mark draws in over 200ms, matching the site's checkmarks.
- Uses shadcn `Checkbox`.

**Short yes/no or 2–4 short options**

- Horizontal segmented pills (shadcn `ToggleGroup`), each at least 48px tall, wrapping on mobile.
- Selected state uses the same mint-plus-green treatment.

**Text / number input**

- Height 52px, 12px radius, 1px `--input` border, white background, 17px text.
- Placeholder colour `#6F7671`.
- Focus: green border and mint ring, the site's signature state.
- Units such as "kg" or "years" sit as a right-aligned suffix in muted text.

**Textarea**

- Same styling as the text input, minimum 3 rows, auto-grow.
- If the question has a character limit, show the count in mono.

**Select (long lists only)**

- shadcn `Select` or `Combobox`, styled like the input.
- Option rows have a 10px radius. The active row gets the `#F6F1E7` sand background, and the selected row is green at 500 weight (matching the site's combo).

**Helper ("why we ask")**

- Sits under the question in 15px muted text and is always visible, not hidden in a tooltip.
- An optional leading mono `→`.

**Error**

- Appears under the field in 15px `#A2301C`, preceded by a small 16px alert glyph. This is the only icon in the form apart from the arrow and check marks.
- The field border turns `#A2301C`.
- Errors appear on submit, are announced through `aria-live="polite"`, and the page scrolls to the first error.

**Progress header**

- As described in §2.3.
- Has `role="progressbar"`, `aria-valuenow`, and an `aria-valuetext` such as "Step 2 of 3".

**Reassurance panel**

- The photo with one Glyseric line (24–28px) and one mono aside.
- No paragraphs: the panel is for feeling, and the form column is for reading.

### 3.6 Accessibility checklist

- Touch targets are at least 48 × 48px. Option rows are at least 56px tall.
- Every input has a visible `<label>`. Placeholders are never used as labels.
- Questions are grouped with `<fieldset>`/`<legend>`.
- All text pairs meet AA as calculated in §3.2.
- Selection is never shown by colour alone: there is a radio or check glyph plus a weight change.
- Focus is always visible (the mint ring), and keyboard order follows visual order.
- The layout works at 200% zoom and 320px width.
- Answers persist between pages and on refresh, so going back never loses input.
- Motion respects `prefers-reduced-motion`.

---

## Part 4 — What we deliberately avoid

- Website marketing elements: statistics, survival curves, testimonials, press logos, investor logos, "Launching 2027".
- White-on-orange buttons (they fail contrast) and orange text on sand (3.69:1).
- Cards around every question. Use hairlines and spacing instead.
- Decorative icons, illustrations, purple or blue gradients, glassmorphism, drop shadows.
- Any copy that implies the test diagnoses cancer or promises an outcome.
- Additional screens, upsells or navigation away from the task.
