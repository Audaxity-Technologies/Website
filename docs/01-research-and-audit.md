# Audaxity site upgrade — Phase 0 research + Phase 1 audit

Status: **awaiting approval before implementation.**

---

## Part 1 — Competitor and reference research

22 sites were attempted; **18 returned readable content**. Four groups could not be read and
are excluded rather than guessed at: tl;dv and Read.ai (fetch policy refusal); Rewind,
Supernormal and Whoop (HTTP 403); friend.com, Mem and Perplexity (JS-only shells returning no
text). **Humane's domain no longer resolves** — `humane.com` returns a DNS error, which is
itself a data point about this category.

### 1A. AI meeting / conversation intelligence

| Site | Hero headline | Live components | Primary CTA | Consent / privacy |
|---|---|---|---|---|
| Otter.ai | "Your AI notetaker is now also your Conversational Knowledge Engine" | Hero video loop; static feature screenshots | Start for free | Generic enterprise-controls language; no consent copy |
| Fireflies.ai | "Fred Remembers. Never Re-Explain." | ~20 near-identical product blocks | Free plan, no card | FAQ: the bot is "a visible, named participant"; bot-free desktop mode → "tell them before you start recording" |
| Granola | "The AI notepad for back-to-back meetings." | Animated notepad cycling Transcribing → Generate notes → Enhanced; Before/In/After tabs | Download for free | "Uses your computer audio, so doesn't invite a bot"; Trust Center + Security pages |
| Fathom | "AI notetaking that is out of this world" | Four-slide screenshot carousel; role tabs | Get started — free forever | Compliance badge row in the hero; "bot or no bot" only |
| Krisp | "Voice AI for meetings" | Autoplay loops with an on/off before-after toggle | Get Krisp | On-device transcription claim; Trust center |
| Circleback | "Unforgettable meeting notes" | Product-UI mockup; multilingual phrase list; tweet wall | Get Circleback free | **Weak:** "records meeting video by default" sits in the FAQ |
| Tactiq | "Focus on the meeting, let AI handle the notes." | None — static images and stat counters | Add to Chrome — It's free! | FAQ: "Does Tactiq record the audio? No." |

### 1B. AI wearables / memory devices

| Site | Hero headline | How the device is shown | Honesty about status | Privacy placement |
|---|---|---|---|---|
| Limitless | "Limitless has been acquired by Meta" | No product left | Dated sunset: Pendant unsold from 5 Dec 2025, EU/UK service ended | FAQ, with export and delete links |
| Plaud | "Speak it. Plaud it." | Product photography only | **Best in class:** per-product "Pre-order" vs "Shop Now"; plan minute caps stated | "Before you record, take a moment to let others know and get their okay" |
| Bee | "Remember what matters" | Photography + video; the only spec is "7 days of battery" | Frontier = New/buyable, Eclipse = Pre-order; Pro-gated features labelled per feature | Mid-page "Confidential by design": "Audio is processed instantly and then deleted" |
| Rabbit | "start with the thought." | One photo of the r1 in a hand | Homepage sells OS3 software; hardware status never stated | No privacy section on the homepage |
| Omi | "Your personal AI assistant" | Photography; spec list (2 mics, 2–3 day battery, BT + Wi-Fi, 2.5 × 1.5 cm) | Everything present tense, no status labels | "Your data stays yours"; the FAQ admits it captures bystanders, with no consent guidance |

**Not one of the five uses WebGL or 3D for the device.** All five use photography. A real-time
3D band with an exploded view is therefore genuinely differentiating in this category —
provided the model reads as manufacturable rather than as a concept render.

### 1C. Best-in-class product sites (structure and live components)

