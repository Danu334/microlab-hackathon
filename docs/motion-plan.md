# Motion plan (director's plan, 2026-12-18)

Applied a "motion director" prompt to the existing scroll scene. No sound, no new subject: brand cube → ESP32 stays.
Code: `lib/scene/motion.ts` (easings, camera curve, tested in `test/motion.test.ts`), `lib/scene/scene.ts`, overlay in `components/Scene3D.tsx`, CSS at the end of `app/globals.css`.

1. **Movement**: no linear motion. Anticipation via `easeInOutBack`: the cube pieces pull in before they burst, and the board parts dip before they explode. Program headers back off before they fly in.
   Follow-through: every part chases scroll progress with its own lag (`tau` 0.08–0.38 s, so 150–400 ms settle). `easeOutBack` landings overshoot about 4% (board parts, about-cards).
   Secondary: the cube and board hover, the board tilts slightly, the core and LED breathe, and the exploded parts bob.
2. **Light**: one focal point per shot: the cube core (hero), then the power LED (board). A warm radial `.glow` behind the canvas follows the focal point on screen; it dims mid-burst.
   Cool blue-black vignette at the edges. Embers: 3 additive depth layers (far = small, dim, slow); they lift faster during the burst.
3. **Camera** (`camCurve`): starts wide on the brand. Small pull-back, then a push-in while the cube becomes the ESP32 (focus moves from logo to hardware). Pull back for the exploded view so labels fit.
   Slow 0.2 rad orbit for parallax. Camera chases scroll with 0.25 s lag. No shake.
4. **Sound**: none (by request).

Polish: viewfinder brackets, a HUD (`01 cube · 02 esp32 · 03 parts` + frame counter, desktop only), film grain (SVG noise) and a staggered rise for the hero text.
Everything above is off for reduced motion / no WebGL. Knobs: `tau` values in scene.ts, `C1` overshoot in motion.ts, `camCurve` numbers.
