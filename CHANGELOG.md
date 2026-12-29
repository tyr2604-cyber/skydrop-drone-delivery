# Changelog

All notable changes to this project are documented here. Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), versioning: [SemVer](https://semver.org/).

## [2.2.1] - 2026-12-29

### Added

- Authorship of **tyr2604** recorded in `CITATION.cff`, `AUTHORS.md`, source file headers, image metadata and the subtitle file.

## [2.2.0] - 2026-12-27

### Added

- Creator credit for **tyr2604** in the hero, the footer, the film's ending and its file tags, the page metadata, the structured data, the license and `package.json`.
- Link previews made for sharing: dedicated 1200×630 cards in English and German, complete Open Graph data, app icons and a web manifest.
- `/de/`: a short German link with its own German preview.
- A branded 404 page that leads back to the project, also when punctuation was copied along with the link.
- `npm run check:share` (previews and authorship) and `npm run build:social` (renders cards and icons); end-to-end tests for the first screen at five sizes, the credit, the German link and the 404 page.

### Fixed

- The intro word no longer cuts off "y" and "p", and the photo-filled SKYDROP keeps its last "P" whole.
- First screen on laptops and small phones: the headline and intro text no longer sit on white clouds, and the drone is visible at every screen height.
- The descender of the "y" in "from the sky." is no longer cut off, and the title shadow has no hard edges.
- Clearer heading in the safety retrospective: "What I'd do differently today".

### Changed

- Development tools and GitHub Actions updated to their current major versions; Dependabot groups its updates into one pull request per ecosystem.

## [2.1.0] - 2026-12-26

### Added

- Centered film player: every "Watch the film" button opens the film in a native `<dialog>`, centered on laptops and phones, and it plays right away.
- Tooling: ESLint 9, Prettier, npm scripts, `check:i18n` / `check:links` scripts, a zero-dependency dev server, Playwright end-to-end tests (desktop + mobile), Dependabot.
- `docs/architecture.md`.

### Changed

- JavaScript split into focused ES modules with JSDoc (composition root in `main.js`).
- Film: the robot host is now called **Jarvis**. It no longer introduces itself by name; the film simply opens with "Hi!".
- The image-filled SKYDROP wordmark uses the same kit photo, every item pixel-identical, on a clean sky backdrop instead of the old couch.
- Performance: lighter cloud layers on phones, responsive hero preload, module preloading, a shorter first-visit intro.

### Fixed

- German layout: the long word "Lieferbestellungen" no longer causes horizontal overflow on phones (which also made the page zoom out).

## [2.0.0] - 2026-12-26

### Changed

- Complete cinematic redesign of the site: a sky hero where the drone rises out of the clouds and lowers the parcel on scroll, an image-filled wordmark, pinned key figures, a horizontal build log, a sticky interactive schematic, a giant-word delivery list and a giant footer wordmark.
- Smooth scrolling and scroll scenes (GSAP + ScrollTrigger + Lenis, self-hosted), with reduced-motion and no-JS fallbacks.
- Images: background-removed drone and kit cutouts, procedural cloud layers, WebP throughout, honest captions.
- Film re-rendered: anatomically correct index-finger and wave gestures, URL card sized to the text, brand intro card, a continuous pickup → delivery animation, consistent narration voice and readable subtitle cues.

### Fixed

- See [docs/audit-v2.md](docs/audit-v2.md) for the full list (absolute OG URLs, localised numbers, lightbox focus trap, and more).

## [1.0.0] - 2026-12-26

### Added

- Bilingual (EN default / DE) single-page case study with a side language switch, deep links (`?lang=de`) and a remembered choice.
- Nine-chapter build log, system architecture diagram, delivery sequence, bill of materials, design decisions, safety retrospective, results charts and a gallery with a keyboard-accessible lightbox.
- 3:23 explainer film hosted by the robot avatar (now **Jarvis**), with English voice-over, burned-in English subtitles and `.srt`/`.vtt` files.
- Reproducible video pipeline (`tools/video`) and a millisecond-accurate storyboard.
- CI (HTML validation, internal link check) and GitHub Pages deployment workflows.
