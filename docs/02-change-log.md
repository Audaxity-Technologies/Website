# Audaxity site upgrade — change log

Companion to [01-research-and-audit.md](01-research-and-audit.md).

---

## Kept untouched

The design-token layer, `blocks.tsx` primitives, and every component the audit
rated as already good: `LensDemo`, `SolutionDemo`, `InformationDecay`,
`MinutesDemo`, `MasterCaptureOverview`, `RAGChatbot`, `AnnouncementDetection`,
`TeacherDashboard`, `WeeklyPlanner`, `HODDashboard`, `TeachingQualityReview`,
the waitlist form's behaviour, and the `/about` and `/vision` pages' substance.

No colour, font, radius or spacing token was changed or added.

---

## Fixed

| | |
|---|---|
| **SSR crash** | `KnowledgeNetwork` read `document` during render, so `/platform` served an empty `<main>` and the homepage hero was blank until hydration. The theme is now read inside the effect. Server-rendered homepage HTML went from 14 KB to 75 KB. |
| **First paint** | `.reveal` was `opacity: 0` with no fallback. It is now visible by default and hides only under `html.js`, a class set by a pre-paint script — so the server-rendered page is visible to crawlers and on slow connections, with no flash. |
| **Theme flash** | `data-theme` was applied in a React effect. The same pre-paint script now sets it, and `ThemeToggle` only syncs its icon. |
| **Scroll-jacking** | `ScrollNetwork` called `preventDefault` on every wheel and touchmove event until its animation completed, locking the homepage. It now reads scroll position instead. |
| **Mobile clipping** | Network labels ran off the right edge at 375px. Labels now flip to the inside when they would clip; measured horizontal overflow at 375px is 0. |
| **Favicon** | `href="/logo_ico_dark"` → `/logo_ico_dark.ico`. |
| **Lint** | 1,645 problems → 0 errors (10 pre-existing `react-refresh` warnings in shadcn/ui files remain). |
| **Dev-only R3F crash** | TanStack Devtools injects `data-tsd-source` into every JSX element; R3F forwards props to three.js objects and throws on it, killing the 3D scene in development. `vite.config.ts` adds the band directory to the injector's own exclude list — order-independent, and click-to-source is preserved everywhere else. Production was never affected. |
| **Dead components in embedded contexts** | Animations were gated on `document.hidden`, which reports hidden whenever a page is unfocused or embedded — leaving the hero demo frozen and canvases blank where they were plainly visible. Scripted sequences and canvas loops now key off intersection alone. |
| **WebGL context churn** | The 3D viewer unmounted whenever it scrolled off, destroying and rebuilding the GL context. It now stays mounted and idles its frameloop instead. |

---

## Added

**Live components** (`src/components/live/`) — six, each replacing prose:

- `ConversationToStructure` — the hero. A conversation streams in and leaves as
  commitments, decisions and requirements; hovering a result highlights the
  exact line it came from, which is the product's real contract.
- `PipelineFlow` — Capture → Understand → Remember → Prepare → Approve → Act,
  with the approval gate drawn as a gate.
- `ArchitectureDiagram` — clickable nodes, each labelled with its real status.
- `TaskApprovalDeck` — the co-founder scenario, operable: approve, edit or
  reject, with the counter moving only when you do.
- `MemoryGraph` — Monday → Wednesday → Friday, with the Friday question
  answered from the first two and citing both.
- `ProductTiles` / `PrincipleStack` — the two products, and six principles that
  were six paragraphs, each now opening as a worked before-and-after.

**3D band** — `three` + `@react-three/fiber` + `@react-three/drei`, procedural
geometry: domed graphite enclosure, flat tapered strap on a planar wrist
ellipse with adjustment holes, two microphone ports, a tactile button, an
emissive recording LED, concealed magnetic contacts, a seam and a small mark.
Five camera views, exploded view, indicator toggle, drag-to-rotate, idle
rotation, per-part annotations with a keyboard-reachable part list, a drawn SVG
fallback when WebGL is unavailable, and a tap-to-load gate on small screens and
under reduced motion.

**Pages** — `/products/ai-wearable`, `/trust`, `/changelog`. `/contact` gained a
real form on the waitlist's existing Supabase path.

**Honesty system** — `StatusToken` (`Working` / `In development` / `Proposed` /
`Deferred`) on every capability, and the `/minutes` simulation disclosure
promoted to a shared component used on every simulated interface.

**Surface rhythm** — `surface-cream`, `surface-paper` and `surface-deep`
utilities and a `tone` prop on `Section`, so pages alternate between ivory,
cream, white and one inverted band. On the light theme the accent band goes
near-black; on the dark theme it lifts instead, since a darker band on a dark
page reads as a hole rather than emphasis. No new colours — only steps already
in the palette.

