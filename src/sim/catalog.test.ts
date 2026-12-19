import { describe, expect, it } from "vitest";
import { NBodySystem, relativeDrift, stepVelocityVerlet } from "../physics";
import { PRESETS, speedRange } from "./catalog";

describe("catalog", () => {
  it("has unique preset ids", () => {
    const ids = PRESETS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe.each(PRESETS)("preset $name", (preset) => {
  it("has valid bodies, a sane speed range and conserves energy", () => {
    const bodies = preset.create();
    expect(bodies.length).toBeGreaterThanOrEqual(2);

    const names = new Set(bodies.map((b) => b.name));
    expect(names.size).toBe(bodies.length); // names are used as React keys
    if (preset.focus) expect(names.has(preset.focus)).toBe(true);

    for (const b of bodies) {
      expect(b.mass).toBeGreaterThan(0);
      expect([...b.position, ...b.velocity].every(Number.isFinite)).toBe(true);
    }

    const range = speedRange(preset);
    expect(range.min).toBeLessThan(preset.defaultSpeed);
    expect(range.max).toBeGreaterThan(preset.defaultSpeed);

    const sys = NBodySystem.fromBodies(bodies);
    sys.toBarycentricFrame();
    const e0 = sys.totalEnergy();
    for (let i = 0; i < 20_000; i++) stepVelocityVerlet(sys, preset.maxDt);

    expect(Math.abs(relativeDrift(sys.totalEnergy(), e0))).toBeLessThan(1e-4);
  });
});
