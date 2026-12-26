# Video storyboard: “SkyDrop” explainer

> Shot-by-shot plan of the 3 min 23 s film, generated from the real audio timings (`tools/video/timing.json`).
> Timecodes are `mm:ss.mmm`, accurate to the millisecond. 1920×1080 @ 30 fps, H.264 + AAC. Long sentences are split into readable cues (≤ ~80 characters), timed by character count.

## Global layout

| Zone | Content |
|---|---|
| Top bar | `SkyDrop · DIY drone delivery` (left), chapter counter `NN / 11  CHAPTER` (right, orange) |
| Left third | **Astra**, the robot host: silver head, orange visor, navy pinstripe suit. Mouth grill driven by the narration's RMS envelope; blinks every ~3.7 s; idle head motion. Gestures: wave (intro, outro) and a raised index finger (idea, takeaways), always with the hand beside the panel, never over it |
| Right panel (1130×730 px) | Scene visual: photos with Ken-Burns motion, animated schematics, charts |
| Bottom | Burned-in English subtitles (white on 78 % navy, max 2 lines), 6 px orange progress bar |
| Audio | Kokoro TTS voice `am_michael`, 0.38 s between sentences, soft synthesized pad (Am–F–C–G) at about −27 dB, loudness-normalised to −16 LUFS |

## Scenes

### 01 · intro  `00:00.000 → 00:15.698` (15.70 s)

**On screen:** Astra waves hello (open palm, thumb on the body side, fingers spread). Title card “SkyDrop”. Brand sky card: the Phantom hovers above a cloud bank with the thread-wrapped parcel hanging on its line (the same art as the website hero). Chips pop in on line 3: *DJI Phantom · Old push-button phone · Grandma's thread*.

| In | Out | Subtitle cue |
|---|---|---|
| 00:00.500 | 00:01.571 | Hi, I'm Astra. |
| 00:01.951 | 00:04.148 | Today I want to tell you a true story. |
| 00:04.528 | 00:08.478 | How a teenager with a hobby drone, an old push-button phone, |
| 00:08.478 | 00:11.572 | and a spool of his grandmother's thread tripled |
| 00:11.572 | 00:14.798 | the delivery business of a tiny local restaurant. |

### 02 · problem  `00:15.698 → 00:31.686` (15.99 s)

**On screen:** Bar chart “Delivery orders per day (illustration)” grows Mon→Sun on line 3; food cards *Sushi sets* / *Burgers* slide in (line 4); clock card “Long, quiet hours”.

| In | Out | Subtitle cue |
|---|---|---|
| 00:16.198 | 00:18.088 | It all started with a summer job. |
| 00:18.468 | 00:21.952 | A small shop and restaurant hired him to deliver orders. |
| 00:22.332 | 00:25.272 | The problem? Hardly anyone ordered delivery. |
| 00:25.652 | 00:30.786 | A few sushi sets, a few burgers. Small, light orders, and long, quiet hours. |

### 03 · idea  `00:31.686 → 00:44.833` (13.15 s)

**On screen:** Real photo of my Phantom kit (Ken-Burns pan). On “Then it clicked” Astra raises its **index finger** (the finger next to the thumb, the thumb folded across the palm); equation chips bounce in: *Light orders + Drone = Air delivery*.

| In | Out | Subtitle cue |
|---|---|---|
| 00:32.186 | 00:36.316 | He was already obsessed with drones, and he owned a DJI Phantom. |
| 00:36.696 | 00:37.608 | Then it clicked. |
| 00:37.988 | 00:41.337 | The orders are light. The drone can lift light things. |
| 00:41.718 | 00:43.933 | What if the food simply flew to the customer? |

### 04 · dropkit  `00:44.833 → 00:55.814` (10.98 s)

**On screen:** Release-kit photo left; on line 2 the mounted-system photo slides in; chips *Bolt-on carbon plate · Servo hook · Triggered from the remote*.

| In | Out | Subtitle cue |
|---|---|---|
| 00:45.333 | 00:49.465 | Step one: a payload release system, ordered from an online store. |
| 00:49.845 | 00:52.725 | It mounts under the Phantom and opens a small hook |
| 00:52.725 | 00:54.914 | when you press a button on the remote. |

### 05 · battery  `00:55.814 → 01:17.712` (21.90 s)

**On screen:** Schematic: battery pack charges; original BMS board slides in with solder sparks (line 2); data pulses battery → flight controller; green check “Smart battery recognised” (line 3).

| In | Out | Subtitle cue |
|---|---|---|
| 00:56.314 | 01:00.840 | Carrying food means extra weight, so the power system needed an upgrade. |
| 01:01.220 | 01:04.361 | He bought a high-current, high-capacity battery |
| 01:04.361 | 01:07.502 | and re-soldered the original BMS board onto it. |
| 01:07.882 | 01:11.683 | That way the drone still recognised its familiar smart battery, |
| 01:11.683 | 01:16.812 | and the flight controller never complained about a missing battery management system. |

### 06 · challenge  `01:17.712 → 01:34.607` (16.90 s)

**On screen:** Split screen. Left: box falls and splats, red ✕. Right: box lowered on a line, green ✓. Constraint chips: *Needs a winch · No spare RC channel · No microcontroller experience*.

