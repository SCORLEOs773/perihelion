import {
  EARTH_MASS,
  EARTH_RADIUS,
  G,
  JUPITER_MASS,
  SUN_MASS,
  SUN_RADIUS,
} from "./constants";
import type { BodySpec } from "./types";

/** Speed (AU/yr) for a circular orbit of radius r around total mass M. */
export function circularOrbitSpeed(totalMass: number, r: number): number {
  return Math.sqrt((G * totalMass) / r);
}

/** A body before we decide where it is and how fast it moves. */
type Template = Omit<BodySpec, "position" | "velocity">;

/**
 * Puts a body on a circular, flat (coplanar) orbit around `parent`.
 * Works even if the parent itself is moving.
 */
function circularOrbit(
  parent: BodySpec,
  body: Template,
  a: number,
  angleDeg: number,
): BodySpec {
  const theta = (angleDeg * Math.PI) / 180;
  const v = circularOrbitSpeed(parent.mass + body.mass, a);
  return {
    ...body,
    position: [
      parent.position[0] + a * Math.cos(theta),
      parent.position[1] + a * Math.sin(theta),
      parent.position[2],
    ],
    velocity: [
      parent.velocity[0] - v * Math.sin(theta),
      parent.velocity[1] + v * Math.cos(theta),
      parent.velocity[2],
    ],
  };
}

/**
 * Two bodies on a Keplerian orbit around their common centre of mass,
 * starting at closest approach (periastron).
 */
function binaryPair(
  a: Template,
  b: Template,
  semiMajorAxis: number,
  eccentricity: number,
): [BodySpec, BodySpec] {
  const total = a.mass + b.mass;
  const r = semiMajorAxis * (1 - eccentricity);
  // Vis-viva equation at periastron.
  const vRel = Math.sqrt((G * total * (1 + eccentricity)) / r);
  const fa = b.mass / total;
  const fb = a.mass / total;
  return [
    { ...a, position: [-fa * r, 0, 0], velocity: [0, -fa * vRel, 0] },
    { ...b, position: [fb * r, 0, 0], velocity: [0, fb * vRel, 0] },
  ];
}

/* ------------------------------------------------------------------ */
/*  Systems                                                           */
/* ------------------------------------------------------------------ */

const SUN: BodySpec = {
  name: "Sun",
  kind: "star",
  color: "#ffd27a",
  displaySize: 0.35,
  mass: SUN_MASS,
  radius: SUN_RADIUS,
  position: [0, 0, 0],
  velocity: [0, 0, 0],
};

const planet = (
  name: string,
  color: string,
  displaySize: number,
  mass: number,
  radius: number,
): Template => ({ name, kind: "planet", color, displaySize, mass, radius });

/** The simplest possible test: Earth on a circular 1 AU orbit. */
export function sunEarth(): BodySpec[] {
  const sun = { ...SUN };
  return [
    sun,
    circularOrbit(
      sun,
      planet("Earth", "#4f9dff", 0.12, EARTH_MASS, EARTH_RADIUS),
      1,
      0,
    ),
  ];
}

/** Mercury to Mars plus Jupiter, on circular orbits at their real distances. */
export function innerSolarSystem(): BodySpec[] {
  const sun: BodySpec = { ...SUN, displaySize: 0.3 };
  return [
    sun,
    circularOrbit(
      sun,
      planet("Mercury", "#b5a99a", 0.06, 1.6601e-7, 1.63e-5),
      0.387,
      20,
    ),
    circularOrbit(
      sun,
      planet("Venus", "#e8c07a", 0.09, 2.4478e-6, 4.05e-5),
      0.723,
      140,
    ),
    circularOrbit(
      sun,
      planet("Earth", "#4f9dff", 0.1, EARTH_MASS, EARTH_RADIUS),
      1,
      260,
    ),
    circularOrbit(
      sun,
      planet("Mars", "#e0714a", 0.07, 3.2271e-7, 2.27e-5),
      1.524,
      60,
    ),
    circularOrbit(
      sun,
      planet("Jupiter", "#d9a066", 0.22, JUPITER_MASS, 4.78e-4),
      5.203,
      200,
    ),
  ];
}

/**
 * Alpha Centauri A and B (a = 23.4 AU, e = 0.518, period ≈ 80 years)
 * with a hypothetical Earth-like planet orbiting star A at 1.2 AU (an "S-type" orbit).
 */
export function alphaCentauri(): BodySpec[] {
  const [a, b] = binaryPair(
    {
      name: "Alpha Cen A",
      kind: "star",
      color: "#ffe9a8",
      displaySize: 0.55,
      mass: 1.1,
      radius: 0.00569,
    },
    {
      name: "Alpha Cen B",
      kind: "star",
      color: "#ffb36b",
      displaySize: 0.5,
      mass: 0.907,
      radius: 0.00401,
    },
    23.4,
    0.5179,
  );
  const world = circularOrbit(
    a,
    planet("Exo-Earth", "#7ec8ff", 0.14, EARTH_MASS, EARTH_RADIUS),
    1.2,
    0,
  );
  return [a, b, world];
}

/**
 * Kepler-16: the first confirmed circumbinary ("Tatooine") planet.
 * Values from the discovery paper (Doyle et al. 2011).
 * The planet orbits BOTH stars at 0.7048 AU (a "P-type" orbit).
 */
export function kepler16(): BodySpec[] {
  const [a, b] = binaryPair(
    {
      name: "Kepler-16A",
      kind: "star",
      color: "#ffb066",
      displaySize: 0.45,
      mass: 0.6897,
      radius: 0.00302,
    },
    {
      name: "Kepler-16B",
      kind: "star",
      color: "#ff6a4d",
      displaySize: 0.28,
      mass: 0.20255,
      radius: 0.00105,
    },
    0.22431,
    0.15944,
  );
  // The planet orbits the binary's centre of mass, which starts at the origin.
  const centre: BodySpec = {
    name: "barycentre",
    mass: a.mass + b.mass,
    radius: 0,
    position: [0, 0, 0],
    velocity: [0, 0, 0],
  };
  const world = circularOrbit(
    centre,
    planet("Kepler-16b", "#7ec8ff", 0.12, 3.18e-4, 3.6e-4),
    0.7048,
    0,
  );
  return [a, b, world];
}

/**
 * The Chenciner-Montgomery figure-8 choreography: three equal masses
 * chasing each other along ONE figure-eight curve.
 * Published values use G = M = L = 1; we scale them to M = 1 solar mass,
 * L = 1 AU, which turns velocities into units of 2π AU/yr (period ≈ 1.007 yr).
 */
export function figureEight(): BodySpec[] {
  const s = 2 * Math.PI;
  const star = (name: string, color: string): Template => ({
    name,
    kind: "star",
    color,
    displaySize: 0.25,
    mass: SUN_MASS,
    radius: SUN_RADIUS,
  });
  const pairVelocity: [number, number, number] = [
    0.466203685 * s,
    0.43236573 * s,
    0,
  ];
  return [
    {
      ...star("Alpha", "#6fd6ff"),
      position: [0.97000436, -0.24308753, 0],
      velocity: pairVelocity,
    },
    {
      ...star("Beta", "#ff7ad9"),
      position: [-0.97000436, 0.24308753, 0],
      velocity: pairVelocity,
    },
    {
      ...star("Gamma", "#ffd27a"),
      position: [0, 0, 0],
      velocity: [-0.93240737 * s, -0.86473146 * s, 0],
    },
  ];
}
