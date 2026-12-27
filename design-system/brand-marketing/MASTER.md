# Brand Marketing Design System — Full-Page Home Architecture (`https://lusion.co/` Parity)

> Source of truth: Live audit of `https://lusion.co/` across the complete vertical scroll journey (`0% → 100%`), synced with `src/styles/tokens.css`, `src/types/home.ts`, and `src/data/homeContent.ts`.
> Scope: Entry Preloader → Sticky Header + Scroll Progress Rail → Floating Menu Stack → Hero + `#555A66` 3D Stage → Bold Ideas & Morphing Showreel → Featured Work (12 Projects) → Goal & 3D Astronaut Tunnel → Ending CTA → Site Footer → Bottom Next-Page Strip.

---

## 1. Three-Tier Token Hierarchy

### Tier 1 — Primitive Tokens
Raw design values defined in `src/styles/tokens.css`:

| Token | Value | Role / Provenance |
|---|---|---|
| `--prim-color-off-white` | `#F0F1FA` | Light editorial shell background (`Hero`, `Showreel`, `Featured`, `Goal` intro, `NewsletterForm` input) |
| `--prim-color-white` | `#FFFFFF` | Pure white surface (`Footer`, `MenuOverlay` cards, `Newsletter` card, `OUR APPROACH` pill, `EndCta` text & pill) |
| `--prim-color-dark-white` | `#E4E6EF` | Secondary header pill resting fill (`Audio`, `MENU`) |
| `--prim-color-black` | `#000000` | Primary light-mode ink, `Preloader`, `LABS` card, `Goal` tunnel & `EndCta` backdrop |
| `--prim-color-ink` | `#0D0E13` | Deep charcoal ink alias |
| `--prim-color-stage` | `#14151B` | Dark modal surface |
| `--prim-color-grey-blue` | `#2B2E3A` | `LET'S TALK` resting pill fill |
| `--prim-color-hero-stage` | `#555A66` | Hero 3D WebGL stage slate-grey backdrop |
| `--prim-color-void` | `#0A0B14` | Dark video decoding surface |
| `--prim-color-blue` | `#1A2FFB` | Cobalt electric primary accent (`BlueRibbonCanvas`, `PlayReel` hover, `OUR APPROACH` hover, `NewsletterForm` focus/success) |
| `--prim-color-dark-blue` | `#071BDF` | Deep cobalt accent |
| `--prim-color-header-blue` | `#0016EC` | `LET'S TALK` hover fill |
| `--prim-color-blue-sky` | `#4A66FF` | Ribbon highlight & underline sweep end stop |
| `--prim-color-cyan` | `#36C2FF` | Goal sweeping ribbon, Neon Hyper-Tunnel, End CTA underline gradient |
| `--prim-color-magenta` | `#FF2A9D` | Showreel warp tint & Neon Hyper-Tunnel ring accent |
| `--prim-color-lime` | `#C1FF00` | Bottom `ScrollNavFooter` active progress fill |
| `--prim-color-footer-nav` | `#121416` | Bottom `#scroll-nav-section` surface |
| `--prim-color-nav-track` | `#34393F` | Bottom `#scroll-nav-section` progress track |
| `--prim-font-sans` | `DM Sans` (`400`–`700`) | Primary editorial & display grotesque typeface |
| `--prim-font-mono` | `IBM Plex Mono` (`400`, `500`) | Timecodes, tabular counters, technical labels |
| `--prim-radius-menu` | `10px` | Floating `MenuOverlay` card stack radius |
| `--prim-radius-sm` | `12px` | Compact interactive controls |
| `--prim-radius-card` | `15px` | `FeaturedWork` project card image frame radius |
| `--prim-radius-input` | `16.2px` | `NewsletterForm` input field radius |
| `--prim-radius-lg` | `20px` | Hero 3D stage, Showreel video frame, Goal tablet frame |
| `--prim-radius-pill` | `9999px` | Full capsule pills & circular buttons |
| `--prim-ease-reveal` | `cubic-bezier(0.16, 1, 0.3, 1)` | Masked split-line reveal & modal entrance |
| `--prim-ease-sweep` | `cubic-bezier(0.76, 0, 0.24, 1)` | Curtain wipes, underline sweeps & progress fills |
| `--prim-ease-hover` | `cubic-bezier(0.35, 0, 0, 1)` | Rolling text, pill shifts & arrow slide-ins |

