# Moaz Dawalibi — design foundation

29 November 2026 · Phase 1 proposal, awaiting owner visual approval.

## Art direction: the person and the system

The portrait is the human anchor. Large, close-set name typography gives it an editorial counterweight. The MD sculpture shares the photograph's space and clears the face, then reorganizes into connected application paths. Black space separates ideas; violet identifies an interaction or a piece of light. The personal identity is independent from BASMA's company identity.

The composition uses no card grid, decorative badges, stock illustration, fake console, gradient page background or rounded-container system. Its visual assets are the supplied portrait and original vector/procedural geometry. The permanent quality policy in AGENTS.md applies to future phases as well.

## Identity

`assets/md-explorations.svg` retains three editable studies. Separate stems made the mark too wide; an angular D lost letter recognition. The selected shared-stem form gives M and D one structural edge. A diagonal valley identifies the M, while a rounded open counter distinguishes D. The mark is never mirrored in Arabic.

Masters: `apps/web/public/identity/md-monogram.svg` and `md-monogram-dark.svg`. Favicon: `md-favicon.svg`. The viewBox is 96 × 64, the master stroke 8 units. Clear space is at least one stroke around the mark. The square favicon strengthens the stroke to 9 units. Use monochrome at 16–32 px; violet belongs in the scene, not in every logo. The original editable paths remain in the files, not converted into a bitmap.

The scene samples the same shared-stem construction with an elliptical approximation for the D curve. It is a volumetric interpretation of the mark rather than an unrelated decorative object.

## Color

| Token | Value | Use |
| --- | --- | --- |
| `--color-bg` | `#050507` | Page and scene environment |
| `--color-secondary` | `#101014` | Mobile navigation |
| `--color-surface` | `#16161C` | Quiet hover surface |
| `--color-text` | `#F5F5F7` | Primary type and monogram |
| `--color-muted` | `#9696A3` | Secondary copy |
| `--color-border` | `#24242C` | Nonessential dividers |
| `--color-accent` | `#A855F7` | Identity accent reference |
| `--color-electric` | `#7C3AED` | Deeper particle light reference |
| `--color-highlight` | `#C084FC` | Main CTA, keyboard focus, selected type |

CTA text is dark `#140820` on highlight violet; do not put small white text on the bright violet button. Border color is decorative, not the sole way to identify a control. Text links retain an underline. Hover adds a brighter border or text, never a glow around every element. Particle highlights vary from deep violet to pale lilac to reveal depth without post-processing bloom.

## Typography

English uses self-hosted Geist Variable; Arabic uses self-hosted IBM Plex Sans Arabic at 400, 500 and 600. Fontsource license files remain with the pinned packages. No font service request is needed at runtime. Arabic names use larger line height and less negative tracking, and supporting copy is slightly larger to preserve joins and counters.

| Role | English | Arabic |
| --- | --- | --- |
| Hero name, desktop | Fluid 93–149 px, 450 weight, .99 line height | Fluid 99–152 px, 500 weight, 1.15 line height |
| Hero name, mobile | Fluid 69–102 px, 1.01 line height | 20vw, 1.13 line height |
| Section title | Fluid 45–74 px, 1.12 line height | Same hierarchy, 1.4 line height |
| Body | 16 px, 1.8 line height | 17–18 px, 1.9 mobile line height |
| Navigation / controls | 14–16 px | 16 px |
| Secondary captions | 12–13 px | 12–14 px |

All sizes are implemented with rem or fluid viewport expressions. Headings are text in HTML, not images. One h1 per page, then h2 for the About study. Supporting copy avoids unverified years, metrics, credentials, availability and client outcomes.

## Spacing, grid and responsive composition

Base spacing is 4 px. The named scale is 4, 8, 12, 16, 24, 32, 48, 64 and 96 px. Gutter is fluid from 20 to 80 px; maximum composition width is 1600 px. Desktop reserves roughly 59% for the name and copy, 29% for the portrait, and an overlapping 54% scene rail. Text remains above decorative imagery, and the face is unobstructed.

| Breakpoint | Behavior |
| --- | --- |
| Above 1600 px | Capped composition and increased hero height |
| 1100 px | Tighter gaps and smaller portrait/scene |
| 850 px | Disclosure navigation replaces desktop links |
| 600 px | Name and actions first, portrait below, separate vertical scene space |

Acceptance widths are 1440, 1280, 768, 390 and 360 px in each language. Mobile is a new vertical composition. The About text and connected paths have separate vertical areas. Native scrolling is preserved, with no wheel interception or pinned narrative delay. RTL uses logical properties to relocate text and portrait without reflecting the mark, portrait or particle coordinates.

## Controls and interaction states

Primary action: solid violet, square edge, minimum 50–52 px height. Secondary action: text with a persistent fine underline. Header action: fine outlined button, minimum 44 px. Language and mobile menu controls have minimum 44 px touch areas. Focus is a 2 px violet outline with 6 px separation. Hover is supplemental; every destination works by keyboard and touch. No disabled fake links are used.

The mobile menu is a disclosure, not a modal: normal tab order, `aria-expanded`, `aria-controls`, Escape dismissal with focus return, outside-pointer dismissal, and close on navigation. Without JavaScript the links become a wrapping visible navigation row. The skip link focuses the main landmark. The current prototype CTA routes explain scope and collect no data.

## Motion system

| Token / parameter | Value | Purpose |
| --- | --- | --- |
| Fast | 160 ms | Link and control feedback |
| Base | 280 ms | Surface/border changes |
| Reveal reference | 700 ms | Reserved, no entrance delay applied to essential text |
| Ease out | `cubic-bezier(.22,1,.36,1)` | Settle interaction changes |
| Damping | `1 - exp(-5 × delta)` | Frame-rate-independent camera, rotation and morph smoothing |
| Pointer | ≤.12 rad horizontal, ≤.06 rad vertical | Restrained spatial response on fine pointers |
| Ambient | Slow .15–.42 rate sine variation | Depth without distracting rapid motion |
| Morph | Smoothstep 0–1 | MD volume → three connected paths |

Desktop starts with 6,000 particles and DPR ≤1.5; mobile 2,000 and DPR ≤1.25. Sustained slow frames lower DPR to 1 and draw count to 55%. One points draw call, no textures, no post-processing chain. Hidden pages and offscreen scenes stop requesting animation frames. Unmount removes listeners, observers and canvas, disposes geometry/material/renderer and releases the WebGL context.

The visible motion toggle releases the animated scene and shows a static SVG. Reduced-motion preference skips the dynamic engine entirely. Context loss and renderer creation failure retain static artwork. The static mark arrives in server HTML, so content never waits for WebGL.

## Accessibility and extension rules

Target WCAG 2.2 AA; automated checks are evidence, not certification. Maintain 4.5:1 normal-text contrast, visible focus, semantic navigation, meaningful portrait alt text and decorative `aria-hidden` canvases. Keep CSS reading order consistent with DOM reading order. Test Arabic, mobile menu, anchors and fallbacks after every composition change. Preserve text at browser zoom; do not lock viewport scaling. A WebGL failure must never remove the primary actions.

Future sections remain exactly: Hero; About & Expertise; Selected Work; Beyond Development; My Journey; Let's Work Together. Their different editorial structures are described in PROJECT_AUDIT.md. Phase 1 implements only Hero and the About motion study. This design system is ready for review, not finally approved for site-wide expansion.
