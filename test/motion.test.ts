import { describe, test, expect } from 'vitest';
import { easeInOutBack, easeOutBack, damp, camCurve } from '@/lib/scene/motion';

describe('motion easing', () => {
  test('back easings hit 0 and 1 exactly', () => {
    for (const f of [easeInOutBack, easeOutBack]) {
      expect(f(0)).toBeCloseTo(0, 6);
      expect(f(1)).toBeCloseTo(1, 6);
    }
  });
  test('easeInOutBack anticipates (dips below 0) and overshoots (goes past 1)', () => {
    expect(Math.min(...[0.05, 0.1, 0.15, 0.2].map(x => easeInOutBack(x)))).toBeLessThan(0);
    expect(Math.max(...[0.8, 0.85, 0.9, 0.95].map(x => easeInOutBack(x)))).toBeGreaterThan(1);
  });
  test('overshoot stays small (under 10%)', () => {
    for (let x = 0; x <= 1; x += 0.01) {
      expect(easeInOutBack(x)).toBeGreaterThan(-0.1);
      expect(easeInOutBack(x)).toBeLessThan(1.1);
      expect(easeOutBack(x)).toBeLessThan(1.1);
    }
  });
  test('damp moves toward the target, faster with larger dt, never past it', () => {
    const a = damp(0, 1, 0.2, 1 / 60), b = damp(0, 1, 0.2, 1 / 30);
    expect(a).toBeGreaterThan(0);
    expect(b).toBeGreaterThan(a);
    expect(damp(0, 1, 0.2, 10)).toBeLessThanOrEqual(1);
    expect(damp(0.5, 0.5, 0.2, 1 / 60)).toBe(0.5);
  });
  test('damp with tau 0 snaps', () => {
    expect(damp(0, 1, 0, 1 / 60)).toBe(1);
  });
  test('camera: wide at start, pushed in after the cube turns into the board, wider again for the parts', () => {
    const start = camCurve(0), pushed = camCurve(0.42), parts = camCurve(0.75);
    expect(pushed.dist).toBeLessThan(start.dist);
    expect(parts.dist).toBeGreaterThan(pushed.dist);
    expect(Math.max(...[0.1, 0.12, 0.14].map(p => camCurve(p).dist))).toBeGreaterThan(start.dist); // pull back before the push
    expect(parts.yaw).not.toBeCloseTo(start.yaw, 2);
  });
});
