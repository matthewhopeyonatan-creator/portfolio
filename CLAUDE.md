# hope's grocer — Matthew Hope's portfolio

A product design portfolio themed as a grocery store ("hope's grocer"): projects are produce in
trays, graphics are posters on a shelf, the nav has a cart. Matthew designs in Figma; code
implements his designs faithfully.

- Figma file: `DbnQGTZoiTkrrOSdZe2pk1` (desktop frame is 1728px wide)
- Repo: `matthewhopeyonatan-creator/portfolio` (branch `main`)
- Hosting: Vercel project `prj_B4zwQpO3ISVDqxZxeWGtSUZpbhKP` — production deploys from `main`
- Live: hopesgrocer.com (www redirects to it; DNS on Squarespace, A @ 76.76.21.21, CNAME www → cname.vercel-dns.com) · also portfolio-ivory-one-okvhn31le5.vercel.app. matthew-hope.com (old Framer domain) was removed from the project in Nov 2026. Old Framer paths /crowdvolt, /shmood, /inky redirect in `next.config.ts`

## Matthew's rules — follow these every time

1. **Never pure black.** The ink colour is `#282828` (`--color-ink`). No `#000`, no `black`, no
   `rgba(0,0,0,…)` in new code — use `rgba(40, 40, 40, …)`.
2. **40px side margins** (`--gutter`; 20px on phones). Everything lines up on them. Vertical gaps
   that sit against a margin should visually match it (e.g. the hero headline's gap under the
   navbar equals the side margin at every window size).
3. **Don't change what he's already defined.** Only touch what the request is about. If a fix
   would alter an existing look, timing or layout he signed off on, say so and ask first.
4. **Motion is smooth and classy.** Subtle, purposeful, never gimmicky. See *Motion* below.
5. **Match Figma exactly** when implementing a frame — sizes, spacing, fonts, rotations.
6. He reverts things he doesn't like quickly. When an experiment is rejected, remove it fully
   (files, assets, CSS) rather than leaving it commented out.

## Stack