| Site | Hero headline | The live component that actually explains the product |
|---|---|---|
| Linear | "The product development system for teams and agents." | Mock issue view plus a Backlog / Todo / In Progress board |
| Notion AI | "Meet your 24/7 AI team." | Tabbed feature selector with per-feature looping clips |
| Superhuman | "Superpowers, everywhere you work." | Simulated inbox running a scripted assistant exchange; one card per product in the hero |
| Raycast | "Your shortcut to everything." | An AI agent step trace ("Fetching assigned tasks", "Create Things task") |
| Cursor | "Cursor is your coding agent for building ambitious software." | Multi-pane app simulation: task list, "Generating plan" / "Working" statuses, a Slack thread |
| Reflect | "Think better with Reflect." | AI panel mock with Re-run / Insert / Copy / Replace controls |

### Synthesis

**Pages that are near-universal in this category and that Audaxity lacks**

1. **A page per product.** Every multi-product site in the set gives each product its own URL
   and its own hero. Audaxity has one product page and no wearable page.
2. **Security / Trust.** Granola, Fathom, Krisp, Circleback and Tactiq all have one, several
   on a dedicated subdomain. For a company whose products record human speech, this is the
   most conspicuous gap on the site.
3. **Changelog / "What's new".** Granola, Fathom, Cursor, Reflect, Raycast. Cheap to run, and
   the strongest honesty signal available to an early-stage company.
4. **Careers.** Otter, Granola, Fathom, Krisp, Bee, Circleback. One short page.
5. A **working contact form**. Audaxity's `/contact` is three mailto links.

**The homepage order that works for a small multi-product AI company** — converged across
Linear, Superhuman, Reflect and Cursor:

> hero with a *working* product visual → product tiles, one line each, linking out → one proof
> section showing the system inside real work → problem → architecture / pattern → principles
> → CTA

The notable finding is that the strongest sites put **the product tiles immediately after the
hero**, before the problem statement. Audaxity currently reaches its first product at section
03, roughly four screens down.

**Live-component patterns that genuinely explain, and are worth building:** simulated product
UI with scripted state changes (Linear, Superhuman, Cursor, Granola); visible agent step
traces (Raycast, Cursor); before/after toggles the visitor controls (Krisp — and Audaxity's
own Lens, which is already the best example in the whole survey); per-stage pipeline tabs
(Granola).

**Overused — to avoid:** integration logo walls (all seven meeting sites), screenshot
carousels, the same CTA repeated four to six times down a page, tweet walls, discount or
urgency banners above the hero, unsourced superlatives ("World's No.1", "10,000+ companies"
with no named customer), "second brain" / "Your personal AI assistant" / "Remember what
matters" as headlines, and duplicated testimonial blocks.

---

## Part 2 — Audit of the existing site and codebase

### Stack (confirmed, not assumed)

| | |
|---|---|
| Framework | TanStack Start 1.168 + TanStack Router 1.170, file-based routes in `src/routes` |
| React | 19.2 |
| Build | Vite 8, Nitro 3 beta → **Cloudflare Workers** (`.output/server/wrangler.json`) |
| Styling | Tailwind **v4** (CSS-first `@theme inline`; there is no `tailwind.config.js`), shadcn/ui + Radix |
| Animation libraries installed today | **none** — every animation is hand-written CSS keyframes, 2D canvas, or `setInterval` in React |
| Data | Supabase JS, client-side only, one `waitlist` insert |
| Package manager | `bun.lock` is present but `bun` is not on PATH here; `npm` works |

### Design tokens (the system to preserve)

- **Palette:** warm ivory `--background` `oklch(0.949 0.014 71.5)` / warm dark
  `oklch(0.21 0.008 65)`; ink `oklch(0.246 0.011 60)`; signal burnt-orange
  `oklch(0.545 0.126 45.5)` light and `oklch(0.58 0.12 45)` dark; ember; violet
  `oklch(0.38 0.18 300)`; pale terracotta accent; plus dedicated `--network-*` tokens.
- **Type:** Bricolage Grotesque (display, −0.03em…−0.04em tracking, 0.95–0.98 line-height),
  IBM Plex Sans (body), IBM Plex Mono — the `tech-label` 0.18em uppercase eyebrow is
  effectively the brand signature.
