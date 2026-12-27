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
- WebP everywhere; fonts subset to Basic Latin + Latin-1 plus the few symbols the site uses, the two above the fold preloaded.
- The film never downloads until it is played (`preload="none"`), and `+faststart` lets it start instantly.
- Scroll handlers are passive and rAF-throttled; GSAP drives all scroll animation on a single ticker.
- Modules are `modulepreload`ed to avoid an import waterfall.

## Hero layout

The hero is a two-row grid: the copy is in flow in row 1, and the clouds, the sun and the drone are positioned inside row 2, the sky that is left below the buttons. Whatever the screen height, the language or the line breaks, the copy therefore stays on clear sky and the drone hovers right under the buttons. No JavaScript is needed for this.

## Sharing

The link is meant to be pasted into résumés, profiles and chats, so the preview is part of the product.

| Address | Preview | Where it leads |
|---|---|---|
| `…/skydrop-drone-delivery/` | English card | the site in English |
| `…/skydrop-drone-delivery/de/` | German card | the site in German (crawlers never run the language switch, so German needs its own static tags) |
| anything else | – | `404.html` with a way back; stray punctuation copied along with the link is forgiven |

- `tools/social/card.html` is the design of the 1200×630 card. `npm run build:social` renders both languages and all app icons from the site's own fonts and artwork.
- The creator is defined once, in `package.json` → `author`. `npm run check:share` fails when the pages, the structured data (JSON-LD) or the license say something else.

## Quality gates (`npm test`, CI)

| Gate | Tool |
|---|---|
| Lint | ESLint 10 (flat config) |
| Formatting | Prettier |
| HTML | html-validate (recommended rules, WCAG checks) |
| Translations | `scripts/check-i18n.mjs` (every HTML key exists in German) |
| Links & assets | `scripts/check-links.mjs` (src/srcset/poster/CSS `url()`/ES-module graph, absolute links to this site, in-page anchors) |
| Sharing & authorship | `scripts/check-share.mjs` (complete previews in EN and DE, image size and weight, one creator everywhere) |
| Behaviour | Playwright on desktop and mobile: language switch, centered film player, lightbox, the first screen at five common sizes, the German link, the 404 page, no horizontal overflow in EN and DE |