### Tier 2 — Semantic Layout & Surface Tokens

| Token | Value / Maps To | Role |
|---|---|---|
| `--base-padding-x` | `max(5vw, 40px)` (`20px` `< 768px`) | Outer horizontal gutter across header, grids, and footer |
| `--base-padding-y` | `clamp(30px, 4vw, 50px)` (`22px` `< 768px`) | Outer vertical frame padding |
| `--grid-gap` | `2vw` (`12px` `< 768px`) | 12-column editorial grid gutter |
| `--grid-space` | `calc((100% - 11 * var(--grid-gap)) / 12)` | Single grid column width |
| `--cross-size` | `clamp(0.875rem, 1vw, 2rem)` | Crosshair `+` marker sizing |
| `--global-border-radius` | `20px` (`16px` `< 768px`) | Primary stage & video frame corner radius |
| `--sem-bg-canvas` | `var(--prim-color-off-white)` | Global `#F0F1FA` light surface |
| `--sem-bg-elevated` | `var(--prim-color-dark-white)` | Elevated light pill fill (`#E4E6EF`) |
| `--sem-bg-cta-dark` | `var(--prim-color-grey-blue)` | Dark header pill fill (`#2B2E3A`) |
| `--sem-bg-cta-hover` | `var(--prim-color-header-blue)` | Dark header pill hover (`#0016EC`) |
| `--sem-bg-preloader` | `var(--prim-color-black)` | Full-viewport entry curtain (`#000000`) |
| `--sem-bg-media-fallback` | `var(--prim-color-void)` | Video fallback backdrop (`#0A0B14`) |
| `--sem-ink-primary` | `var(--prim-color-black)` | Primary dark ink (`#000000`) |
| `--sem-ink-inverse` | `var(--prim-color-white)` | Primary light ink (`#FFFFFF`) |
| `--sem-accent-primary` | `var(--prim-color-blue)` | Signature cobalt accent (`#1A2FFB`) |

### Tier 3 — Full-Page Section & Component Architecture

