# Moaz Dawalibi — design foundation

## Phase 2 extension — 30 November 2026

The approved Human × Technology hero remains the visual anchor. The five requested hero refinements were implemented within its existing composition: more surname/scene separation, slightly wider violet depth range, a larger professional description, a stronger founder line and an unchanged, replaceable local-only portrait source. See `PHASE_2_REPORT.md` for screenshots and verification.

The other five sections use varied editorial structures: capability lines beneath the Hero-to-About architectural transformation; three differently proportioned project features with original conceptual drawings; two typographic initiative treatments that keep BASMA and BASMA Academy distinct; a compact ruled journey; and a large typographic closing with a restrained MD callback. The library uses repeated data rows for scanning, while featured work varies scale and order. Drawings do not imply cleared screenshots.

Dedicated pages use the same type, square controls, thin rules and restrained purple accents. The résumé switches to a white, ink-conscious print layout. The inquiry uses a clear four-step progression with visible unavailable-submission state. No generic card grid, decorative badge, stock illustration or new visual dependency was introduced.

Actual EN/AR screenshots at 1440, 1280, 768, 390 and 360 px are retained under `evidence/phase-2-review-2026-12-01T23-05-26-294Z`. The first visual QA pass found an oversized mobile About gap and a contrast issue in purely decorative closing lettering. The mobile résumé scale and print introduction contrast were also corrected during extended page review. Future public media must be approved and fitted to these compositions, with localized alt text and crop review.

29 November 2026 · Phase 1.1 Direction B — Human × Technology is visually approved by the owner as the design foundation. This supersedes the rejected Phase 1 composition, retained at Git checkpoint `41aa04a`.

## Art direction: Human × Technology

An offset, oversized name crosses a volumetric MD ribbon. The original portrait occupies a different depth plane, with its face clear of the typography and sculpture. The first name, surname, person and introduction form an asymmetrical editorial sequence. The sculpture reorganizes into connected architectural terraces as the reader reaches About. The personal identity remains independent of BASMA and BASMA Academy.

Three distinct rendered studies are retained at `apps/web/public/studies/phase-1-1.html`: A surrounds the portrait with an identity sculpture; B offsets name and person around a swept structure; C centers the person in a receding spatial environment. B best balances distinctiveness, a clear professional introduction, mobile adaptation and modest GPU work. These are lightweight HTML/canvas concept studies, not three completed WebGL implementations. PHASE_1_1_REPORT.md records the comparison and actual screenshots.

No card system, decorative badges, stock illustrations, fake console, gradient page background or post-processing bloom is used. The permanent quality requirement in AGENTS.md governs later work. The owner has approved this foundation. Preserve the creative direction, typography, MD particle sculpture, architectural scroll transformation and visual identity as the site expands.

## Identity and portrait

The editable shared-stem MD identity is retained. `assets/md-explorations.svg` contains the original vector studies; public masters are `apps/web/public/identity/md-monogram.svg`, `md-monogram-dark.svg` and `md-favicon.svg`. The 96 × 64 master uses an 8-unit stroke, with at least one stroke of clear space. Small marks remain monochrome. The mark and portrait are never reflected in Arabic.

The sculpture uses the same M diagonals and shared D stem, swept into a twisted elliptical ribbon. Particles and longitudinal filaments reveal its volume; pale highlights and deeper violet distinguish depth. It remains recognizable as an interpretation of MD without explanatory labels.

Portrait RGB comes from the same aspect-preserving WebP derivatives as Phase 1. `portrait-silhouette-v2.svg` removes the white studio background with a source-specific editable vector mask. A CSS opacity fade resolves the lower crop; a one-pixel violet edge shadow connects it to the environment. No new face, facial retouching, body distortion or synthetic portrait RGB is displayed. The rejected generative extraction trial is evidence only. The portrait remains a replaceable asset with local-only permission until final approval. Visual direction approval does not grant public portrait rights. Keep source/provenance and display treatment separate so an approved replacement can be fitted without changing the identity; the source-specific silhouette must be reviewed or regenerated for any replacement. See `assets/PORTRAIT_PHASE_1_1.md`.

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
| `--color-highlight` | `#C084FC` | Main CTA, focus and selected type |

The CTA uses dark `#140820` text on violet. Small white text must not be placed on the bright violet button. Text links retain an underline. Particle color varies with depth; brighter filaments define the sculpture without painting the whole interface purple. Gradients are used only for portrait transparency, not page decoration.

## Typography

English uses self-hosted Geist Variable. Arabic uses self-hosted IBM Plex Sans Arabic at 400, 500 and 600. Package licenses remain retained. Text, navigation and headings arrive in server HTML.

| Role | English | Arabic |
| --- | --- | --- |
| Hero name, large desktop | 12vw, capped at 192 px; 440 weight; .96 line height | 12vw, capped at 192 px; 500 weight; 1.15 line height |
| Hero name, mobile | 18vw, bounded 70.4–99.2 px; .98 line height | 20vw; 1.13 line height |
| Section title | 43.2–72 px; 450 weight; 1.14 line height | 500 weight; 1.4 desktop / 1.35 mobile line height |
| Body | 16 px, 1.85 desktop / 1.7 mobile line height | 17 px, 1.8 mobile line height |
| Controls | 13–16 px | 15–16 px |

