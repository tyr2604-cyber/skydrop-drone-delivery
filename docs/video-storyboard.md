# Video storyboard: “SkyDrop” explainer

> Shot-by-shot plan of the 3 min 23 s film, generated from the real audio timings (`tools/video/timing.json`).
> Timecodes are `mm:ss.mmm`, accurate to the millisecond. 1920×1080 @ 30 fps, H.264 + AAC. Long sentences are split into readable cues (≤ ~80 characters), timed by character count.

## Global layout

| Zone | Content |
|---|---|
| Top bar | `SkyDrop · DIY drone delivery` (left), chapter counter `NN / 11  CHAPTER` (right, orange) |
| Left third | **Jarvis**, the robot host: silver head, orange visor, navy pinstripe suit. Mouth grill driven by the narration's RMS envelope; blinks every ~3.7 s; idle head motion. Gestures: wave (intro, outro) and a raised index finger (idea, takeaways), always with the hand beside the panel, never over it |
| Right panel (1130×730 px) | Scene visual: photos with Ken-Burns motion, animated schematics, charts |
| Bottom | Burned-in English subtitles (white on 78 % navy, max 2 lines), 6 px orange progress bar |
| Audio | Kokoro TTS voice `am_michael`, 0.38 s between sentences, soft synthesized pad (Am–F–C–G) at about −27 dB, loudness-normalised to −16 LUFS |

## Scenes

### 01 · intro  `00:00.000 → 00:15.120` (15.12 s)

**On screen:** Jarvis waves and simply says “Hi!” (no name), with an open palm, the thumb on the body side and the fingers spread. Title card “SkyDrop”. Brand sky card: the Phantom hovers above a cloud bank with the thread-wrapped parcel hanging on its line (the same art as the website hero). Chips pop in on line 3: *DJI Phantom · Old push-button phone · Grandma's thread*.

| In | Out | Subtitle cue |
|---|---|---|
| 00:00.500 | 00:00.992 | Hi! |
| 00:01.372 | 00:03.569 | Today I want to tell you a true story. |
| 00:03.949 | 00:07.900 | How a teenager with a hobby drone, an old push-button phone, |
| 00:07.900 | 00:10.994 | and a spool of his grandmother's thread tripled |
| 00:10.994 | 00:14.220 | the delivery business of a tiny local restaurant. |

### 02 · problem  `00:15.120 → 00:31.108` (15.99 s)

**On screen:** Bar chart “Delivery orders per day (illustration)” grows Mon→Sun on line 3; food cards *Sushi sets* / *Burgers* slide in (line 4); clock card “Long, quiet hours”.

| In | Out | Subtitle cue |
|---|---|---|
| 00:15.620 | 00:17.510 | It all started with a summer job. |
| 00:17.890 | 00:21.374 | A small shop and restaurant hired him to deliver orders. |
| 00:21.754 | 00:24.694 | The problem? Hardly anyone ordered delivery. |
| 00:25.074 | 00:30.208 | A few sushi sets, a few burgers. Small, light orders, and long, quiet hours. |

### 03 · idea  `00:31.108 → 00:44.255` (13.15 s)

**On screen:** Real photo of my Phantom kit (Ken-Burns pan). On “Then it clicked” Jarvis raises its **index finger** (the finger next to the thumb, the thumb folded across the palm); equation chips bounce in: *Light orders + Drone = Air delivery*.

| In | Out | Subtitle cue |
|---|---|---|
| 00:31.608 | 00:35.737 | He was already obsessed with drones, and he owned a DJI Phantom. |
| 00:36.117 | 00:37.029 | Then it clicked. |
| 00:37.409 | 00:40.759 | The orders are light. The drone can lift light things. |
| 00:41.139 | 00:43.355 | What if the food simply flew to the customer? |

### 04 · dropkit  `00:44.255 → 00:55.236` (10.98 s)

**On screen:** Release-kit photo left; on line 2 the mounted-system photo slides in; chips *Bolt-on carbon plate · Servo hook · Triggered from the remote*.

| In | Out | Subtitle cue |
|---|---|---|
| 00:44.755 | 00:48.887 | Step one: a payload release system, ordered from an online store. |
| 00:49.267 | 00:52.147 | It mounts under the Phantom and opens a small hook |
| 00:52.147 | 00:54.336 | when you press a button on the remote. |

### 05 · battery  `00:55.236 → 01:17.133` (21.90 s)

**On screen:** Schematic: battery pack charges; original BMS board slides in with solder sparks (line 2); data pulses battery → flight controller; green check “Smart battery recognised” (line 3).

| In | Out | Subtitle cue |
|---|---|---|
| 00:55.736 | 01:00.262 | Carrying food means extra weight, so the power system needed an upgrade. |
| 01:00.642 | 01:03.783 | He bought a high-current, high-capacity battery |
| 01:03.783 | 01:06.924 | and re-soldered the original BMS board onto it. |
| 01:07.304 | 01:11.105 | That way the drone still recognised its familiar smart battery, |
| 01:11.105 | 01:16.233 | and the flight controller never complained about a missing battery management system. |

### 06 · challenge  `01:17.133 → 01:34.028` (16.90 s)

**On screen:** Split screen. Left: box falls and splats, red ✕. Right: box lowered on a line, green ✓. Constraint chips: *Needs a winch · No spare RC channel · No microcontroller experience*.