- **Radii:** `--radius: 0.25rem`, near-square. Buttons are the deliberate exception (999px).
- **Structure:** `.shell` at 78rem, 1px hairline borders, `gap-px` grids over a
  border-coloured background, numbered sections `01`–`06`, `rule-top` dividers, the
  `hairline-grid` backdrop.
- **Motion today:** a single easing, `cubic-bezier(0.22, 1, 0.36, 1)` at 0.7s, with a
  `delay = index × 60–120ms` stagger. `prefers-reduced-motion` is already handled globally in
  `styles.css`.

This is a distinctive, coherent system. **Nothing in it needs to change.** Everything new is
built from these tokens and this easing.

### Confirmed defects

1. **SSR crash — `KnowledgeNetwork.tsx:140` reads `document` during render**
   (`themeRef = useRef(document.documentElement.getAttribute('data-theme'))`). Reproduced
   locally: `ReferenceError: document is not defined` inside `renderToReadableStream`. In
   production the browser console shows **React error #419** twice.
   - Consequence: **`/platform` renders an empty `<main>` on the live site** — only the nav
     and footer appear. The page is effectively down.
   - Consequence: **the homepage hero is blank on first paint** — confirmed by a 375px
     screenshot where only the eyebrow line renders until hydration finishes.
2. **`Reveal` starts at `opacity: 0` with no server-render fallback.** Combined with (1), the
   server-rendered HTML is invisible. Bad for first paint, for SEO, and for slow mobile.
3. **Favicon link is `href="/logo_ico_dark"`** with no extension; the file is
   `public/logo_ico_dark.ico`.
4. **Horizontal clipping on mobile:** knowledge-network labels run off the right edge at
   375px ("DECI…", "ANSW…").
5. **`/contact` has no form** — three `mailto:` links, two of them the same address. The only
   working form on the site is the Minutes waitlist.
6. **Nav has no Contact link** and no product grouping.
7. **Lint: 1,645 problems** — 1,636 are Prettier formatting, plus one real `no-explicit-any`
   in the waitlist insert and seven `react-refresh` warnings. The repo is effectively
   unformatted.
8. **Supabase (~250 KB of client JS) sits in the Minutes route chunk**, downloaded by everyone
   who opens `/minutes` whether or not they ever touch the form.
9. Two untracked logo files sit in the repo root (`logo_6000_6000_dark.png`,
   `logo_svg_dark.svg`) rather than in `public/`.

### Baseline numbers (before)

- Client JS: **712 KB raw** across 8 chunks — `index` 387 KB, `minutes` 278 KB.
- Build: Vite ~0.4 s plus Nitro; builds cleanly with no errors.

### Positioning gap

Every surface of the live site says **"First product — Minutes, an AI academic intelligence
platform for higher education."** The brief defines Audaxity as a two-product company. Every
hero, meta description, nav CTA and the vision page currently contradict that. This is the
single largest change, and it is an information-architecture and copy change, not a visual
one.

### KEEP / REFINE / REPLACE / MISSING

**KEEP AS IS** — good work, not to be touched beyond token-level consistency:

- `LensDemo` — drag-to-reveal messy → understood → structured → actionable. The best component
  on the site, and a textbook case of the pattern the research rates highest.
- `SolutionDemo` — family phone call → structured medical facts. Concrete and human.
- `InformationDecay` — the fading untracked standup. Strong problem visualisation.
- `MinutesDemo` — the seven-stage tap-through pipeline on `/minutes`.
- `TeacherDashboard`, `HODDashboard`, `WeeklyPlanner`, `TeachingQualityReview`,
  `AnnouncementDetection`, `RAGChatbot` — already simulated product UI, exactly what the
  research says works.
- The **"INTERFACE SHOWN IS A PRODUCT SIMULATION · MINUTES IS CURRENTLY IN PILOT
  DEVELOPMENT"** disclosure. Rare, honest, and better than anything in the 18 sites surveyed.
  It should become a site-wide pattern.
