import { EARTH_MASS, EARTH_RADIUS, G, SUN_MASS, SUN_RADIUS } from "./constants";
import type { BodySpec } from "./types";

/** Speed (AU/yr) for a circular orbit of radius r around total mass M. */
export function circularOrbitSpeed(totalMass: number, r: number): number {
  return Math.sqrt((G * totalMass) / r);
}

/** The simplest possible test: Earth on a circular 1 AU orbit. */
export function sunEarth(): BodySpec[] {
  const v = circularOrbitSpeed(SUN_MASS + EARTH_MASS, 1);
  return [
    {
      name: "Sun",
      kind: "star",
      color: "#ffd27a",
      displaySize: 0.35,
      mass: SUN_MASS,
      radius: SUN_RADIUS,
      position: [0, 0, 0],
      velocity: [0, 0, 0],
    },
    {
      name: "Earth",
      kind: "planet",
      color: "#4f9dff",
      displaySize: 0.12,
      mass: EARTH_MASS,
      radius: EARTH_RADIUS,
      position: [1, 0, 0],
      velocity: [0, v, 0],
    },
  ];
}
