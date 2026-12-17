import { describe, expect, it } from "vitest";
import {
  G,
  NBodySystem,
  circularOrbitSpeed,
  magnitude,
  relativeDrift,
  stepEuler,
  stepVelocityVerlet,
  sunEarth,
} from "./index";

type Stepper = (sys: NBodySystem, dt: number) => void;

function run(sys: NBodySystem, step: Stepper, dt: number, steps: number): void {
  for (let i = 0; i < steps; i++) step(sys, dt);
}

function makeSunEarth(): NBodySystem {
  const sys = NBodySystem.fromBodies(sunEarth());
  sys.toBarycentricFrame();
  return sys;
}

/** Earth's position relative to the Sun. */
function earthRelative(sys: NBodySystem): [number, number, number] {
  return [
    sys.pos[3] - sys.pos[0],
    sys.pos[4] - sys.pos[1],
    sys.pos[5] - sys.pos[2],
  ];
}

describe("units", () => {
  it("gives Earth a 2π AU/yr orbital speed at 1 AU", () => {
    expect(G).toBeCloseTo(4 * Math.PI ** 2, 12);
    expect(circularOrbitSpeed(1, 1)).toBeCloseTo(2 * Math.PI, 10);
  });
});

describe("Velocity Verlet", () => {
  it("brings Earth back to its start after exactly one year", () => {
    const sys = makeSunEarth();
    const start = earthRelative(sys);
    run(sys, stepVelocityVerlet, 0.001, 1000); // 1000 × 0.001 yr = 1 yr
    const end = earthRelative(sys);

    const error = Math.hypot(
      end[0] - start[0],
      end[1] - start[1],
      end[2] - start[2],
    );
    expect(error).toBeLessThan(1e-3);
  });

  it("keeps energy error tiny and bounded over 100 years", () => {
    const sys = makeSunEarth();
    const e0 = sys.totalEnergy();
    let worst = 0;

    for (let block = 0; block < 100; block++) {
      run(sys, stepVelocityVerlet, 0.001, 1000);
      worst = Math.max(worst, Math.abs(relativeDrift(sys.totalEnergy(), e0)));
    }
    expect(worst).toBeLessThan(1e-4);
  });

  it("conserves linear and angular momentum", () => {
    const sys = makeSunEarth();
    const l0 = magnitude(sys.angularMomentum());
    expect(magnitude(sys.momentum())).toBeLessThan(1e-12);

    run(sys, stepVelocityVerlet, 0.001, 100_000); // 100 years

    expect(magnitude(sys.momentum())).toBeLessThan(1e-10);
    const lDrift = Math.abs(magnitude(sys.angularMomentum()) - l0) / l0;
    expect(lDrift).toBeLessThan(1e-9);
  });
});

describe("Euler (the wrong way)", () => {
  it("pumps energy into the orbit, unlike Verlet", () => {
    const euler = makeSunEarth();
    const verlet = makeSunEarth();
    const e0 = euler.totalEnergy();

    run(euler, stepEuler, 0.001, 10_000); // 10 years
    run(verlet, stepVelocityVerlet, 0.001, 10_000);

    const eulerDrift = Math.abs(relativeDrift(euler.totalEnergy(), e0));
    const verletDrift = Math.abs(relativeDrift(verlet.totalEnergy(), e0));

    expect(eulerDrift).toBeGreaterThan(0.05);
    expect(verletDrift).toBeLessThan(1e-4);
  });
});