- The whole design-token layer and the `blocks.tsx` primitives.
- The waitlist form and its Supabase integration — behaviour unchanged, only code-split.

**REFINE**

- `/` hero — two-product positioning; a live transcript → structure demo as the hero visual;
  product tiles moved directly beneath it.
- `/` section 06 "Why Audaxity" — six text cards, the most text-heavy block on the site.
- `/minutes` — reposition from "academic intelligence platform" to conversation intelligence,
  with higher education as the first proven deployment. Sections 03/04/05 each open with a
  paragraph plus a six-item bullet list; those collapse into the simulated UI already beside
  them.
- `/vision` — keep the honest "only Minutes is being built today" framing; add the wearable.
- `/about` — keep. The 12-week roadmap and "we're not publishing metrics we haven't earned"
  are assets.
- `Nav` — products dropdown, Contact link, active indicator.
- `KnowledgeNetwork` / `ScrollNetwork` — keep the visual; fix SSR, fix mobile clipping, pause
  when off-screen, reduce node count on small viewports.

**REPLACE**

- `/platform` — broken today and, once fixed, is three text grids. Becomes the animated
  architecture diagram shared with the wearable page.
- `/contact` — a real form reusing the waitlist's working Supabase path.

**MISSING**

- `/products/ai-wearable` (new; the largest piece of work).
- `/trust` — privacy, consent, recording indicator, approval-first, data handling.
- `/changelog` — short and honest; the highest trust return per unit of effort.
- `/careers` — one page.
- `/products` — an index for the dropdown to land on.

### Proposed sitemap

```
/                       Home — two products, live demo hero
/products               Index (Minutes · AI Wearable)
/minutes                Product 01  (refined, URL unchanged)
/products/ai-wearable   Product 02  (new)
/platform               Architecture (rebuilt)
/vision                 Vision (refined)
/about                  About (kept)
/trust                  Privacy, consent and control (new)
/changelog              Build log (new)
/careers                Careers (new)
/contact                Contact with a working form (rebuilt)
```

Every existing URL is preserved. Nothing is redirected or removed.

---

## Part 3 — The `ai-wearable` repository: what is actually true

This section exists because Phase 5 of the brief must not overstate the product. The
repository was cloned and read; nothing was built or executed.

**What the repo is:** a public, 7-commit, single-developer project (21–26 Nov 2026) containing
a **FastAPI Python backend** (~26,000 lines, 539 tests across 41 files) and an **Expo / React
Native app** (13 screens, wired to the real API, no mock data). Roughly 3,560 lines of
architecture and roadmap documentation.

**What works today, verified against live APIs or a real device:**

- Phone-mic capture: 45-second segments, SQLite outbox, offline queue, idempotent resumable
  upload, session closing only after the final segment lands. Verified on a real handset via
  Expo Go.
- Groq Whisper (`whisper-large-v3-turbo`) transcription with segment timestamps, run live.
- Schema-first LLM extraction into speech acts — every item carries an `act`, an `owner`
  (`unknown` is a legal answer), a verbatim `source_quote` and a confidence; items without a
  quote are dropped; relative dates are resolved deterministically in code, not by the model;
  extraction pinned to temperature 0.
- Memory with provenance, entity resolution, and **contradictions preserved as linked
  conflicts rather than overwritten**; person identity with aliases and merge; an
  utterance-grained index; bi-temporal facts with an `as-of` query and a change log.
- Tasks, **proposed** actions with reason and provenance, and an approval state machine in
  which approval is the only transition into execution, with idempotent execution.
- A capture-integrity receipt separating captured / gap / silent, and an open-loops ledger
  that never files an unattributed commitment against the user.
- Grounded Ask with mandatory citations and an enforced "I don't have that" on empty
  retrieval. Retrieval is **keyword-only** — there are no embeddings and no vector store.

