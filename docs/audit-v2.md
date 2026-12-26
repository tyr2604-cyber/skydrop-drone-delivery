# Audit & v2 changes

A full review of v1 (site, film, repository) before the v2 rebuild. Every item below was fixed in 2.0.0.

## Film

| # | Problem in v1 | Fix in v2 |
|---|---|---|
| F1 | At 0:56 and 2:45 the robot raised its **second** finger, which reads as the middle finger instead of a "one idea" gesture | Hand rebuilt anatomically: left hand, palm to camera, thumb on the body side. The **index** finger (next to the thumb) points up and the thumb folds across the curled fingers |
| F2 | The waving hand at the end overlapped the "Build log" chip and the "Thanks for watching!" line | Hand moved beside the panel, never over it (verified on every gesture frame) |
| F3 | The GitHub URL at the end overflowed its background card | The card is now sized from the measured text width |
| F4 | The intro showed a stock Phantom 4 carrying a red case, which is not this project's drone or payload | Replaced with the brand sky card: a Phantom 3 above clouds with the thread-wrapped parcel on its line (the same art as the website hero) |
| F5 | Delivery scene: the parcel floated in the sky, then appeared on the drone without being picked up | The story is now continuous: wrapped outside the restaurant → picked up on the line → flown over → lowered by the call → released → the drone returns |
| F6 | The takeaways card said "If **I** built it today" while the narrator says "he" | Changed to "If **he** built it today" |
| F7 | Some subtitles ran to 3 lines (up to 155 characters on screen for 10 s) | Sentences are split into cues of ≤ ~80 characters at punctuation, timed by character count; the `.srt`/`.vtt` files match the burned-in cues |
| F8 | The schematic didn't say where the parts were mounted | Labelled "All on board the drone" |

## Website

| # | Problem in v1 | Fix in v2 |
|---|---|---|
| W1 | Generic "dark template" look, with no scroll storytelling | Cinematic redesign inspired by the reference sites: sky hero where the drone rises out of the clouds and lowers the parcel on scroll, an image-filled giant wordmark, pinned "Ultra-style" key figures, horizontal build log, a sticky interactive schematic, a giant word list for the delivery steps, a giant footer wordmark |
| W2 | The hero used a stock Phantom 4 photo as if it were the project drone | Background-removed Phantom 3 cutout (the same family as my Phantom 3 Standard); every gallery caption states whether a photo is mine, a product photo or a reference |
| W3 | Photos were plain rectangles, with no visual logic between them | Cutouts (drone, my kit as a flat-lay with hotspots), procedural cloud layers, WebP everywhere |
| W4 | `og:image` was a relative URL, so social previews broke | Absolute URLs, `canonical`, `og:locale` + alternate |
| W5 | Emoji icons rendered differently on every OS | Replaced with inline SVG |
| W6 | Metric numbers kept the English decimal point in German | Localised values (`2,7×`) |
| W7 | Screen readers read the hero title as "Deliveredfrom the sky" | Whitespace between the line spans |
| W8 | Lightbox didn't trap focus | Tab is kept inside the dialog; focus returns to the trigger |
| W9 | The "Deploy" workflow failed (red badge) while the repo was private | The deploy job is skipped automatically on private repositories |
| W10 | Unused JPGs were shipped with the site | Film-only photos moved to `tools/video/assets` |

## Kept on purpose

- No build step and no framework: plain HTML/CSS/JS, so it opens anywhere.
- Self-hosted fonts and libraries (GSAP, ScrollTrigger, Lenis): zero third-party requests (GDPR-friendly).
- `prefers-reduced-motion` and no-JS fallbacks: all content stays readable without pinning or animation.