| In | Out | Subtitle cue |
|---|---|---|
| 01:17.633 | 01:21.854 | But dropping a burger from the sky is not a delivery. It's an attack. |
| 01:22.234 | 01:24.724 | The food had to be lowered gently, on a line. |
| 01:25.104 | 01:28.496 | He needed a winch, and a way to trigger it remotely. |
| 01:28.496 | 01:33.128 | With no spare channel on the remote, and no microcontroller experience. |

### 07 · hack  `01:34.028 → 02:06.276` (32.25 s)

**On screen:** Schematic labelled **“All on board the drone”** builds line by line: phone screen becomes a dashed outline (chips “− screen − speaker − vibration motor”), relay + coil (chip “Whitelist: only my number”), incoming call rings and a green pulse runs phone → relay, the contact closes and a gold pulse runs battery → winch motor, the spool turns and the box descends, badge “Range = mobile coverage”.

| In | Out | Subtitle cue |
|---|---|---|
| 01:34.528 | 01:36.030 | So he went around the problem. |
| 01:36.410 | 01:39.854 | He took an old push-button phone, removed the screen |
| 01:39.854 | 01:43.630 | and the speaker, and desoldered the tiny vibration motor. |
| 01:44.010 | 01:46.171 | In its place, he soldered a relay, |
| 01:46.171 | 01:49.285 | and blocked every incoming number except his own. |
| 01:49.665 | 01:52.319 | Now, when he called that phone, the voltage |
| 01:52.319 | 01:55.837 | that used to buzz the vibration motor switched the relay. |
| 01:56.217 | 01:59.386 | And the relay powered a stronger motor that unwound the line. |
| 01:59.766 | 02:02.446 | A simple phone call became a remote trigger |
| 02:02.446 | 02:05.376 | that worked wherever there was mobile coverage. |

### 08 · flow  `02:06.276 → 02:26.583` (20.31 s)

**On screen:** Left: 4-step list highlights in sync. Right: the order is wrapped with thread **outside the restaurant** → the drone flies in, its line pays out to the parcel and lifts it → it flies over to the customer's house and hovers → the call rings and the parcel is lowered to the yard → release, green ✓, the drone flies home.

| In | Out | Subtitle cue |
|---|---|---|
| 02:06.776 | 02:08.233 | A delivery looked like this. |
| 02:08.613 | 02:11.170 | Pack the order in a box, and wrap it tightly |
| 02:11.170 | 02:13.901 | with the thin threads his grandmother gave him. |
| 02:14.281 | 02:16.074 | Fly to the customer, and hover. |
| 02:16.454 | 02:19.251 | Call the phone, and the box descends on its line. |
| 02:19.631 | 02:22.938 | Once it touches down, press the button on the remote. |
| 02:22.938 | 02:25.683 | The release opens, and the drone flies home. |

### 09 · results  `02:26.583 → 02:44.004` (17.42 s)

**On screen:** Quote card; bar charts count up 1.0× → 2.7× (revenue, line 3) and 1.0× → 3.2× (orders, line 4) with “+170 %” / “+220 %”.

| In | Out | Subtitle cue |
|---|---|---|
| 02:27.083 | 02:31.253 | Customers loved it. People ordered just to watch the drone arrive. |
| 02:31.633 | 02:34.854 | At the end of the season, the owner counted the register. |
| 02:35.234 | 02:38.748 | Revenue was 2.7× higher than the year before. |
| 02:39.128 | 02:43.104 | And the number of delivery orders grew about 3.2×. |

### 10 · lessons  `02:44.004 → 03:11.658` (27.65 s)

**On screen:** Jarvis raises its index finger. Three numbered cards (*Systems thinking · Engineering under constraints · Measurable impact*); “If he built it today” chips (*ESP32/MCU · GPS waypoints · Telemetry · Proper drone permits*).

| In | Out | Subtitle cue |
|---|---|---|
| 02:44.504 | 02:46.516 | So what does this project really show? |
| 02:46.896 | 02:49.257 | Systems thinking: power, mechanics, |
| 02:49.257 | 02:52.833 | electronics and customer experience, solved together. |
| 02:53.213 | 02:55.731 | Creative engineering under constraints: |
| 02:55.731 | 02:59.475 | using what you have, instead of waiting for perfect tools. |
| 02:59.855 | 03:01.593 | And measurable business impact. |
| 03:01.973 | 03:06.365 | Today, he would build it with a microcontroller, GPS waypoints, |
| 03:06.365 | 03:10.758 | and the proper drone permits. But the core idea stays the same. |

### 11 · outro  `03:11.658 → 03:22.927` (11.27 s)

**On screen:** “SkyDrop” title with “DIY drone delivery, created by **tyr2604**”, the GitHub URL inside a card sized to the text, chips *Build log · Diagrams · Photos · EN|DE*, “Thanks for watching!”; Jarvis waves goodbye beside, never over, the content.

| In | Out | Subtitle cue |
|---|---|---|
| 03:12.158 | 03:13.875 | That's the story of SkyDrop. |
| 03:14.255 | 03:17.034 | Explore the full build log, the diagrams |
| 03:17.034 | 03:20.577 | and the photos on GitHub, in English and in German. |
| 03:20.957 | 03:22.027 | Thanks for watching! |

**Total runtime:** 03:22.927
