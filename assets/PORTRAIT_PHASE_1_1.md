# Phase 1.1 portrait integration — provenance

29 November 2026. Local prototype permission only; public rights remain pending.

## Source preservation

The original is `C:/Projects/Basma/Internal/Website/src/assets/images/moaz-founder.png`, 1024 × 1536. SHA-256 rechecked during Phase 1.1: `34e813dfb3eef612975ac8d5de6029455c6248e530ed84cd6bf6682741295992`.

The displayed RGB files remain the Phase 1 aspect-preserving WebP derivatives, `apps/web/public/media/moaz-480.webp` and `moaz-800.webp`. Their initial provenance is retained unchanged in PORTRAIT_PROVENANCE.json. No source photograph or facial pixels were overwritten.

## Selected method

The original white backdrop is hidden with `apps/web/public/media/portrait-silhouette-v2.svg`. `scripts/create-portrait-mask.mjs` reads the source solely to trace an editable vector silhouette: within the known subject region, it follows dark or saturated foreground boundaries. The SVG is a source-specific polygon, not a general segmentation model. The CSS mask scales with the original 2:3 aspect ratio. A second CSS opacity mask fades the lower chair crop to black; a restrained one-pixel violet edge shadow provides environmental integration. The background is removed visually at render time; the bitmap remains unchanged.

This retains the original face, pose, proportions and suit/chair detail. The lower body is intentionally cropped/faded for composition. On mobile the chair also crosses the lateral viewport edge. Public use still requires permission and a final edge review at intended publication sizes.

## Rejected extraction trial

The imagegen skill and built-in image generation edit tool were tried for transparent background removal. Prompt intent: extract the existing person and chair from the supplied 1024 × 1536 image, preserve identity, facial features, pose, proportions and clothing exactly, remove only the light studio backdrop, and return transparency without new lighting or a replacement portrait.

The result altered image detail and introduced an unwanted glow. It was rejected, and none of its RGB is referenced by the application or studies. It remains as review evidence at `evidence/phase-1-1/portrait-extraction-trial-not-used.png`. The tool-created original is retained at `C:/Users/LEGION/.codex/generated_images/01a228c5-3f2c-7360-b0e8-b2c1d6d3c5f1/exec-86f8b893-f150-4863-88fe-0b44e6430b70.png`. No replacement portrait was accepted.

The first hand-traced `portrait-silhouette.svg` is retained as an unused study because its edge left a visible fringe. Only `portrait-silhouette-v2.svg` is active. Do not substitute the rejected generated image for the original RGB.
