# Changelog

All notable changes to this project are documented here. Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), versioning: [SemVer](https://semver.org/).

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