The surname is deliberately offset from the first name. Arabic has its own offset, line height, portrait placement and supporting type. Copy stays concise and avoids unverified dates, project outcomes, availability or credentials. BASMA and BASMA Academy retain distinct roles.

## Composition and responsive behavior

The 4 px base spacing scale, fluid 20–80 px gutter and 1600 px maximum width are retained. Desktop has four overlapping spatial zones: first name high at the reading edge; surname crossing the upper center; person below the first name; introduction and CTA opposite the person. The large sculpture occupies the center. It moves to the side opposite the About prose on scroll.

| Breakpoint | Behavior |
| --- | --- |
| Above 1600 px | Capped composition, taller hero |
| 1100 px | Smaller portrait and tighter supporting-copy zone |
| 850 px | Disclosure navigation and tablet composition |
| 600 px | Independently composed name, lateral portrait crop and compact sculpture; full-width introduction below |

Mobile deliberately crops the chair at the lateral edge, not the face. The name sits above the figure and sculpture; the primary action remains prominent beneath concise copy. About has a dedicated architecture area below its text. The silhouette is clipped within the hero and the transformed static SVG within the scene, preventing decorative overflow without hiding document overflow globally.

Review widths: 1440, 1280, 768, 390 and 360 px, in both languages. Logical properties relocate reading edges; geometry is not mirrored. Native scrolling controls progression without wheel interception or narrative locks.

## Controls and accessibility

The primary CTA is square and solid violet, at least 52 px high. Secondary actions are underlined. Header actions, language controls, the menu and motion toggle have at least 44 px touch height. Focus uses a 2 px violet outline with 6 px separation. Hover and pressed states are supplemental to keyboard and touch operation.

The mobile menu remains a disclosure: normal tab order, aria-expanded/controls, Escape with returned focus, outside-pointer dismissal and close on navigation. Without JavaScript, navigation is visible. The skip link targets the main landmark. Prototype CTA destinations explain scope and collect no data.

The motion control is separated from body copy and relocates below the architecture during the mobile transition. A discrete section observer positions static artwork clear of the About text even when the engine is paused, reduced or unavailable. Reduced motion skips the engine, renders the server-delivered SVG and removes animated transitions. Pause releases GPU resources; resume creates one scene. Renderer failure and context loss retain the static artwork and all content.

Target WCAG 2.2 AA; automated results are not certification. Maintain readable contrast, semantic headings, meaningful portrait alt text and decorative aria-hidden artwork. Do not restrict browser scaling. Review zoom, Arabic and fallback layouts whenever composition changes.

## Motion and rendering

| Parameter | Value / behavior |
| --- | --- |
| Interface timing | 160 ms fast; 280 ms base; cubic-bezier(.22,1,.36,1) |
| Essential text | Immediately present; no reveal delay |
| Scene damping | `1 - exp(-5 × delta)` |
| Pointer response | Fine pointers only, ±.10 rad horizontal / ±.035 rad vertical |
| Ambient motion | Low-amplitude depth displacement and slow rotation |
| Scroll | Smoothstep MD ribbon → three terraces with internal routes and shared vertical spine |
| Camera | Small continuous pullback and tilt; spatial relocation clear of About text |
| Desktop | 6,000 points; 18 filaments × 360 samples; DPR ≤1.5 |
| Mobile | 2,000 points; 10 filaments × 200 samples; DPR ≤1.25 |
| Draw calls | Two: points and line segments; one after quality reduction |
| Adaptive mode | DPR 1, 55% of points, filaments disabled after sustained slow frames |

The point sequence distributes every prefix across the complete form, so adaptation does not lose the D. Geometry is deterministic. No textures or post-processing chain are required by the scene. Visibility and intersection pause rendering; disposal removes listeners, observers, both geometries/materials and the renderer/context. The static SVG remains deliberately quieter than the animated volume.

## Approval and Phase 2 continuation

The six-section production homepage remains Hero, About & Expertise, Selected Work, Beyond Development, My Journey and Let's Work Together. The current implementation remains the approved hero and About transition study. Phase 2 must not begin in this conversation; continuation belongs to a subsequent conversation under its owner instruction. Production deployment needs separate authorization. All remaining sections must preserve the same editorial, cinematic and custom-designed visual language, with intentional variation in composition. Avoid generic card grids, repetitive layouts, AI-generated aesthetics and conventional portfolio section templates.

### Pending refinements — Phase 2 only

1. Improve visual separation between the surname and the MD sculpture while preserving the editorial composition.
2. Slightly improve particle depth and purple lighting without excessive glow.
3. Increase the visual prominence of the professional description.
4. Give the Founder of BASMA & BASMA Academy statement greater importance, preserving the distinction between the two organizations.
5. Preserve the current portrait as a replaceable asset with local-only permission until final approval; design approval does not grant public portrait rights.

Treat these as focused refinements of the approved design, not a new creative direction. Review their combined effect at 1440, 1280, 768, 390 and 360 px in both languages, including reduced-motion/static states. Retain point/DPR budgets and measure any rendering changes. The founder statement should become more prominent within the editorial hierarchy without adding decorative badges or a generic marketing section. These requirements are recorded only; the current prototype is unchanged.
