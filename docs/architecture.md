# Architecture

SkyDrop is a **static, dependency-free site**: no framework and no build step, so it deploys as-is to GitHub Pages and opens anywhere. Quality is enforced by tooling (lint, format, validation, link/i18n checks, end-to-end tests), not by a bundler.

## Principles

| Principle | How it shows up |
|---|---|
| Progressive enhancement | All content is in semantic HTML and complete without JavaScript. JS only adds behaviour. |
| Respect the visitor | `prefers-reduced-motion` turns off smooth scrolling and pinned scenes; the page stays fully readable. |
| Privacy by default | Fonts and libraries are self-hosted: zero third-party requests (GDPR-friendly). |
| Single source of truth | English lives in the HTML; German in one module; CI fails if a key is missing. |
| Small, focused modules | One responsibility per file, named exports, JSDoc types, no hidden globals. |

## Runtime

```mermaid
flowchart TD
  HTML[index.html<br/>semantic content, EN] --> CSS[style.css<br/>design tokens + sections]
  HTML --> V[vendor/*.min.js<br/>GSAP · ScrollTrigger · Lenis<br/>classic, deferred]
  HTML --> M[main.js<br/>type=module entry]
  M --> I18N[i18n.js] --> DE[locales/de.js]
  M --> FILM[film-player.js<br/>centered &lt;dialog&gt;]
  M --> NAV[nav.js]
  M --> SC[scenes.js<br/>ScrollTrigger scenes]
  M --> ST[statement.js]
  M --> HK[hack.js]
  M --> DL[delivery.js]
  M --> TB[tabs.js]
  M --> GL[gallery.js]
  M --> RV[reveal.js]
  M --> LD[loader.js]
  M --> SS[smooth-scroll.js]
  I18N -. subscribe .-> ST
```

`site/assets/js/`

| Module | Responsibility |
|---|---|
| `main.js` | Composition root: detects capabilities (GSAP, reduced motion) and wires modules together. |
| `modules/dom.js` | `$`/`$$` helpers, media-query helpers, safe Web Storage. |
| `modules/i18n.js` | EN↔DE switch: captures English from the DOM, applies German, persists the choice, `?lang=de` deep links, publish/subscribe. |
| `locales/de.js` | German strings and document titles. |
| `modules/film-player.js` | Every “Watch the film” trigger opens a centered native `<dialog>` player; pauses and restores focus on close. |
| `modules/smooth-scroll.js` | Lenis on the GSAP ticker, synced with ScrollTrigger; anchor links glide. |
| `modules/scenes.js` | Hero, wordmark, key figures, film frame and horizontal build log (via `gsap.matchMedia`), plus static fallbacks. |
| `modules/statement.js` | Word-by-word light-up of the intro statement, re-split on language change. |
| `modules/hack.js` | Schematic steps ↔ diagram parts, by scroll, click and keyboard. |
| `modules/delivery.js` | Cursor-following illustration (hover devices) / centre highlight (touch). |
| `modules/tabs.js` | WAI-ARIA tabs (arrows, Home/End). |
| `modules/gallery.js` | Drag-to-scroll rail and a focus-trapped lightbox. |
| `modules/reveal.js` | One-shot fade-up reveals and result bars (IntersectionObserver). |
| `modules/nav.js` | rAF-throttled sticky nav, dark-section detection, mobile menu, active link, progress bar. |
| `modules/loader.js` | ~1 s first-visit intro (once per session, skipped with reduced motion). |

## Performance

- Hero image preloaded with `imagesrcset` + `fetchpriority="high"`; below-the-fold images are `loading="lazy"` and all images are `decoding="async"` with explicit dimensions, so there is no layout shift. The build-log photos switch to eager loading one screen before their horizontally scrolling section arrives.
- Phones get 1200 px cloud layers via `<picture>`; desktops get 2400 px.
- WebP everywhere; fonts subset to Latin + Latin Extended and preloaded.
- The film never downloads until it is played (`preload="none"`), and `+faststart` lets it start instantly.
- Scroll handlers are passive and rAF-throttled; GSAP drives all scroll animation on a single ticker.
- Modules are `modulepreload`ed to avoid an import waterfall.

## Quality gates (`npm test`, CI)

| Gate | Tool |
|---|---|
| Lint | ESLint 9 (flat config) |
| Formatting | Prettier |
| HTML | html-validate (recommended rules, WCAG checks) |
| Translations | `scripts/check-i18n.mjs` (every HTML key exists in German) |
| Links & assets | `scripts/check-links.mjs` (src/srcset/poster/CSS `url()`/ES-module graph, in-page anchors) |
| Behaviour | Playwright on desktop and mobile: language switch, centered film player, lightbox, no horizontal overflow in EN and DE |
