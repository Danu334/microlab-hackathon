# STATUS

## Now
- **Professor meeting (2026-12-16)** → `docs/professor-meeting.md` = source of truth for what the event is. Decided: IoT, all years, AI allowed but a working device must be demoed. Proposed: 37 challenges (XP easy/medium/hard), teams of 3, kick-off workshop, 2 slides per device. Site copy rewritten short to match (RO/EN/RU, `lib/i18n/dictionaries.ts`) + new `#how` section (XP tiers, 3 example challenges, 2 rules) between about and mentors; keep copy minimal.
- **Rewritten in Next.js 16 (2026-12-14)**: routes /ro /en /ru, Neon Postgres (prod) / PGlite (local), scene + reveals wrapped as client components, three pinned r170. 22 vitest tests, tsc, build green. Verified in Chrome vs legacy (same look, same 5630px height), form flow, lang switch keeps scroll, `/` → cookie/Accept-Language, 390px iframe. Not checked: reduced-motion / no-WebGL in browser, real phone/Safari, Neon itself.
- Lang switch = full reload (scroll kept via sessionStorage, `lib/scroll-restore.ts`); deep links (#faq) now land right (was broken in legacy too).
- Brand recreated from banner photo: dark bg, red 3×3 squares + "micro lab", #INOVEAZĂ #CREEAZĂ #INSPIRĂ.

- **Motion pass (2026-12-18)** → `docs/motion-plan.md`: anticipation/overshoot easings + per-part scroll lag (`lib/scene/motion.ts`, tested), eased camera push-in/pull-back + orbit, warm focal glow, ember layers, viewfinder brackets + HUD + grain, hero text rise. No sound. Verified Chrome desktop + 390px iframe; not on a real phone/Safari, reduced-motion not rechecked.

## Selection test design (agreed direction, not built; removed from public page on 2026-12-13 by request)
1. Live MQTT puzzle (25 min): personal topic `utm/<token>/`, server streams unique data, answer published back.
2. Wokwi ESP32 build (50 min): personal params (pins, threshold, interval, topic); simulated device publishes to our broker; auto-checked live.
3. 5-min live mentor talk for top candidates: explain + change code live.

## 3D scroll object (built 2026-12-14)
- `public/scene.js`: hero brand cube (spins) → bursts → ESP32 assembles → explodes with labels in new `#board` section → fades out. Lenis smooth scroll. Three r170 + Lenis vendored in `public/vendor/` (no build step).
- Fallbacks: reduced-motion = snap states, no Lenis; no WebGL = `html.no-3d`, old hero. Mobile (<900px): text not sticky, object dims while text covers it.
- Verified in Chrome desktop 1200px + 390px iframes. Not checked on a real phone / Safari.
- #about cards (2026-12-14): per card a cube drops in, flattens into the card, text fades in (`aboutPass()` in `scene.js`, pixel-space camera; CSS vars `--ca`/`--ct`). Reversible on scroll; off for reduced-motion / no-WebGL.
- #program (2026-12-14): moved before #about (nav too). Per step a GPIO header (black bar + gold pins) flies in from the right and replaces the line + dot; vertical on mobile (`progPass()` in `scene.js`). Desktop (2026-12-14): row pinned (sticky top 22vh, section 220vh) and headers driven by section scroll progress, ~1.8× slower; knobs in `progPass()` (`/ 0.52`, `i * 0.12`) + CSS. CSS line/dots kept for reduced-motion / no-WebGL.
- Scroll reveals (2026-12-14, `public/reveal.js`, ref xo3d.co.uk): h2s of mentors/FAQ/register typed live (not the 3D sections; plain typewriter + red cursor, no scramble glyphs); text blocks, mentor cards, FAQ rows, form fields, footer fly down (-56px + blur, expo-out 1.2s, 90ms stagger), once per element. Off for reduced motion / no JS. Lang switch mid-typing verified. Direction knob: `.fly` translateY in styles.css.
- Tuning knobs: `PH` phase ranges + camera `setViewOffset` in `lib/scene/scene.ts`. Prototype kept in `prototypes/`.

## Next
- **Live (2026-12-16)**: https://microlab-hackathon.vercel.app (project danu334s-projects/microlab-hackathon, fra1, `vercel.json`). Neon free `microlab-db` (fra1) via Marketplace; `CAPACITY=25` prod+preview. Deploy = `vercel deploy` (preview) / `--prod` (not git-linked; push does not deploy). GitHub (public): https://github.com/Danu334/microlab-hackathon. `.env.local` has DATABASE_URL commented out so local dev stays on PGlite. Delete `legacy/` once signed off.
- **Next session: copy/text pass** (design declared done 2026-12-14). Strings live in `public/i18n.js` (RO/EN/RU); keep all 3 languages in sync.
- Ask professor: selection test + cap of 50 were not mentioned in the meeting; keep them? Is '37 / teams of 3' final?
- Cap = 25 participants (decided 2026-12-16). Open: registration also stops at 25, so the selection test has nobody extra to filter — allow more registrations than seats?
- Confirm 'participation is free' FAQ claim (written as fact on page).
- Native-speaker check of RO/RU copy.
- Fill in date, mentors' names, prizes (CONFIG in `public/app.js`).
- Build test platform: task generator, MQTT broker + grader, scoreboard, admin view.

## Open follow-ups
- Admin export of registrations (CSV) not built.
- No email sending yet.

## How we work
- Tests first (node:test). UI code via Sonnet subagent, review in main session.
