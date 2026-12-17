# Meeting with the professor (notes from Wispr Flow, read 2026-12-16)

Source: https://notes.wisprflow.ai/shared/2ZkOPBGoih4ptJCK2PkgVecunir7w6W9CgUjQH-63sI (AI summary; transcript tab not copied).

## Decided
- Theme: **IoT**. Open to students of **all years**.
- **AI is allowed**, but teams must demo a **working IoT device in a real application**.

## Proposed (not final)
- Format "like Sigmoid": no single theme; winner = most problems solved **and able to explain** them.
- All teams get the same problems, choose the order; easy / medium / hard give different **XP**.
- Count: first 24 h + 50 problems (target 40 = 80%); after 30/40/50 they landed on **37** (after the "37-in-1" sensor kit). Name idea: **Fast IoT Marathon 37**.
- **Teams of 3** (so not one person works out of 5). Room capacity and number of kits needed: open.
- **Intro workshop** 30 min (max 1 h), live demo: sensor → controller → small motor → web server. Also: starter framework, programming a microcontroller with AI, safe-wiring rules.
- Target audience of interest: 1st and 2nd year. Reuse exercises from labs.
- Demo: reading a value is not enough (e.g. heating the sensor must trigger the alarm). Questions on how it was built; **2 slides per device**. Physical product on the table: cables, paper, maybe a small box.
- Free challenge / bonus points for more sensors: proposed, objection = the problem should dictate the hardware.

## Hardware, safety, budget
- Ideas: jump detection with a vision model; mini projects on Arduino / ESP32.
- Organisers pre-configure ESP32, teams add modules without soldering. Preparing 50 setups is costly in time.
- Reversed power burns boards (repeated Raspberry Pi incidents, even 2nd/3rd year). Option: test in an Arduino simulator first, organiser checks the pins before real wiring (~10 min per problem).
- Worst case: 5 teams × 10 problems = 50 burnt microcontrollers; Arduino Nano ≥ ~100 lei each.
- AI-focused variant still needs cameras: 5 stereo cameras available, idea to share one stream to several PCs.
- 20 kits mentioned; option of 5 sensor kits, one microcontroller each. Kits not inventoried yet; microphone availability unclear.
- A fee could scare off 1st years. Example discussed: sponsor pays ~10,000 lei of hardware by paying the invoice directly.

## Example challenges
- Battery node reporting temperature every 5 min + alert.
- Voice commands on/off/up/down/stop (ESP32 + microphone).
- Fall detection (IMU).

## Reference
- BEST wants a one-week format; note: people usually work only the last 2 days.

## Open vs. our site
- Our site has a selection test + cap of 50 UTM students; the meeting did not mention selection. Confirm with the professor.
