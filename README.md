<div align="center">

**English** · [Deutsch](README.de.md)

# 🚁 SkyDrop

### The hobby drone that tripled a restaurant's deliveries

*A teenage hardware hack (DJI Phantom, a re-soldered BMS and a phone-call-triggered winch) that turned a tiny restaurant's unused delivery service into a hit.*

**Created by [tyr2604](https://github.com/tyr2604-cyber)**

[![Live site](https://img.shields.io/badge/live%20site-open-ff8f33?style=for-the-badge)](https://tyr2604-cyber.github.io/skydrop-drone-delivery/)
[![Film](https://img.shields.io/badge/film-3%3A23-54c2f7?style=for-the-badge)](https://tyr2604-cyber.github.io/skydrop-drone-delivery/#film)
[![Languages](https://img.shields.io/badge/languages-EN%20%7C%20DE-5adb8f?style=for-the-badge)](https://tyr2604-cyber.github.io/skydrop-drone-delivery/de/)

[![CI](https://github.com/tyr2604-cyber/skydrop-drone-delivery/actions/workflows/ci.yml/badge.svg)](https://github.com/tyr2604-cyber/skydrop-drone-delivery/actions/workflows/ci.yml)
[![Deploy](https://github.com/tyr2604-cyber/skydrop-drone-delivery/actions/workflows/pages.yml/badge.svg)](https://github.com/tyr2604-cyber/skydrop-drone-delivery/actions/workflows/pages.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

<a href="https://tyr2604-cyber.github.io/skydrop-drone-delivery/#film"><img src="site/assets/video/poster.jpg" alt="SkyDrop explainer film: click to watch" width="860"></a>

<sub>▶ Click the image to watch the 3-minute film (English voice-over and subtitles), hosted by Jarvis the robot.</sub>

</div>

---

## At a glance

| | |
|---|---|
| **Problem** | A small shop-restaurant offered delivery, but almost nobody used it: a few sushi sets and burgers a day. |
| **Solution** | Deliver by air: a DJI Phantom with a release hook, a stronger battery with the **original BMS re-soldered** onto it, and a **winch triggered by a phone call** that lowers the order gently on a line. |
| **Impact** | End of season vs. previous year: **2.7× revenue** and **≈3.2× delivery orders** (owner's figures). |
| **Code written** | **0 lines.** Pure hardware hacking, at a time when I had no microcontroller experience. |

## Contents

- [The story](#the-story)
- [How it works](#how-it-works)
- [Engineering details](#engineering-details)
- [Results](#results)
- [What this project shows](#what-this-project-shows)
- [SkyDrop v2: if I built it today](#skydrop-v2-if-i-built-it-today)
- [Repository structure](#repository-structure)
- [How the film was made](#how-the-film-was-made)
- [Run the site locally](#run-the-site-locally)
- [Author](#author)

---

## The story

**01 · A summer job with nothing to deliver.** As a teenager I was deep into drones. One summer I worked as a delivery runner for a small local shop that also ran a little restaurant. The catch: almost nobody ordered delivery. The few orders were sushi sets and burgers, which are **small and light**.

**02 · The spark.** I owned a DJI Phantom. Light orders, plus a drone that can lift light things: *what if the food simply flew to the customer?*

**03 · A release hook.** I bought a payload release kit online (carbon plate, servo hook, silicone fasteners) that mounts under the Phantom. A button on the remote opens the hook.

**04 · More power without errors.** Extra payload means more current. I sourced a **high-current, high-capacity battery** and **re-soldered the Phantom's original BMS board onto it**, so the drone still recognised its "smart" battery and the flight controller never complained about a missing BMS.

**05 · The real challenge.** Dropping a burger from the sky isn't delivery, it's an attack. The box had to be **lowered on a line** and released on the ground. That meant a winch and a remote trigger, with **no spare RC channel** and **no microcontroller skills**.

**06 · The hack: a phone call as a remote control.** I gutted an old push-button phone (screen and speaker out), **desoldered the vibration motor and soldered a relay onto its pads**, and blocked every number except mine. Calling the phone energised the relay, and the relay powered a **stronger motor** that unwound the line. The range was wherever there was mobile coverage.

**07 · Grandma's thread.** Every order was boxed and wrapped tightly with thin, strong threads my grandmother gave me, so nothing shifted in flight.

**08 · Going live.** Pack → fly → call → release → return. People came out to watch and film, and told their friends.

**09 · The till doesn't lie.** After the season the owner reported **2.7× revenue** and **≈3.2× delivery receipts** compared with the previous year.

> 📖 The full illustrated build log (9 chapters, diagrams, gallery) is on the **[live site](https://tyr2604-cyber.github.io/skydrop-drone-delivery/#story)**.

---

## How it works

Three independent subsystems, each solved with the simplest thing that works:

```mermaid
flowchart LR
  subgraph Ground["🧑 Ground / pilot"]
    RC["DJI remote controller<br/>flight + release button"]
    MP["My mobile phone<br/>(only whitelisted caller)"]
  end
  subgraph Drone["🚁 On the drone"]
    FC["Flight controller<br/>DJI Phantom"]
    BAT["High-capacity battery<br/>+ original BMS (re-soldered)"]
    HOOK["Release hook<br/>(servo)"]
    PH["Gutted push-button phone<br/>vibro pads → relay coil"]
    REL["Relay"]
    WIN["Winch motor<br/>spool + line"]
    BOX[("📦 Order box")]
  end
  RC -- radio link --> FC
  FC -- release signal --> HOOK
  BAT -- "power + battery data ✓" --> FC
  MP -. "GSM call" .-> PH
  PH -- "vibration-motor voltage" --> REL
  BAT -- "winch power" --> REL
  REL -- switched power --> WIN
  WIN --- BOX
  HOOK --- BOX
```

### A delivery, step by step

```mermaid
sequenceDiagram
  autonumber
  participant P as Pilot
  participant D as Drone (Phantom)
  participant T as Onboard phone + relay
  participant W as Winch
  participant C as Customer
  P->>D: Pack box (thread-wrapped), clip to line, take off
  P->>D: Fly to the address, hover at a safe height
  P->>T: Call the onboard phone (whitelisted number)
  T->>W: Vibro voltage → relay closes → motor on
  W->>C: Box descends on the line
  P->>D: Press release button on the RC
  D->>C: Hook opens, order delivered ✓
  P->>D: Return to base
```

---

## Engineering details

### Bill of materials

| Component | Role | Notes |
|---|---|---|
| DJI Phantom | Carrier platform | Stable GPS hover and a proven airframe |
| Payload release kit | Lets go of the box | Carbon plate + servo hook, triggered from the RC |
| High-current, high-capacity battery | Energy for payload flights | Sized for the extra current draw |
| Original DJI BMS board | Keeps the drone happy | Re-soldered onto the new pack, so the smart-battery handshake still works |
| Push-button phone + SIM | Wireless trigger receiver | Screen and speaker removed; vibration motor replaced by a relay; number whitelist |
| Relay | Signal → power | The tiny vibro signal switches the winch motor current |
| DC motor + spool + line | Winch | Lowers the box gently |
| Box + grandma's thread | Packaging | Tight wrapping keeps food in place |

### Design decisions & trade-offs

| Decision | Why | Trade-off |
|---|---|---|
| Lower on a line, don't drop | Food arrives intact and nothing falls on anyone | Extra hardware, longer hover |
| Phone call as the trigger | No free RC channel, no MCU skills yet; the cellular network gives the range | Needs coverage; call set-up latency |
| Whitelist a single number | No accidental or spam triggering | Only one operator |
| Re-use the original BMS | Keeps DJI's battery protocol, so there are no errors | Careful soldering; respect the cell limits |
| Two-stage release (winch + hook) | Each actuator does exactly one job | Two triggers for the pilot |

### Safety: a mature look back

This was a teenage prototype. Today I would add payload and endurance tests with a defined weight margin, a failsafe line cutter and auto-release, geofencing, pre-flight checklists and flight logs. Above all, I would operate strictly within drone regulations (in the EU: EASA categories, operator registration and the required authorisations).

---

## Results

| Metric | Previous year | Drone season | Change |
|---|---:|---:|---:|
| Revenue | 1.0× | **2.7×** | **+170 %** |
| Delivery orders (receipts) | 1.0× | **≈3.2×** | **+220 %** |

*Figures as reported by the restaurant owner after the season.* Customers ordered just to watch the drone arrive. It was the best marketing the restaurant ever had.

---

## What this project shows

`Systems thinking` · `Hardware hacking & reverse engineering` · `Soldering & electronics` · `Li-ion packs & BMS` · `Rapid prototyping` · `Problem solving under constraints` · `Product & customer thinking` · `Measurable business impact`

**Principles I still use:**
1. **Start from the user.** The goal was never "a drone", it was more orders.
2. **Use what you have.** An old phone beat a perfect solution I couldn't build yet.
3. **Respect interfaces.** Change the internals, keep the handshake (the BMS).
4. **Measure.** 2.7× and 3.2× are what made it a success.

## SkyDrop v2: if I built it today

- [ ] ESP32 + LTE/GSM module with authenticated commands (instead of the gutted phone)
- [ ] GPS waypoint missions and return-to-home
- [ ] Load cell + slack-line detection for automatic release on touchdown
- [ ] Telemetry and live order tracking for the customer
- [ ] Full regulatory compliance and a documented safety case

---

## Repository structure

```text
skydrop-drone-delivery/
├── site/                     # GitHub Pages site (static, no build step)
│   ├── index.html            # single-page case study, English by default
│   ├── de/index.html         # short German link with its own German preview
│   ├── 404.html              # way back for mistyped links
│   └── assets/
│       ├── css/style.css     # design system: tokens, sections, responsive, reduced-motion
│       ├── js/main.js        # ES-module entry: wires the features together
│       ├── js/modules/       # i18n, film player, scenes, nav, gallery, tabs … (one job each)
│       ├── js/locales/de.js  # German dictionary (English lives in the HTML)
│       ├── vendor/           # GSAP + ScrollTrigger + Lenis (self-hosted)
│       ├── fonts/            # self-hosted Inter (OFL), no third-party requests
│       ├── img/v2/           # drone & kit cutouts, cloud layers, WebP photos
│       ├── social/, icons/   # link-preview cards (EN/DE) and app icons, generated
│       └── video/            # explainer film (MP4), poster, subtitles (.srt/.vtt)
├── tools/video/              # reproducible film pipeline
│   ├── script.json           # narration, scene by scene
│   ├── tts.py                # Kokoro TTS → per-sentence audio + exact timings
│   ├── timing.json           # generated timings (single source of truth)
│   ├── render.py             # cairo renderer: Jarvis avatar + animated scenes → ffmpeg
│   └── assets/               # photos used in the film
├── tools/social/card.html    # design of the link-preview card
├── scripts/                  # checks (i18n, links, share), build-social, zero-dependency dev server
├── tests/                    # Playwright end-to-end tests (desktop + mobile)
├── docs/
│   ├── architecture.md       # modules, performance, quality gates
│   ├── audit-v2.md           # review of v1 and everything fixed in v2
│   ├── video-storyboard.md   # millisecond-accurate shot list
│   └── video-production.md   # how the film is produced
├── .github/                  # CI (lint, format, HTML, i18n, links, e2e), Pages deploy, Dependabot
├── package.json              # npm scripts: start, lint, test, test:e2e
├── CHANGELOG.md
└── LICENSE
```

## Design

The site is built like a product launch page: a **sky hero** where the drone rises out of the clouds and lowers its parcel as you scroll, a giant **image-filled wordmark**, pinned **key figures** (2.7× · 3.2× · 1 call · 0 lines of code), a **horizontal build log**, a **sticky schematic** that lights up step by step, a giant-word **delivery routine** and a giant footer wordmark. It uses smooth scrolling with GSAP ScrollTrigger and Lenis, all self-hosted, and respects `prefers-reduced-motion`. Everything is still readable without JavaScript. The v1 → v2 review is in [`docs/audit-v2.md`](docs/audit-v2.md).

## How the film was made

The 3-minute explainer is **fully generated from code**, so it is reproducible and versioned like software:

1. **Script → voice:** `tools/video/script.json` is narrated with the open-source [Kokoro](https://github.com/thewh1teagle/kokoro-onnx) TTS model, one sentence at a time, which gives **exact subtitle timings**.
2. **Avatar → animation:** `render.py` draws **Jarvis**, the robot host, with cairo vector graphics. The mouth is driven by the audio's RMS envelope, plus blinking, head motion and gestures. Each scene's visual is synced to the sentence timestamps.
3. **Encode:** frames are piped straight into ffmpeg (H.264, 1080p30), scenes are concatenated losslessly, then mixed with the narration and a soft synthesized pad, and loudness-normalised to −16 LUFS.

Details: [`docs/video-production.md`](docs/video-production.md) · shot list: [`docs/video-storyboard.md`](docs/video-storyboard.md)

## Run the site locally

```bash
git clone https://github.com/tyr2604-cyber/skydrop-drone-delivery.git
cd skydrop-drone-delivery
npm start                      # → http://localhost:8080  (add ?lang=de for German)
```

No install is needed to view it. To run the quality gates:

```bash
npm ci
npm test                       # ESLint · Prettier · html-validate · i18n · links · link previews
npx playwright install chromium && npm run test:e2e   # desktop + mobile browser tests
```

The architecture, the performance measures and every quality gate are described in [`docs/architecture.md`](docs/architecture.md).

## Author

SkyDrop was conceived, built and flown by **[tyr2604](https://github.com/tyr2604-cyber)**.

## License

Code: [MIT](LICENSE), © 2026 tyr2604. Fonts: Inter, [SIL OFL 1.1](site/assets/fonts/LICENSE.txt). Photos of commercial products are used for illustration only; trademarks (e.g. DJI, Phantom) belong to their owners.
