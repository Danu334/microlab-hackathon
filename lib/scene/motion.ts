// Motion helpers for the 3D scene (see docs/motion-plan.md).
// Rules: nothing moves linearly; big moves anticipate (dip back first) and overshoot slightly;
// loose parts lag behind the body via damp() so they settle 150–400 ms later.

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
export const easeInOutCubic = (x: number) => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

// Back easings with a small overshoot (~4–6%, gentler than the usual 10%).
const C1 = 0.9, C2 = C1 * 1.525, C3 = C1 + 1;
export const easeInOutBack = (x: number) => x < 0.5
  ? (Math.pow(2 * x, 2) * ((C2 + 1) * 2 * x - C2)) / 2
  : (Math.pow(2 * x - 2, 2) * ((C2 + 1) * (x * 2 - 2) + C2) + 2) / 2;
export const easeOutBack = (x: number) => 1 + C3 * Math.pow(x - 1, 3) + C1 * Math.pow(x - 1, 2);

// Frame-rate independent exponential follow: value approaches target with time constant tau (s).
export const damp = (value: number, target: number, tau: number, dt: number) =>
  tau <= 0 ? target : value + (target - value) * (1 - Math.exp(-dt / tau));

// damp() that snaps when close, so finished animations stop rendering.
export const follow = (value: number, target: number, tau: number, dt: number) => {
  const v = damp(value, target, tau, dt);
  return Math.abs(v - target) < 1e-3 ? target : v;
};

// Camera over scroll progress p (same p as the scene phases).
// Start wide on the brand cube; pull back a touch, then push in as the cube turns into the ESP32
// (attention moves from the logo to the hardware); pull back again for the exploded view so every
// label fits. A slow orbit (yaw, radians) gives parallax between embers and the board.
export function camCurve(p: number) {
  const push = easeInOutBack(seg(p, 0.08, 0.42));
  const back = easeInOutCubic(seg(p, 0.45, 0.72));
  return {
    dist: 1.06 - 0.16 * push + 0.12 * back,
    yaw: 0.2 * easeInOutCubic(seg(p, 0, 0.9)),
    lift: 0.25 * back, // target rises a little with the exploded parts
  };
}
