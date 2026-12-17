import { describe, expect, it } from "vitest";
import { NBodySystem, relativeDrift, stepVelocityVerlet } from "../physics";
import { PRESETS } from "./catalog";

describe.each(PRESETS)("preset $name", (preset) => {
  it("has valid bodies and conserves energy over 2 years", () => {
    const bodies = preset.create();
    expect(bodies.length).toBeGreaterThanOrEqual(2);

    const names = new Set(bodies.map((b) => b.name));
    expect(names.size).toBe(bodies.length); // names are used as React keys

    for (const b of bodies) {
      expect(b.mass).toBeGreaterThan(0);
      expect([...b.position, ...b.velocity].every(Number.isFinite)).toBe(true);
    }

    const sys = NBodySystem.fromBodies(bodies);
    sys.toBarycentricFrame();
    const e0 = sys.totalEnergy();
    for (let i = 0; i < 10_000; i++) stepVelocityVerlet(sys, 0.0002);

    expect(Math.abs(relativeDrift(sys.totalEnergy(), e0))).toBeLessThan(1e-4);
  });
});