| In | Out | Subtitle cue |
|---|---|---|
| 01:18.212 | 01:22.433 | But dropping a burger from the sky is not a delivery. It's an attack. |
| 01:22.813 | 01:25.302 | The food had to be lowered gently, on a line. |
| 01:25.682 | 01:29.075 | He needed a winch, and a way to trigger it remotely. |
| 01:29.075 | 01:33.707 | With no spare channel on the remote, and no microcontroller experience. |

### 07 · hack  `01:34.607 → 02:06.854` (32.25 s)

**On screen:** Schematic labelled **“All on board the drone”** builds line by line: phone screen becomes a dashed outline (chips “− screen − speaker − vibration motor”), relay + coil (chip “Whitelist: only my number”), incoming call rings and a green pulse runs phone → relay, the contact closes and a gold pulse runs battery → winch motor, the spool turns and the box descends, badge “Range = mobile coverage”.

| In | Out | Subtitle cue |
|---|---|---|
| 01:35.107 | 01:36.608 | So he went around the problem. |
| 01:36.988 | 01:40.433 | He took an old push-button phone, removed the screen |
| 01:40.433 | 01:44.208 | and the speaker, and desoldered the tiny vibration motor. |
| 01:44.588 | 01:46.749 | In its place, he soldered a relay, |
| 01:46.749 | 01:49.863 | and blocked every incoming number except his own. |
| 01:50.243 | 01:52.897 | Now, when he called that phone, the voltage |
| 01:52.897 | 01:56.416 | that used to buzz the vibration motor switched the relay. |
| 01:56.796 | 01:59.964 | And the relay powered a stronger motor that unwound the line. |
| 02:00.344 | 02:03.024 | A simple phone call became a remote trigger |
| 02:03.024 | 02:05.954 | that worked wherever there was mobile coverage. |

### 08 · flow  `02:06.854 → 02:27.161` (20.31 s)

**On screen:** Left: 4-step list highlights in sync. Right: the order is wrapped with thread **outside the restaurant** → the drone flies in, its line pays out to the parcel and lifts it → it flies over to the customer's house and hovers → the call rings and the parcel is lowered to the yard → release, green ✓, the drone flies home.

| In | Out | Subtitle cue |
|---|---|---|
| 02:07.354 | 02:08.811 | A delivery looked like this. |
| 02:09.191 | 02:11.748 | Pack the order in a box, and wrap it tightly |
| 02:11.748 | 02:14.479 | with the thin threads his grandmother gave him. |
| 02:14.859 | 02:16.652 | Fly to the customer, and hover. |
| 02:17.032 | 02:19.829 | Call the phone, and the box descends on its line. |
| 02:20.209 | 02:23.516 | Once it touches down, press the button on the remote. |
| 02:23.516 | 02:26.261 | The release opens, and the drone flies home. |

### 09 · results  `02:27.161 → 02:44.582` (17.42 s)

**On screen:** Quote card; bar charts count up 1.0× → 2.7× (revenue, line 3) and 1.0× → 3.2× (orders, line 4) with “+170 %” / “+220 %”.

| In | Out | Subtitle cue |
|---|---|---|
| 02:27.661 | 02:31.831 | Customers loved it. People ordered just to watch the drone arrive. |
| 02:32.211 | 02:35.432 | At the end of the season, the owner counted the register. |
| 02:35.812 | 02:39.326 | Revenue was 2.7× higher than the year before. |
| 02:39.706 | 02:43.682 | And the number of delivery orders grew about 3.2×. |

### 10 · lessons  `02:44.582 → 03:12.236` (27.65 s)

**On screen:** Astra raises its index finger. Three numbered cards (*Systems thinking · Engineering under constraints · Measurable impact*); “If he built it today” chips (*ESP32/MCU · GPS waypoints · Telemetry · Proper drone permits*).

| In | Out | Subtitle cue |
|---|---|---|
| 02:45.082 | 02:47.094 | So what does this project really show? |
| 02:47.474 | 02:49.836 | Systems thinking: power, mechanics, |
| 02:49.836 | 02:53.411 | electronics and customer experience, solved together. |
| 02:53.791 | 02:56.309 | Creative engineering under constraints: |
| 02:56.309 | 03:00.053 | using what you have, instead of waiting for perfect tools. |
| 03:00.433 | 03:02.172 | And measurable business impact. |
| 03:02.552 | 03:06.944 | Today, he would build it with a microcontroller, GPS waypoints, |
| 03:06.944 | 03:11.336 | and the proper drone permits. But the core idea stays the same. |

### 11 · outro  `03:12.236 → 03:23.505` (11.27 s)

**On screen:** “SkyDrop” title, the GitHub URL inside a card sized to the text, chips *Build log · Diagrams · Photos · EN|DE*, “Thanks for watching!”; Astra waves goodbye beside, never over, the content.

| In | Out | Subtitle cue |
|---|---|---|
| 03:12.736 | 03:14.453 | That's the story of SkyDrop. |
| 03:14.833 | 03:17.612 | Explore the full build log, the diagrams |
| 03:17.612 | 03:21.156 | and the photos on GitHub, in English and in German. |
| 03:21.536 | 03:22.605 | Thanks for watching! |

**Total runtime:** 03:23.505