**Partially built:** Google Calendar and Gmail execution (complete, idempotent HTTP code and
OAuth, but never run against a live Google project; Gmail off by default). Background
recording with the screen off (configured, needs a native build, unverified). Storage is JSON
files behind a repository Protocol — correct for one process, documented as failing at the
second.

**Owner voice enrolment deserves its own line.** The enrolment flow, the three-way verdict and
deletion are all implemented and tested, but the only shipping speaker-embedding driver is a
**fake that hashes audio bytes into a pseudo-random vector**. It is marked untrustworthy, so
it can never return "this is the owner". Nothing in this repository can identify who spoke.

**Not built at all — and this is the critical finding:**

> **There is no hardware in the repository.** No firmware directory, no schematic, no PCB, no
> BOM, no enclosure or CAD, no microphone, battery, LED or button part number. The only
> hardware string anywhere is the phrase "ESP32-S3". The firmware phase is marked **"skipped
> for now (band deferred by decision, 2026-11-21)"**, and the project's own notes flag BLE
> audio streaming from an ESP32 as "an unproven research task, not a planned feature".

Also absent: band device registration and heartbeat, live transcript streaming (the app
polls), diarization, embeddings, VAD, Postgres, and any deployment — no CI, no Docker, no
public URL.

### What this means for the wearable page

The brief already asks for hardware to be presented as *proposed prototype hardware*, which is
the right call and is what will be built. Two consequences follow, and I want them agreed
before I write a word of that page:

1. **The honest framing is "software-first".** The repository's own architecture document
   makes the argument far better than marketing could: *the band is not special — it is one of
   three clients of the same ingest API*, after the phone and file upload. The page should
   lead with a working phone-captured pipeline and present the band as the input device that
   is **designed but deliberately deferred**. That is both true and a stronger story than a
   vapourware device page.
2. **Specific components must be labelled as proposed, not fitted.** ESP32-S3, INMP441, the
   LiPo cell and so on are a proposed bill of materials, not parts in a built prototype. The
   3D band will be an **industrial-design proposal** and will be labelled as one. The page
   will carry a status token on every capability — `WORKING` / `IN DEVELOPMENT` / `PROPOSED` /
   `DEFERRED` — in the existing mono label style.
3. **Two claims the page must never make,** because the repo contradicts them: that the system
   recognises who is speaking, and that it sends email or creates calendar events today. Both
   are written but unproven; both are easy to imply by accident.

---

## Part 4 — Libraries: reviewed, chosen, rejected

Every version and licence fact below was checked against the npm registry today.

### Proposed additions — five packages

| Package | Version | Licence | Used for | Why this one |
|---|---|---|---|---|
| `gsap` + `@gsap/react` | 3.15.1 / 2.1.2 | Standard "no charge" licence — **all plugins, SplitText, DrawSVG, MotionPath and ScrollTrigger included, are free for commercial use** since April 2025 | Scroll timelines, pinned sections, particle flow along SVG pipeline paths, kinetic type, 3D camera moves | The only engine that does scrubbed scroll, SVG path motion and text splitting in one timeline system |
| `lenis` | 1.3.29 | MIT | Smooth scroll, driven from GSAP's single RAF loop | The standard pairing; integrates with ScrollTrigger without a second scroll handler |
| `motion` | 14.14.0 | MIT | Component-level enter/exit, layout and shared-element transitions | Already the dependency Magic UI, React Bits and Motion Primitives assume, so copy-in components work unmodified |
| `three` | 0.187.0 | MIT | WebGL | — |
| `@react-three/fiber` + `@react-three/drei` | 9.8.2 / 10.7.9 | MIT | The 3D band | **Verified:** R3F 9 declares `react: >=19 <19.4` and drei 10 declares `react: ^19` with `@react-three/fiber: ^9` — both match React 19.2 exactly. R3F 8 would not install. |