---

## Removed, after the "keep it minimal" instruction

- **`FragmentScatter`** and the wearable page's problem section — the homepage
  already makes that case with `InformationDecay`. Two components, one job.
- **`/products` index** — tiles plus a diagram already on the homepage. The nav
  dropdown goes straight to the two products.
- **`/careers`** — a page saying there are no open roles is filler.
- The Minutes page's three paragraph-plus-six-bullet blocks, and its emoji-in-
  gradient-cards problem section, which belonged to no part of the design
  system.

---

## Libraries

| Package | Version | Licence | Where |
|---|---|---|---|
| `gsap` + `@gsap/react` | 3.15.1 / 2.1.2 | Standard "no charge" — all plugins free for commercial use since April 2025 | Scroll timeline driver, paired with Lenis |
| `lenis` | 1.3.29 | MIT | Smooth scroll, advanced from GSAP's ticker so there is one RAF loop; off on touch and under reduced motion |
| `motion` | 14.14.0 | MIT | Installed as the dependency the copy-in component sources assume |
| `three` | 0.187.0 | MIT | The band |
| `@react-three/fiber` + `@react-three/drei` | 9.8.2 / 10.7.9 | MIT | The band. R3F 9 requires React 19, which this project is on |

Magic UI's animated-beam technique, React Bits' reveal patterns and Motion
Primitives' transition patterns were used as references and reimplemented
against the Audaxity tokens. No component library package was installed, and no
library default styling ships. Cursify, UI Layouts, Cult UI, Kokonut UI,
Animate UI and Tween UI were reviewed and not used.

### Bundle

| | Before | After |
|---|---|---|
| Homepage initial JS | ~414 KB | ~425 KB |
| `/minutes` route chunk | 278 KB | 57 KB |
| Supabase | in the Minutes chunk | 214 KB, loaded on first form submit |
| GSAP + ScrollTrigger + Lenis | — | 135 KB, after hydration, desktop only |
| 3D viewer | — | 1,010 KB, wearable page only, behind a gate |

The homepage costs 11 KB more than before; `/minutes` costs 221 KB less.

---

## Lighthouse

Measured with Lighthouse 12 against a production build served by Node
(`NITRO_PRESET=node_server`), default mobile emulation, same machine and
settings for both runs. "Before" is commit `7c76368`, built from a worktree.

| | Before | After |
|---|---|---|
| Performance | 65 | **75** |
| Accessibility | 95 | **96** |
| Best practices | 96 | **100** |
| SEO | 100 | 100 |
| First Contentful Paint | 4.1 s | **3.8 s** |
| Largest Contentful Paint | 5.3 s | **4.6 s** |
| Total Blocking Time | 270 ms | **10 ms** |
| Cumulative Layout Shift | 0.001 | **0** |

No metric regressed. The large Total Blocking Time drop comes from removing
the scroll hijack and the per-frame work it forced; the LCP improvement comes
from fixing the SSR crash, so the page no longer waits for hydration to show
anything.

The last run also found the Google Fonts stylesheet holding first paint for
~1.2 s. It is now appended from a small inline script with `media="print"`
and swapped to `all` on load, which took FCP from 4.1 s to 3.8 s. There is
deliberately no `<noscript>` stylesheet fallback: React 19 hoists any
stylesheet it finds in the tree, `noscript` included, back into the head as a
render-blocking one.

### Still on the table

- **Text compression, ~378 KiB.** An artifact of the local Node preset, which
  does not gzip. The production target is Cloudflare Workers, which
  compresses responses — worth confirming on the deployed site rather than
  taking on trust.
- **`public/brand/band-poster.png` is 250 KB.** Below the fold on one page, so
  it does not affect the numbers above, but it should be WebP or AVIF.
- **Unused JavaScript, ~163 KiB.** The React and router baseline.

---

## Not done

- **Reduced motion is implemented but only partly verified.** Every animated
  component takes a `prefers-reduced-motion` path and the global CSS block
  covers the rest, but the browser pane available here cannot emulate the
  setting, and stubbing `matchMedia` only reaches components that remount
  afterwards. It has not been seen end to end.
- **Keyboard navigation was checked and passes**, with one caveat: the skip
  link comes first, the tab order follows the visual order, and no control is
  unnamed — but the products dropdown panel was not exercised with a real
  keyboard, only queried.
- The band's materials and lighting were tuned against the dark theme; the
  light theme was not re-checked after the design-direction work landed.
