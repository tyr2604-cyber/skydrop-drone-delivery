<div align="center">

[English](README.md) · **Deutsch**

# 🚁 SkyDrop

### Die Hobbydrohne, die die Lieferungen eines Restaurants verdreifachte

*Ein Hardware-Hack aus meiner Jugend: eine DJI Phantom, ein neu angelötetes BMS und eine per Anruf ausgelöste Winde machten aus dem ungenutzten Lieferservice eines kleinen Restaurants einen Erfolg.*

**Erstellt von [tyr2604](https://github.com/tyr2604-cyber)**

[![Website](https://img.shields.io/badge/website-öffnen-ff8f33?style=for-the-badge)](https://tyr2604-cyber.github.io/skydrop-drone-delivery/de/)
[![Film](https://img.shields.io/badge/film-3%3A23-54c2f7?style=for-the-badge)](https://tyr2604-cyber.github.io/skydrop-drone-delivery/de/#film)
[![Sprachen](https://img.shields.io/badge/sprachen-EN%20%7C%20DE-5adb8f?style=for-the-badge)](https://tyr2604-cyber.github.io/skydrop-drone-delivery/de/)

[![CI](https://github.com/tyr2604-cyber/skydrop-drone-delivery/actions/workflows/ci.yml/badge.svg)](https://github.com/tyr2604-cyber/skydrop-drone-delivery/actions/workflows/ci.yml)
[![Deploy](https://github.com/tyr2604-cyber/skydrop-drone-delivery/actions/workflows/pages.yml/badge.svg)](https://github.com/tyr2604-cyber/skydrop-drone-delivery/actions/workflows/pages.yml)
[![Lizenz: MIT](https://img.shields.io/badge/lizenz-MIT-blue.svg)](LICENSE)

<a href="https://tyr2604-cyber.github.io/skydrop-drone-delivery/de/#film"><img src="site/assets/video/poster.jpg" alt="SkyDrop-Erklärfilm: zum Ansehen klicken" width="860"></a>

<sub>▶ Bild anklicken für den 3-Minuten-Film (englische Sprecherstimme und Untertitel), moderiert von Roboter Jarvis.</sub>

</div>

---

## Auf einen Blick

| | |
|---|---|
| **Problem** | Ein kleines Geschäft mit Restaurant bot Lieferungen an, doch kaum jemand nutzte sie: ein paar Sushi-Sets und Burger am Tag. |
| **Lösung** | Lieferung per Luft: eine DJI Phantom mit Abwurfhaken, ein stärkerer Akku mit **angelöteter Original-BMS-Platine** und eine **per Anruf ausgelöste Winde**, die die Bestellung sanft an einer Leine absenkt. |
| **Wirkung** | Saisonende im Vergleich zum Vorjahr: **2,7-facher Umsatz** und **ca. 3,2-mal so viele Lieferbestellungen** (Angaben des Inhabers). |
| **Geschriebener Code** | **0 Zeilen.** Reines Hardware-Hacking, zu einer Zeit, als ich noch keine Erfahrung mit Mikrocontrollern hatte. |

## Inhalt

- [Die Geschichte](#die-geschichte)
- [So funktioniert es](#so-funktioniert-es)
- [Technische Details](#technische-details)
- [Ergebnisse](#ergebnisse)
- [Was dieses Projekt zeigt](#was-dieses-projekt-zeigt)
- [SkyDrop v2: wenn ich es heute bauen würde](#skydrop-v2-wenn-ich-es-heute-bauen-würde)
- [Aufbau des Repositorys](#aufbau-des-repositorys)
- [Wie der Film entstand](#wie-der-film-entstand)
- [Website lokal starten](#website-lokal-starten)
- [Autor](#autor)

---

## Die Geschichte

**01 · Ein Sommerjob ohne Lieferungen.** Schon als Teenager war ich tief in der Drohnenwelt. In einem Sommer arbeitete ich als Lieferfahrer für ein kleines Geschäft mit angeschlossenem Restaurant. Der Haken: Kaum jemand bestellte Lieferungen. Die wenigen Bestellungen waren Sushi-Sets und Burger, also **klein und leicht**.

**02 · Der Funke.** Ich besaß eine DJI Phantom. Leichte Bestellungen und eine Drohne, die leichte Dinge tragen kann: *Was, wenn das Essen einfach zum Kunden fliegt?*

**03 · Ein Abwurfhaken.** Ich kaufte online ein Nutzlast-Abwurfsystem (Carbonplatte, Servohaken, Silikonhalter), das unter der Phantom montiert wird. Ein Knopf an der Fernsteuerung öffnet den Haken.

**04 · Mehr Leistung ohne Fehlermeldungen.** Mehr Nutzlast bedeutet mehr Strom. Ich besorgte einen **hochstromfähigen Akku mit hoher Kapazität** und **lötete die originale BMS-Platine der Phantom daran an**. So erkannte die Drohne weiterhin ihren „smarten“ Akku, und der Flugcontroller beschwerte sich nie über ein fehlendes BMS.

**05 · Die eigentliche Herausforderung.** Einen Burger abzuwerfen ist keine Lieferung, sondern ein Angriff. Die Box musste **an einer Leine abgesenkt** und erst am Boden ausgeklinkt werden. Dafür brauchte ich eine Winde und einen Fernauslöser, und das **ohne freien Fernsteuerkanal** und **ohne Mikrocontroller-Kenntnisse**.

**06 · Der Hack: ein Anruf als Fernbedienung.** Ich baute ein altes Tastenhandy aus (Display und Lautsprecher raus), **lötete den Vibrationsmotor ab und an seine Kontakte ein Relais** und blockierte alle Nummern außer meiner. Ein Anruf schaltete das Relais, und das Relais versorgte einen **stärkeren Motor**, der die Leine abwickelte. Die Reichweite: überall, wo es Mobilfunkempfang gab.

**07 · Omas Garn.** Jede Bestellung wurde verpackt und fest mit dünnen, reißfesten Fäden meiner Großmutter umwickelt, damit im Flug nichts verrutschte.

**08 · Livebetrieb.** Packen → fliegen → anrufen → ausklinken → zurück. Die Leute kamen heraus, filmten und erzählten es weiter.

**09 · Die Kasse lügt nicht.** Nach der Saison meldete der Inhaber im Vergleich zum Vorjahr den **2,7-fachen Umsatz** und **ca. 3,2-mal so viele Lieferbelege**.

> 📖 Das komplette illustrierte Bautagebuch (9 Kapitel, Diagramme, Galerie) gibt es auf der **[Website](https://tyr2604-cyber.github.io/skydrop-drone-delivery/de/#story)**.

---

## So funktioniert es

Drei unabhängige Teilsysteme, jedes mit der einfachsten funktionierenden Lösung:

```mermaid
flowchart LR
  subgraph Boden["🧑 Boden / Pilot"]
    RC["DJI-Fernsteuerung<br/>Flug + Ausklinkknopf"]
    MP["Mein Handy<br/>(einziger erlaubter Anrufer)"]
  end
  subgraph Drohne["🚁 An der Drohne"]
    FC["Flugcontroller<br/>DJI Phantom"]
    BAT["Akku mit hoher Kapazität<br/>+ Original-BMS (angelötet)"]
    HOOK["Abwurfhaken<br/>(Servo)"]
    PH["Ausgeschlachtetes Tastenhandy<br/>Vibro-Kontakte → Relaisspule"]
    REL["Relais"]
    WIN["Windenmotor<br/>Spule + Leine"]
    BOX[("📦 Bestellbox")]
  end
  RC -- Funkverbindung --> FC
  FC -- Ausklinksignal --> HOOK
  BAT -- "Strom + Akkudaten ✓" --> FC
  MP -. "GSM-Anruf" .-> PH
  PH -- "Spannung des Vibrationsmotors" --> REL
  BAT -- "Windenstrom" --> REL
  REL -- geschalteter Strom --> WIN
  WIN --- BOX
  HOOK --- BOX
```

### Eine Lieferung, Schritt für Schritt

```mermaid
sequenceDiagram
  autonumber
  participant P as Pilot
  participant D as Drohne (Phantom)
  participant T as Bordhandy + Relais
  participant W as Winde
  participant C as Kunde
  P->>D: Box packen (mit Garn umwickelt), einhängen, starten
  P->>D: Zur Adresse fliegen, in sicherer Höhe schweben
  P->>T: Bordhandy anrufen (erlaubte Nummer)
  T->>W: Vibro-Spannung → Relais schließt → Motor an
  W->>C: Box sinkt an der Leine herab
  P->>D: Ausklinkknopf an der Fernsteuerung drücken
  D->>C: Haken öffnet, Bestellung geliefert ✓
  P->>D: Rückflug
```

---

## Technische Details

### Stückliste

| Komponente | Aufgabe | Hinweise |
|---|---|---|
| DJI Phantom | Trägerplattform | Stabiles GPS-Schweben, bewährter Rahmen |
| Nutzlast-Abwurfsystem | Klinkt die Box aus | Carbonplatte + Servohaken, über die Fernsteuerung ausgelöst |
| Hochstrom-Akku mit hoher Kapazität | Energie für Flüge mit Nutzlast | Auf den zusätzlichen Strombedarf ausgelegt |
| Original-BMS-Platine von DJI | Hält die Drohne zufrieden | An den neuen Akku angelötet, damit der Smart-Battery-Handshake funktioniert |
| Tastenhandy + SIM | Funkempfänger für den Auslöser | Display und Lautsprecher entfernt; Vibrationsmotor durch Relais ersetzt; Nummern-Whitelist |
| Relais | Signal → Leistung | Das schwache Vibro-Signal schaltet den Strom des Windenmotors |
| DC-Motor + Spule + Leine | Winde | Senkt die Box sanft ab |
| Box + Omas Garn | Verpackung | Festes Umwickeln hält das Essen an seinem Platz |

### Designentscheidungen & Abwägungen

| Entscheidung | Warum | Abwägung |
|---|---|---|
| Absenken statt abwerfen | Essen kommt unversehrt an, niemandem fällt etwas auf den Kopf | Zusätzliche Hardware, längeres Schweben |
| Anruf als Auslöser | Kein freier Fernsteuerkanal, noch keine MCU-Kenntnisse; das Mobilfunknetz liefert die Reichweite | Braucht Empfang; Verzögerung beim Verbindungsaufbau |
| Nur eine Nummer erlauben | Kein versehentliches Auslösen, keine Spam-Anrufe | Nur ein Bediener |
| Original-BMS weiterverwenden | Erhält DJIs Akkuprotokoll, also keine Fehlermeldungen | Sorgfältiges Löten; Zellgrenzen einhalten |
| Zweistufiges Ausklinken (Winde + Haken) | Jeder Aktor hat genau eine Aufgabe | Zwei Auslöser für den Piloten |

### Sicherheit: ein reifer Rückblick

Das war ein Teenager-Prototyp. Heute würde ich Nutzlast- und Ausdauertests mit definierter Gewichtsreserve, einen Failsafe-Leinenschneider mit automatischem Ausklinken, Geofencing, Checklisten vor dem Flug und Flugprotokolle ergänzen. Vor allem würde ich strikt im Rahmen der Drohnenvorschriften fliegen (in der EU: EASA-Kategorien, Betreiberregistrierung und die erforderlichen Genehmigungen).

---

## Ergebnisse

| Kennzahl | Vorjahr | Drohnen-Saison | Veränderung |
|---|---:|---:|---:|
| Umsatz | 1,0× | **2,7×** | **+170 %** |
| Lieferbestellungen (Belege) | 1,0× | **ca. 3,2×** | **+220 %** |

*Zahlen laut Inhaber nach der Saison.* Die Leute bestellten, nur um die Drohne ankommen zu sehen. Es war die beste Werbung, die das Restaurant je hatte.

---

## Was dieses Projekt zeigt

`Systemdenken` · `Hardware-Hacking & Reverse Engineering` · `Löten & Elektronik` · `Li-Ionen-Akkus & BMS` · `Rapid Prototyping` · `Problemlösung unter Einschränkungen` · `Produkt- & Kundendenken` · `Messbare Geschäftswirkung`

**Prinzipien, die ich bis heute nutze:**
1. **Vom Nutzer aus denken.** Das Ziel war nie „eine Drohne“, sondern mehr Bestellungen.
2. **Nutzen, was da ist.** Ein altes Handy schlug die perfekte Lösung, die ich noch nicht bauen konnte.
3. **Schnittstellen respektieren.** Das Innere ändern, den Handshake behalten (das BMS).
4. **Messen.** Die 2,7× und 3,2× machten es zum Erfolg.

## SkyDrop v2: wenn ich es heute bauen würde

- [ ] ESP32 + LTE/GSM-Modul mit authentifizierten Befehlen (statt des ausgeschlachteten Handys)
- [ ] GPS-Wegpunktmissionen und automatische Rückkehr
- [ ] Wägezelle + Erkennung schlaffer Leine für automatisches Ausklinken bei Bodenkontakt
- [ ] Telemetrie und Live-Bestellverfolgung für den Kunden
- [ ] Vollständige Einhaltung der Vorschriften und ein dokumentiertes Sicherheitskonzept

---

## Aufbau des Repositorys

```text
skydrop-drone-delivery/
├── site/                     # GitHub-Pages-Website (statisch, ohne Build-Schritt)
│   ├── index.html            # einseitige Fallstudie, standardmäßig auf Englisch
│   ├── de/index.html         # kurzer deutscher Link mit eigener deutscher Vorschau
│   ├── 404.html              # Weg zurück bei vertippten Links
│   └── assets/
│       ├── css/style.css     # Designsystem: Tokens, Sektionen, responsiv, reduzierte Bewegung
│       ├── js/main.js        # ES-Modul-Einstieg: verbindet die Funktionen
│       ├── js/modules/       # i18n, Film-Player, Szenen, Navigation, Galerie, Tabs … (je eine Aufgabe)
│       ├── js/locales/de.js  # deutsches Wörterbuch (Englisch steht im HTML)
│       ├── vendor/           # GSAP + ScrollTrigger + Lenis (selbst gehostet)
│       ├── fonts/            # selbst gehostete Inter (OFL), keine Drittanbieter-Anfragen
│       ├── img/v2/           # Freisteller von Drohne & Set, Wolkenebenen, WebP-Fotos
│       ├── social/, icons/   # Karten für die Link-Vorschau (EN/DE) und App-Icons, generiert
│       └── video/            # Erklärfilm (MP4), Vorschaubild, Untertitel (.srt/.vtt)
├── tools/video/              # reproduzierbare Film-Pipeline
│   ├── script.json           # Sprechertext, Szene für Szene
│   ├── tts.py                # Kokoro-TTS → Audio pro Satz + exakte Timings
│   ├── timing.json           # erzeugte Timings (Single Source of Truth)
│   ├── render.py             # cairo-Renderer: Jarvis-Avatar + animierte Szenen → ffmpeg
│   └── assets/               # im Film verwendete Fotos
├── tools/social/card.html    # Entwurf der Karte für die Link-Vorschau
├── scripts/                  # Prüfungen (i18n, Links, Vorschau), build-social, Entwicklungsserver ohne Abhängigkeiten
├── tests/                    # Playwright-End-to-End-Tests (Desktop + Mobil)
├── docs/
│   ├── architecture.md       # Module, Performance, Qualitätsprüfungen
│   ├── audit-v2.md           # Prüfung von v1 und alles, was in v2 behoben wurde
│   ├── video-storyboard.md   # millisekundengenaue Shotlist
│   └── video-production.md   # wie der Film produziert wird
├── .github/                  # CI (Lint, Format, HTML, i18n, Links, E2E), Pages-Deployment, Dependabot
├── package.json              # npm-Skripte: start, lint, test, test:e2e
├── CHANGELOG.md
└── LICENSE
```

## Design

Die Website ist wie eine Produkt-Launch-Seite aufgebaut: ein **Himmel-Hero**, in dem die Drohne beim Scrollen aus den Wolken steigt und ihr Paket absenkt, ein riesiger **Schriftzug mit Bildfüllung**, fixierte **Kennzahlen** (2,7× · 3,2× · 1 Anruf · 0 Zeilen Code), ein **horizontales Bautagebuch**, ein **mitlaufender Schaltplan**, der Schritt für Schritt aufleuchtet, die **Lieferroutine** in riesigen Wörtern und ein großer Footer-Schriftzug. Sanftes Scrollen mit GSAP ScrollTrigger und Lenis, alles selbst gehostet; `prefers-reduced-motion` wird respektiert. Auch ohne JavaScript bleibt alles lesbar. Die Prüfung von v1 → v2 steht in [`docs/audit-v2.md`](docs/audit-v2.md).

## Wie der Film entstand

Der 3-minütige Erklärfilm ist **vollständig aus Code erzeugt**: reproduzierbar und versioniert wie Software.

1. **Skript → Stimme:** `tools/video/script.json` wird Satz für Satz mit dem Open-Source-TTS-Modell [Kokoro](https://github.com/thewh1teagle/kokoro-onnx) vertont. Das liefert **exakte Untertitel-Timings**.
2. **Avatar → Animation:** `render.py` zeichnet **Jarvis**, den Roboter-Moderator, als cairo-Vektorgrafik. Der Mund folgt der RMS-Hüllkurve des Audios, dazu kommen Blinzeln, Kopfbewegung und Gesten. Die Visuals jeder Szene sind auf die Satz-Zeitstempel synchronisiert.
3. **Encoding:** Die Frames gehen direkt an ffmpeg (H.264, 1080p30). Die Szenen werden verlustfrei verkettet, mit Sprecherstimme und einem weichen synthetischen Klangteppich gemischt und auf −16 LUFS normalisiert.

Details: [`docs/video-production.md`](docs/video-production.md) · Shotlist: [`docs/video-storyboard.md`](docs/video-storyboard.md)

## Website lokal starten

```bash
git clone https://github.com/tyr2604-cyber/skydrop-drone-delivery.git
cd skydrop-drone-delivery
npm start                      # → http://localhost:8080/?lang=de
```

Zum Ansehen ist keine Installation nötig. Für die Qualitätsprüfungen:

```bash
npm ci
npm test                       # ESLint · Prettier · html-validate · i18n · Links · Link-Vorschau
npx playwright install chromium && npm run test:e2e   # Browser-Tests Desktop + Mobil
```

Architektur, Performance-Maßnahmen und alle Prüfungen: [`docs/architecture.md`](docs/architecture.md).

## Autor

SkyDrop wurde von **[tyr2604](https://github.com/tyr2604-cyber)** erdacht, gebaut und geflogen.

## Lizenz

Code: [MIT](LICENSE), © 2026 tyr2604. Schriften: Inter, [SIL OFL 1.1](site/assets/fonts/LICENSE.txt). Fotos kommerzieller Produkte dienen nur der Veranschaulichung; Marken (z. B. DJI, Phantom) gehören ihren jeweiligen Inhabern.