Copy-in sources, **no package installed and no default styling shipped**: **Magic UI**
animated-beam and border-beam maths for the pipeline and architecture diagrams; **React Bits**
text-reveal and particle-field techniques; **Motion Primitives** text-morph and animated-group
patterns. Each is reimplemented against the Audaxity tokens (`--signal`, `--ember`,
`--violet`, `--border`, Bricolage / Plex, 0.25rem radii). All three are MIT, and none of their
default appearance survives.

### Reviewed and rejected

| | Why not |
|---|---|
| **UI Layouts, Cult UI, Kokonut UI, Animate UI, Tween UI** | Everything they offer that this site needs is covered by GSAP ScrollTrigger plus the three copy-in sources. Adding them would put four libraries on one job, which the brief forbids. |
| **Cursify** (custom cursors) | Decorative. It explains nothing about Audaxity and adds desktop-only complexity. Rejected on "purpose over decoration". |
| **The standard Magic UI installer** | This project is Tailwind **v4** (CSS-first, no `tailwind.config.js`); the installer writes v3 config keyframes. Every animation will instead be ported by hand into `styles.css` as `@utility` / `@keyframes` blocks. |

### Motion token layer

One `src/lib/motion.ts` exporting the values already in use, so GSAP, Motion and CSS stay
identical: `ease: cubic-bezier(0.22, 1, 0.36, 1)`, durations `0.25 / 0.45 / 0.7 / 1.2s`,
staggers `60 / 90 / 120ms`, and a `prefersReducedMotion()` guard every timeline consults.

### Bundle policy

All five additions are route-level dynamic imports. Three.js, R3F and drei load only on
`/products/ai-wearable`, behind a lazy boundary with a skeleton, a static poster fallback when
WebGL is unavailable, and a tap-to-load gate on mobile. GSAP and Lenis load once after
hydration. Supabase is split out of the Minutes chunk at the same time. Before and after
client-JS figures will be reported.

---

## Part 5 — Implementation plan, on approval

**Stage 1 — Foundations and fixes**, no visual change: SSR-safe `KnowledgeNetwork`; an SSR
fallback for `Reveal`; the favicon path; mobile canvas clipping; `prettier --write`; the `any`
in the waitlist insert; the motion token file; GSAP and Lenis on one RAF loop; Supabase
code-split. Lighthouse captured before and after.

**Stage 2 — The live component library** in `src/components/live/`:
`ConversationToStructure` (hero demo), `PipelineFlow` (six-stage beam diagram),
`ArchitectureDiagram` (clickable nodes), `TaskApprovalDeck`, `MemoryGraph` (timeline plus
connected nodes), `FragmentScatter`. Each restyled to the tokens, each with a reduced-motion
static fallback, each paused when off-screen.

**Stage 3 — Home:** new hero, product tiles beneath it, reuse of every kept component, text
budget enforced at a headline plus one line.

**Stage 4 — `/products/ai-wearable`:** ten sections, the R3F band, exploded view, annotations,
scroll-driven camera, and the status-token honesty system described in Part 3.

**Stage 5 —** Minutes refine, `/platform` rebuild, `/trust`, the `/contact` form,
`/changelog`, `/careers`, nav and footer.

**Stage 6 — Testing:** build, lint, every route and link, keyboard pass, reduced-motion pass,
375 / 768 / 1440, clean console, bundle and Lighthouse before/after.

### Improvements proposed beyond the brief

1. **Make the simulation disclosure a site-wide component.** It already exists on `/minutes`
   and is better than anything in the 18 sites researched. Every simulated UI on every new
   page carries it.
2. **A status token on every capability** — `WORKING` / `IN DEVELOPMENT` / `PROPOSED` /
   `DEFERRED` — rendered in the existing mono `tech-label` style. Plaud and Bee score highest
   on honesty in the research precisely because they label per item rather than per page.
3. **`/trust` rather than consent buried in an FAQ.** Circleback's buried "records video by
   default" is the clearest cautionary example in the survey.
4. **Fix first paint.** It is currently the site's biggest measurable weakness, and it is
   invisible in a desktop screenshot.