- Next.js (App Router) + React + TypeScript, **CSS Modules** (one `.module.css` per component).
  No Tailwind, no UI library. `framer-motion` is installed for gesture-driven motion only (the
  cart's slide-to-checkout, `components/cart/SlideToCheckout.tsx`); everything else stays CSS.
  `lucide-react` is available for small UI icons (keep Figma's own SVGs where they exist).
- Smooth scrolling: **Lenis** (`components/SmoothScroll.tsx`). Don't add CSS `scroll-behavior`.
- Scripts: `npm run dev`, `npm run build`, `npm run start`. Always `npm run build` before shipping.

## Layout units

- `--u` = `100vw / 1728` → 1 Figma px at the current width. Write sizes as `calc(N * var(--u))`,
  usually with a `max()` floor for small screens.
- `--hu` hero unit, `--tu` tomato scale (Hero), `--pu` project-popup unit, `--cu` cart unit,
  `--c` sticker-card unit — each = 1 Figma px inside that component.
- `--header-h` navbar height. Phones/portrait get their own `@media (max-width: 767px)` rules.

## Where things live

- `app/page.tsx` home · `app/receipt/page.tsx` checkout receipt · `app/globals.css` tokens + scroll reveals
- `data/site.ts` — nav links, projects, posters (`grocersSelects`), cart catalog
- `data/caseStudies.ts` — project case-study content
- `components/`
  - `Hero` — tomatoes (once each drops in it turns straight into a slow float, `tomatoFloat` on `translate`: a light 40% rise, a heavy 60% sink, each tomato at its own pace, stickers riding along, never paused), stickers (peel on hover → `StickerCard` story; each sticker's `name` is what the receipt shows as most viewed), Open-sign intro. Under the name: two lines (Regular 28/30) and a grey caps line (Figma 546:1666, `.nowLine`) — currently 25Madison, prev CrowdVolt (YC24), The Philadelphia Inquirer — each linking to its site. The grey line is 12px. The name's ink sits on the margins at every size: "M" on the side margin and the capitals the side margin's distance under the navbar (`.headline` top/left from `--name-size`). Tomato rules (Hero.tsx, `--push` on each tomato's `top`, stickers ride along): (1) they always reach the bottom of the screen — if the lowest tomato's solid colour stops short, all come down together until it runs 16px past the bottom edge; (2) no tomato's body comes up over the headline text — any tomato under the text column is lowered below the grey line
  - `SiteHeader` / `SiteFooter` — navbar hides on scroll down, shows on scroll up
  - `MenuDrawer` — phones: the navbar is the logo + three lines; they open this cart-style sheet (a scrolling MENU sign, about, projects, your cart → swaps to the cart, and the light / dark switch in its lower right — on phones the switch lives only here). Over an open case study its links fire `overlay:navigate` so the case study closes first
  - `ProjectCard` → `ProjectOverlay` — tray with plastic-wrap peel; a click opens the full-screen
    case study straight away (the old "Nutrition Facts" card preview was removed); `?project=slug`
    restores it on refresh
  - `ShelfTabs` — the homepage's folder tabs (Figma 558:742 / 558:1053), straight under the hero: "product design" (the project trays) and "visual design" (`GrocersSelects`); one ink outline in an SVG the window's width, Figma's points in px (×0.8 on phones), the open tab 10 taller with no line under it; every side shares one slant; the shape is drawn from eased numbers (`t` 0→1 and a hover lift per tab, exponential ease each frame, ~350ms) so a switch is one movement — one tab sinks as the other rises, the side between swings across, the baseline hands over — and a back tab lifts 4px under the mouse; straight lines are pixel-snapped (0.75 into the svg) so all 1.5px lines look the same weight, and the bar sits above the shelf so the baseline isn't half covered; the shelf rises in on a switch; `/#grocers-selects` opens the visual tab ; the short link hopesgrocer.com/visualdesign redirects to `/?tab=visual` (`next.config.ts`): the landing page from the top, intro and all, with the tabs already on visual design (ShelfTabs reads `?tab=` and tidies the address back to `/`); arrow keys move between tabs. The old Seasonal Picks / Grocer's Selects title rows are gone
  - Under the project trays and under the poster shelf (both tabs): `CartNudge`, 24 Regular, centred, 250 above and below the letters. With something in the cart: "There’s a souvenir waiting for you in [eyes] your cart" (cart cursor, a click opens the cart). With the cart empty: "Add something to [eyes] your cart for a souvenir" — the cursor is an up arrowhead (2px ink, no stem) and a click glides up to the tabs and opens product design (`shelf:open` event to `ShelfTabs`; "your cart" is then a link to `#seasonal-picks`). The eyes: a little hand-drawn tomato — Figma 561:737 (body, open at the top) and 561:740 (calyx with curled stem, filled ink), 1.8em wide, 1px ink lines (#282828, never black), body unfilled; the calyx drawn above the box — with two solid ink eyes that ease toward the pointer (`REACH`, exponential ease). The whole band is clickable; over it the system pointer hides for the drawn one (ink mask, so it follows dark mode) and the eyes follow it; "your cart" is the keyboard control, with the navbar cart's underline on hover
  - Visual design tab row (`visualProjects` in `data/site.ts`): two trays above the poster shelf, no tag pills — Heirloom (Figma 563:733: cover = greige panel with the red-and-green mark and red wordmark, `public/projects/heirloom/hero-v2.webp`) opens a normal case study (directory: Logo, Typeface, Color) whose sections are its brand boards, run together as one continuous stack (no section labels or gaps: `continuous` in ProjectOverlay), ending 100px above the footer with no tomato band (`boards` block in `data/caseStudies.ts`: the vector boards rebuilt from Figma 563:794 coordinates with Newsreader (opsz 13.5 / 16 for the alphabet) and Geist and the logo vectors, rendered at 2× as `*-2x.webp`; the two photo boards are Figma renders; stacked edge to edge at the column's width, rising out of a blur), plus a Brief line above the facts; Founders Golf Club (Figma 571:3188; cover = the magazines on slate, 571:3371, `public/projects/founders/hero.webp`, on the tray and atop the case study) is the same kind of continuous board stack (directory: Logo, Typeface, Color, Implementation): the Atelier Fleur Script pieces are Figma's own outlines (the font isn't available), Newsreader at Figma's automatic optical size (opsz = font size, max 72), Geist Light/ExtraLight, rendered at 2×; the colours board names Founders' real colours (Oxblood #600A0B, Fairway Green #1F361C, Walnut #25150A, Bunker Sand #E9CB9B, Cream #F5EEE1, Off White #F2F2F2, White #FFFFFF); the photo and three mock-ups are 1× Figma renders. Board-only case studies run in quarters, not thirds (text / tracker 1/4, preview / boards 3/4, `data-continuous` on `.intro` and `.study`, ≥768px)
  - `GrocersSelects` — poster shelf, the visual design tab (display only: posters aren't clickable and don't go in the cart)
  - `cart/` — `CartContext` (sessionStorage) + `CartDrawer` + `SlideToCheckout` (drag the handle across to check out: saves a receipt, empties the cart, goes to `/receipt`)
  - `Receipt` (Figma 146:168) + `Tilt` (card that tips under the pointer) + `ReceiptBack` (Figma 504:4934; it prints photo side up (a photobooth) and "flip me!" under the slip turns it to the order details: the grey square takes a webcam shot ("smile", straight away) or an upload — it opens on "Take photo or Upload"; phones get the system camera — and prints it black-and-white with noise and thin white streaks like a thermal receipt (the corner tomatoes are printed black-and-white too), gone on reload; under it "YOU’RE LOOKING HOPEFUL" with today's date and the visitor's city (`app/api/where` reads Vercel's IP-city header; NYC if unknown); both sides draw and download via a small icon bottom-right) — the receipt lists the basket, a Notes box the visitor types into, the thing they looked at longest (case study or sticker story) and their total time on the site (`lib/visit.ts`); visitors can draw on it with a marker (`useMarker`; red, mint `#00DBA4` in dark mode, the tilt lies flat while drawing; a clear icon fades in at the slip's bottom-left once there is ink, left out of the download); download (PNG via `html-to-image`) / share
  - Receipt page on wide screens (≥1024, Figma 533:1333): the slip prints in the middle, slides left (`--shift`, `slideOver`), "THANKS FOR COMING" + lede + contact icons (`contactLinks` in `data/site.ts`) slide in on the right, then the tomatoes fill in; narrow screens (<1024) keep the old receipt page: just the centred slip, no thank-you copy or links
  - `TicketmasterPhones` — CrowdVolt's ticket-batching screens rebuilt in code for the case study's
    Ticketmaster Flow (Figma 129:100): two loop while on screen (options get clicked through; a ticket
    moves between custom batches; the final choices get clicked through, each acting out what it means; the delivery ticket is sent off and the next slides in), plus the post-listing feedback center (CrowdVolt web file `9rCf0BMSB7gfBbdL1pANc8`, 14873:1228 / 14886:3593: `status-one`, `status-batch`; Check status gets tapped and the tickets refresh; icons in `public/projects/crowdvolt/status/`). Space Grotesk (`--font-cv`) is
    loaded only for these
  - `ReviewCheckboxes` — CrowdVolt's review popup (Figma 295:2889) rebuilt in code over its screenshot so it stays sharp when zoomed; loops on screen: zoom in on the bid-warning checkboxes, tick both (Place Offer lights up), zoom out, clear
  - `PhillyForYou` — the Inquirer case study's Philly For You phones (Figma 316:1390): five made-up stories (Wikimedia photos, AI-generated writer faces; credits in `public/projects/inquirer/pfy/CREDITS.md`) swiping up in a loop beside the paywall. Barlow Condensed / Source Serif stand in for the Inquirer's own faces (`--font-inq-cond`, `--font-inq-head`)
  - `InquirerProcess` — the Inquirer's mid-fi screens (rebuilt in code) and final-ish story screen, each with a paragraph under its box on why it wasn't implemented. Phone mock-ups in both shrink to ~68svh tall (`--pu-outer`)
  - `CursorTag` — "add to cart" tag (Figma 482:4673) trailing the bottom right of the mouse pointer over anything marked `data-cursor="cart"` (project trays, hero stickers); mouse only
  - `RevealOnScroll` — `data-reveal="up|tray|swipe|blur"` entrances (blur: about-page photos, same as the case-study figures), staggered by `--i`
- Dark mode — `lib/theme.ts` (`useTheme`, `setTheme`) puts `<html data-theme="dark">` on every page (kept while browsing, never saved: every load/refresh starts light); the
  switch (`ThemeToggle`) is the shop's hanging sign — Open (Figma 21:160) on the front, Closed (483:4699) on the back, set straight and shown small (`--s`) top right of the landing, the about page and the receipt only (not on case studies or 404; on phones it's in the menu sheet); it arrives by dropping onto its nail and swinging to a stop (`signHang`, in Hero.module.css with the headline and in ThemeToggle.module.css on the about and receipt pages); a click flips it round on its nail like a real hung sign — a damped spring (mass 1, stiffness 100, damping 10) played as WAAPI keyframes, picking up mid-swing if clicked again, with a slight sway on the nail; a crossfade with reduced motion. Sign art in `public/home/sign-*-straight.svg`; the strings are in code, in the ink. Dark tokens in
  `globals.css`: page `#141414`, ink `#edece9`, paper `#1f1f1f`; they're
  registered `@property` colours and the switch eases *them* once on `<html>`, so every colour
  changes in step — write see-through ink as `color-mix(in srgb, var(--color-ink) N%, transparent)`,
  never a hard-coded dark override. Single-colour icons (the cart) are CSS masks filled
  with `--color-ink`. Tomatoes go blue via Figma's gradient map (210:5014: white ·
  #1ABCFE · black by brightness), pre-rendered into `public/*/dark/`; stickers keep their colours.
  No View Transition (it froze the page and flashed), and no per-element colour transitions during
  the switch (nested text trailed behind). Tomatoes use `ThemedPair`: both versions stacked, crossfaded with opacity; the other
  theme's set loads once warmed (hovering the switch, or 2.5s after load with a mouse)
- Receipt log (Matthew only) — `/admin/receipts`: every checked-out receipt (basket, note, pictures of both sides of the slip with any drawing — the order side `receipts/<id>.png`, the photobooth side `receipts/<id>-back.jpg` — most viewed, time, rough location, device). `lib/visit.ts` `logReceipt` posts to `app/api/receipts` → private Vercel Blob store `hopes-grocer-receipts` (`receipts/<id>.json` + `.png`); `proxy.ts` puts `/admin` and `/api/admin` behind a sign-in page (`/admin/login` → `app/api/admin-login` checks `ADMIN_PASSWORD` and sets a hashed cookie, `lib/adminAuth.ts`). A Visitors tab (`?view=visitors`) lists every visit, checked out or not: `components/VisitLogger.tsx` sends `logVisit` (pages, time, what they looked at, cart left behind) to `app/api/visits` → `visits/<id>.json` whenever the tab is hidden or closed (at most every 20s)
- About page text matches the case studies: Light 24 on the case studies' unit (`--bu` = `min(100vw / 1526, 1.15px)`, in About.module.css), company names Regular 24, roles and dates 20 (16px floor on phones)
- About page Produce Recs (`ProduceRecs.tsx`) — this month's five in season, as text (names only)
- Case-study title section, a size down from Figma: title 32, intro Light 20, facts labels 16 / values 20; homepage tray titles 26 and subtitles 20 (phones 20 / 16)
- Case-study Impacts are a Nutrition Facts label (Figma 166:2457, block `nutrition` in `data/caseStudies.ts`: serving size, impact rows with figures and sub-rows, "If I had more time", footnote), set in Host Grotesk. The case study runs in thirds: intro text / tracker 1/3, preview / content 2/3, on the same columns
- Every case study ends on the receipt's three blurred tomatoes (`EndTomatoes` in ProjectOverlay, `.endTomatoes`, after `.study` so the tracker scrolls away before them and never touches them): big one left, a slightly smaller one well to the right, cut by the edge, the see-through one behind it; a full-width band under the text that the page stops partway down (soft tops uncut, cut at the bottom), then the site footer (its page links close the case study first via `overlay:navigate`)
- Case-study boxes (cards, step diagrams, the frames prototypes sit in) are filled `--color-box` (#e9e6dd; dark #2a2a2a) with no outline. Every prototype (phones, web screens, the live site, figures) sits in one: `.proto` in ProjectOverlay (items `.protoItem`, `--n` side by side, `--ar` each) or the phone components' own `.frame` — 40 above and below, artifacts no taller than `--proto-h` (globals.css), spread `space-evenly` (equal space left, right and between, at least 40)
- `/casestudy` (`app/casestudy`, `components/CaseStudyDeck` + `CaseStudyLanding`) — the interview presenter, not linked from the shop, noindex, from the portfolio slide deck (Figma Slides `r3rMWYUcp2aXOS6PhlEjSD`). The opening page is built, not a picture (`CaseStudyLanding`, title slide 1:103): three of the shop landing's tomatoes (no middle one; its NYU sticker moved onto the right tomato) and six stickers laid out as the shop's landing (Hero's boxes, 1728×961 artboard on the window's bottom edge, the same `--tu`-style scale as if under the navbar, stickers at 0.88 slid in from the sides, the same bottom-heavy float), with the text block on its own centred 1920×1080 stage (`--s`) — phones don't get Hero's phone layout yet; "Matthew Hope" in Atelier Fleur Bold, "Portfolio Slide Deck" Host Grotesk 24px tucked up under the name (−24 stage px), the pills 64 stage px under it (min 32px), the contact row 24px from the top and sides; pills 180×52 stage px, 32 apart; two pills under the subtitle: 1 white → 25Madison (`#25madison`), 2 ink → CrowdVolt (`#crowdvolt/N`). The 25Madison pages (`components/MadisonSlides`, so far one slide, Figma 592:7859): #f3f3f3, a sunrise of three blurred circles (#ff5c00, #ff5900, #7f1515) centred on the window's bottom edge that rises in from below on opening (`sunrise`, 2.6s `--ease-intro`; the blurs and the dark core's drop were fitted to Figma's render, since a browser's blur spreads differently), then "KAI" Geist Medium 48 over "Branding for non designers" Light 32 on the left margin and "Internal Tools @ 25madison" Light 32 on the right, the bottom row on the 40px bottom margin (Geist `--font-geist`, loaded only on /casestudy); `--kw` / `--k` as in the CrowdVolt pages. The CrowdVolt pages (`components/CrowdVoltSlides`): the slides built as elements on a stage with a fixed 40px margin (`--s` = min((100vw − 80px)/1840, (100dvh − 80px)/870) still sizes the stage), Host Grotesk, #edece9 on #191919, red #f93636. Every slide is from the portfolio Figma file, in frame units: `--kw` = 1 px of the 1728 × 1117 frame across the width (the cover, the progress bar), `--k` = the same held also to the room above the bar (≤ (100dvh − 64px − 55kw)/980) — `mid()` places across on `--kw` (compositions always spread out to the 40px side margins) and sizes / places down on `--k` (on a short window things get smaller, not narrower), centred vertically between the 40px top margin and 24px above the bar (frame y 558.5 on that centre; the chores slide uses 537): the cover 580:3134 (`CoverSlide`: three lines Host Grotesk 188.5, ticket stubs `ticket-stub.svg` — left one slides in from off screen left, then the stacked two from the right, 140ms apart; then the bottom row on the 40px bottom margin, Light 40px: MATTHEW HOPE, "fooooooooooooooooooor" typing out letter by letter, then CROWDVOLT; no meta row), 580:3142 (`MarketSlide`, step understanding: "CrowdVolt is a secondary ticket marketplace" Bold 128 centred with the CrowdVolt app icon inline and five more app icons around it, `public/casestudy/crowdvolt/app-*.webp`, 31.245 corners, bobbing) 581:3197 → 581:3214 (`TicketmasterSlide`, from here the step is "the problem", one `group` over two steps: "Ticketmaster complicates this" with the Ticketmaster icon inline, centred; the next step moves it up 75 and "A big preference for manual transfer", Regular 32 white, comes in under it) and 581:3251 → 581:3363 (`ChoresSlide`, one group over 13 steps: "soooooooo" Bold 128 types itself out top left; each click deals the next of eleven chore cards (`CHORES`: #e5e5e5 / #352e9d, padding 100 × 120, corner 24, Medium 32, Figma's turns) on top of the pile (no dimming); the last step slides every card off the side it's nearest (and the "sooo" off the left), showing "JUST SEND US THE TICKETS!" Bold 98, white, centred). Then 582:3397 → 582:3428 (`NeedsSlide`, step the needs, one group over two steps: the transfer flow — five boxes, Regular 32, filled with the page colour — with the red CrowdVolt Inventory elbows; the next step slides its pieces off left and right (outer ones first, `lagFor`) to show "COMPREHENSIVE, EFFICIENT, REDUCE ERRORS, SELLABLE" Bold 128 underneath) and 582:3459 → 582:3482 (`SketchSlide`, step get to designing!, one group over two steps: Operations / Design / Engineering, Inter 40 white (`--font-inter`, loaded only on /casestudy), branching on 1px lines, centred; the next step lifts the diagram (−204, −223) and the big sketch photo (`sketch-2.webp`, 738 × 453, corner 24) rises in beside it; 582:3459's two small photos were removed). Then, all in frame units: 582:3502 → 582:4627 → 582:5179 (`Iter1Slide`, one group over three steps: the batching screens drawn at Figma's size (`NPhone`, `--pu` = 0.934 k) — `explore-6-check` and `explore-4` with the "Why group tickets?" sheet over its foot (`group-tickets.webp`, rendered from Figma 582:4061) — then white rings (`Ring`, 1px, corner 24, placed from the phone they ring) pick out the options, the checkbox and the sheet, then it all drops to 30% under "THEY'RE USERS, NOT EMPLOYEES"), 582:5726 (`OptimalSlide`: "the optimal user does not exist" and eight seller types, Regular 32 caps), 582:6290 (`Iter2Slide`: `sell-v2-check` and `final-delivery`, ringed). The deck's phones are still (`TicketmasterPhones still`: no loops, each in its Figma state) and clickable — options pick, batch 2's +/− move tickets, the checkbox ticks, Check status refreshes; those clicks don't step the deck. Each centred composition is centred on its own bounding box in the room above the bar (`--ref` on the slide = its Figma centre y), 582:7154 (`OutcomeSlide`: conduct manual transfer → Success/Error (red) → payout / transfer failed), 582:7492 (`NeedsTwoSlide`), 582:7528 (`ErrorSlide`: `status-error`), 582:7658 → 582:7795 and 582:7808 → 582:7823 (`LiftSlide`, two steps each: each step centred on its own: the title alone, then the title moving up as a Regular 32 line comes in) and 582:7836 (`LearnedSlide`: three numbered columns). Next past the last slide goes back to the case-study home page. The deck's extra screens live in TicketmasterPhones as additive variants (`explore-6-check`, `sell-v2-check` (iteration 2's wording, taller, with its checkbox), `status-error` (the Transfer error card)); the shop's case study keeps the originals. The old deck layouts are gone. Progress bar (Figma 580:3168, replaced the old footer; made slimmer: 28 tall with its bottom where Figma's is, 27 above the window's edge, label 15, chevrons 20 either side — it and the chevrons sit inside the 40px margin): fills (scaleX, white → #282828 → #999 at 50%) over the length of the whole presentation — a stepped slide (a `group`) counts once, its steps filling its share and names the slide's `step` of six — understanding · the problem · the needs · get to designing! · making sure it works · what i learned (`STEPS`); hovering it (mouse) shows the slide under the pointer as a preview above it (the slide drawn full size and scaled to 18%, #2a2a2a card, 12px corners, no stroke) and a click jumps to that slide's start (`onJump`); chevrons step (`onNav`); hidden on the cover. Centred compositions (`mid()`) centre in the space above the bar, not the whole window. Motion: each piece rises in by its order (`--d`, 70ms apart), lines wipe on with clip-path, big lines rise out of their own line, app icons bob, the outgoing slide fades and drifts away in 280ms, `--dir` flips it going back; a fade with reduced motion. Arrows / space / click (left third = back) / the bar's chevrons, esc home, F full screen
- `lib/intro.ts` — the Open-sign intro plays **only** on a first load/refresh of `/`; navigating
  back home skips it (`shouldSkipIntro`, `.skip` in Hero)

## Navigation behaviour (keep working)

- Navbar: about → `/about` · projects → `/#seasonal-picks` (the tabs; no graphics link: the poster shelf is the tabs' visual design side)
- Logo on `/` scrolls to top; elsewhere it links home. Cross-page section links land on the section.

## Motion

Shared tokens in `app/globals.css` — use these, don't hand-type new cubic-beziers:

| Token | Use |
| --- | --- |
| `--ease-out` `cubic-bezier(0.23, 1, 0.32, 1)` | UI entering/exiting, hover |
| `--ease-in-out` `cubic-bezier(0.77, 0, 0.175, 1)` | things moving on screen |
| `--ease-drawer` `cubic-bezier(0.32, 0.72, 0, 1)` | cart sheet |
| `--ease-intro` `cubic-bezier(0.16, 1, 0.3, 1)` | page load-ins, scroll reveals |
| `--ease-peel` `cubic-bezier(0.3, 0.7, 0.2, 1)` | sticker / plastic peel |
| `--ease-pop` `cubic-bezier(0.3, 1.6, 0.5, 1)` | playful overshoot (cart hop, dots) |
| `--dur-press` 160ms · `--dur-hover` 250ms · `--dur-exit` 240ms | |

- Animate `transform` and `opacity` (and `clip-path`) only — never `width/height/top/left/
  font-size/margin`. For size changes use FLIP (see `ProjectOverlay.tsx` `toggle`).
- Closing is quicker than opening, and exits mirror their entrance.
- Hover motion goes inside `@media (hover: hover) and (pointer: fine)`; add `:active` press
  feedback (`scale(0.97)`, `--dur-press`) to clickable things.
- Every animation has a `prefers-reduced-motion` fallback (gentler — a fade — not nothing).
- The hero intro (Open sign, tomato drops, headline rise) and the peels are hand-tuned; leave
  their timings alone unless asked.

## Assets

- Images in `public/` as WebP/SVG. Hero tomatoes use `unoptimized` on `next/image` (the optimizer
  softened them). If an image looks stale after replacing it, rename the file — the optimizer
  caches by path.
- Blurred SVGs need padded viewBox/filter regions or the blur gets clipped at the edge.

## Checking work

- Build, then check in a real browser at a few widths (1728, 1440, 1280, ~900, 390 phone).
- When using `next start` for tests, use a fresh port each run — a stale server serves old chunks.
- Re-check the navigation behaviour above after touching links, scroll or popups.

## Shipping

- Commit to `main` with a plain-English message of what changed visually, push, and production
  deploys on Vercel. Tell Matthew in one or two lines what changed and where to look.