| Section / Component | Exact Geometry, Surface & Behavior |
|---|---|
| `Preloader` | `100vw × 100svh`, `#000000`, bottom-left `000 → 100` tabular counter (`clamp(72px, 8vw, 200px)`, `line-height: 0.75`), centered progress bar morphing into angled two-segment `L` mark, diagonal split-curtain exit (`<= 1400ms`). |
| `SiteHeader` & `BrandWordmark` | Fixed top chrome with un-isolated `BrandWordmark` (`#FFFFFF` + `mix-blend-mode: exclusion`) so it adapts seamlessly over `#F0F1FA`, `#FFFFFF`, `#000000`, and `#121416`. Right cluster: `AudioToggleButton` (`44.8×44.8px`), `LET'S TALK` (`44.8px` height, opens `ContactModal`), `MENU`/`CLOSE` (`44.8px` height). |
| `ScrollProgressRail` | Fixed right-edge `6px × 180px` track (`rgba(128,128,128,0.18)`) with `36px` contrast-adaptive thumb tracking normalized scroll progress `0..1`. |
| `MenuOverlay` | Top-right floating card stack (`326px` desktop, `border-radius: 10px`): Card 1 (`HOME`, `ABOUT US`, `PROJECTS`, `CONTACT` with `.menu-card-link` rolling text + arrow), Card 2 (`Subscribe to our newsletter` + `NewsletterForm`), Card 3 (`#000000` `LABS` card with Lucy mascot + `↗`), Card 4 (mobile-only `Let's talk` card `#header-menu-talk`). |
| `HeroSection` | `#F0F1FA`, `min-height: 100svh`, 12-column grid, 3-line display headline (`clamp(22px, 2.5vw, 36px)`, `col-start-4 col-span-6`), `#555A66` slate-grey 3D WebGL stage (`border-radius: 20px`) with hollow-bore 6-arm tubular crosses, bottom `SCROLL TO EXPLORE` + 4 `+` crosshairs. |
| `ShowreelSection` | `#F0F1FA`, `"Bold Ideas, / Brought to Life"` (`clamp(44px, 10vw, 144px)`), scrubbed word-highlight copy (`rgba(0,0,0,0.32) → #000000`), `OUR APPROACH` pill (`#home-goal`), cobalt `BlueRibbonCanvas` alpha-loop, morphing `2:1` showreel video (`public/videos/showreel.mp4`), 5 top & 5 bottom `+` crosshairs, magnetic `PLAY [pill] REEL` opening `ShowreelModal`. |
| `FeaturedWorkSection` & `ProjectCard` | `#F0F1FA`, `Featured Work` (`clamp(48px, 8vw, 115.2px)`), 2-column grid of 12 `ProjectCard`s (`aspect-[634/400]`, `border-radius: 15px`, hover zoom + pointer 3D tilt, scramble tag line, `.project-card-arrow` + `.project-card-title` slide), `ProjectPreviewModal`, and `SEE ALL PROJECTS` filterable drawer. |
| `GoalTunnelSection` & `GoalTunnelCanvas` | Light `#F0F1FA` intro (`Where Creative Ideas Become Immersive Experiences`, 2 editorial paragraphs, `#36C2FF → #1A2FFB` ribbon) transitioning via tilted tablet (`public/images/tunnel/earth_landscape.jpg`) into full-viewport `#000000` pinned Three.js Astronaut + Greeble Corridor + Neon Hyper-Tunnel + Shattered Glass Portal (`"STEP INTO A NEW WORLD / AND LET YOUR / IMAGINATION RUN WILD"`), with WebGL fallback & reduced-motion support. |
| `EndCtaSection` | `#000000`, `min-height: 100svh`, CSS/2D-canvas `stickers.png` sprites + prismatic SVG diamonds, 5 white `+` crosshairs, `"IS YOUR BIG IDEA READY TO GO WILD?"`, giant `"Let's work / together!"` CTA with `.lusion-end-underline` accent opening `ContactModal`, and bottom `"CONTINUE TO SCROLL"` white pill (`238×53px`). |
| `SiteFooter` | `#FFFFFF` surface, 12-column grid: Bristol address, social links (`Twitter / X`, `Instagram`, `Linkedin`), `hello@lusion.co` / `business@lusion.co`, `"Subscribe to / our newsletter"` + shared `NewsletterForm` (`#F0F1FA`, `border-radius: 16.2px`), bottom bar (`©2026 LUSION Creative Studio`, `R&D: labs.lusion.co`, `Built by Lusion with ❤️`), and `54×54px` `#000000` scroll-to-top circle. |
| `ScrollNavFooter` | `#121416` interactive bottom strip (`KEEP SCROLLING / TO LEARN MORE`, `ABOUT US`, `NEXT PAGE` + `146×4px` `#34393F` track with `#C1FF00` fill + `→` + 5 white `+` crosshairs) smooth-scrolling to `#home-goal`. |

---

## 2. Reusable Interaction & Utility Classes (`src/styles/tokens.css`)

- `.rolling-text` / `.rolling-text__track` / `.rolling-text__line`: Dual-line vertical text swap on hover/open.
- `.menu-card-link` / `.menu-card-link__roll` / `.menu-card-link__track` / `.menu-card-link__line` / `.menu-card-link__arrow`: Menu card dual-line roll + right arrow slide-in.
- `.project-card-arrow` / `.project-card-title`: Project card left-to-right arrow entrance and title offset.
- `.lusion-end-underline`: Animated segmented cobalt-cyan-white underline bar on hover/focus.
- `.lusion-approach-cta`: Pill CTA with expanding dot fill and sliding white arrow.
- `.play-pill-sweep`: Bottom-up `#1A2FFB` sweep inside `PLAY [pill] REEL`.
- `.blue-line-sweep`: Signature cobalt underline sweep.

---

## 3. Motion, Accessibility & Verification Rules

- All GSAP ScrollTrigger timelines live inside `gsap.context()` with deterministic cleanup; Lenis syncs via `gsap.ticker` with `lagSmoothing(0)`.
- `NewsletterForm` and `ContactModal` perform strictly client-side validation and local confirmation with zero external network POSTs.
- All animations respect `@media (prefers-reduced-motion: reduce)` (`transition-duration: 0.01ms` and static canvas fallbacks).
- WebGL contexts stay capped at two (`HeroSection` + `GoalTunnelCanvas`); `EndCtaSection` uses CSS/2D Canvas + SVG only.
- Zero horizontal overflow (`scrollWidth <= innerWidth`), zero console/page errors, and zero broken media at `1440×900` and `375×812`.
