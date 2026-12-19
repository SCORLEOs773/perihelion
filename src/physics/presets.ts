import {
  DAYS_PER_YEAR,
  EARTH_MASS,
  EARTH_RADIUS,
  G,
  JUPITER_MASS,
  SUN_MASS,
  SUN_RADIUS,
} from "./constants";
import type { BodySpec, Vec3 } from "./types";

/* ------------------------------------------------------------------ */
/*  Building blocks                                                   */
/* ------------------------------------------------------------------ */

/** A body before we decide where it is and how fast it moves. */
type Template = Omit<BodySpec, "position" | "velocity">;
type System = BodySpec[];

const JUPITER_RADIUS = 4.78e-4; // AU

/** Speed (AU/yr) for a circular orbit of radius r around total mass M. */
export function circularOrbitSpeed(totalMass: number, r: number): number {
  return Math.sqrt((G * totalMass) / r);
}

/** Semi-major axis in AU from Kepler's third law: a³ = M·P² (M in solar masses, P in years). */
export function semiMajorAxis(totalMass: number, periodYears: number): number {
  return Math.cbrt(totalMass * periodYears * periodYears);
}

const days = (d: number): number => d / DAYS_PER_YEAR;

function atRest(body: Template): BodySpec {
  return { ...body, position: [0, 0, 0], velocity: [0, 0, 0] };
}

function totalMass(sys: System): number {
  return sys.reduce((t, b) => t + b.mass, 0);
}

function barycentre(sys: System): { position: Vec3; velocity: Vec3 } {
  const m = totalMass(sys);
  const position: Vec3 = [0, 0, 0];
  const velocity: Vec3 = [0, 0, 0];
  for (const b of sys) {
    for (let k = 0; k < 3; k++) {
      position[k] += (b.mass * b.position[k]) / m;
      velocity[k] += (b.mass * b.velocity[k]) / m;
    }
  }
  return { position, velocity };
}

function shifted(sys: System, dp: Vec3, dv: Vec3): System {
  return sys.map((b) => ({
    ...b,
    position: [
      b.position[0] + dp[0],
      b.position[1] + dp[1],
      b.position[2] + dp[2],
    ],
    velocity: [
      b.velocity[0] + dv[0],
      b.velocity[1] + dv[1],
      b.velocity[2] + dv[2],
    ],
  }));
}

/** Moves a sub-system so its own centre of mass sits at the origin, at rest. */
function centred(sys: System): System {
  const c = barycentre(sys);
  return shifted(
    sys,
    [-c.position[0], -c.position[1], -c.position[2]],
    [-c.velocity[0], -c.velocity[1], -c.velocity[2]],
  );
}

/** A single point mass standing in for a whole sub-system (e.g. a close binary). */
function pointMass(sys: System): BodySpec {
  const c = barycentre(sys);
  return {
    name: "centre",
    mass: totalMass(sys),
    radius: 0,
    position: c.position,
    velocity: c.velocity,
  };
}

/**
 * A body on a Kepler orbit around `parent`, starting at closest approach
 * (periastron) at the given angle. e = 0 gives a circle.
 */
function keplerOrbit(
  parent: BodySpec,
  body: Template,
  a: number,
  e: number,
  angleDeg: number,
): BodySpec {
  const theta = (angleDeg * Math.PI) / 180;
  const r = a * (1 - e);
  const v = Math.sqrt((G * (parent.mass + body.mass) * (1 + e)) / r);
  return {
    ...body,
    position: [
      parent.position[0] + r * Math.cos(theta),
      parent.position[1] + r * Math.sin(theta),
      parent.position[2],
    ],
    velocity: [
      parent.velocity[0] - v * Math.sin(theta),
      parent.velocity[1] + v * Math.cos(theta),
      parent.velocity[2],
    ],
  };
}

function circularOrbit(
  parent: BodySpec,
  body: Template,
  a: number,
  angleDeg: number,
): BodySpec {
  return keplerOrbit(parent, body, a, 0, angleDeg);
}

/**
 * Two bodies or sub-systems orbiting their common centre of mass,
 * starting at closest approach. This is how hierarchies are built:
 * pair up the inner systems first, then pair the results.
 */
function pairSystems(
  first: System,
  second: System,
  semiMajorAxisAu: number,
  eccentricity: number,
): System {
  const a = centred(first);
  const b = centred(second);
  const ma = totalMass(a);
  const mb = totalMass(b);
  const total = ma + mb;
  const r = semiMajorAxisAu * (1 - eccentricity);
  const vRel = Math.sqrt((G * total * (1 + eccentricity)) / r);
  return [
    ...shifted(a, [-(mb / total) * r, 0, 0], [0, -(mb / total) * vRel, 0]),
    ...shifted(b, [(ma / total) * r, 0, 0], [0, (ma / total) * vRel, 0]),
  ];
}

function binary(
  a: Template,
  b: Template,
  semiMajorAxisAu: number,
  e: number,
): System {
  return pairSystems([atRest(a)], [atRest(b)], semiMajorAxisAu, e);
}

/* Visual helpers (sizes are in scene units and NOT to scale) */

function starColor(mass: number): string {
  if (mass >= 2) return "#bcd4ff";
  if (mass >= 1.3) return "#eef3ff";
  if (mass >= 0.85) return "#ffe29a";
  if (mass >= 0.55) return "#ffb066";
  return "#ff7a5c";
}

/** Star radius is a rough main-sequence guess; it is only used for future collision checks. */
function star(
  name: string,
  mass: number,
  size: number,
  color?: string,
): Template {
  return {
    name,
    kind: "star",
    color: color ?? starColor(mass),
    displaySize: size,
    mass,
    radius: SUN_RADIUS * mass ** 0.8,
  };
}

function world(
  name: string,
  earthMasses: number,
  earthRadii: number,
  color: string,
  size: number,
): Template {
  return {
    name,
    kind: "planet",
    color,
    displaySize: size,
    mass: earthMasses * EARTH_MASS,
    radius: earthRadii * EARTH_RADIUS,
  };
}

function giant(
  name: string,
  jupiterMasses: number,
  color: string,
  size: number,
): Template {
  return {
    name,
    kind: "planet",
    color,
    displaySize: size,
    mass: jupiterMasses * JUPITER_MASS,
    radius: JUPITER_RADIUS,
  };
}

/* ------------------------------------------------------------------ */
/*  Starter worlds                                                    */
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

/** The simplest possible test: Earth on a circular 1 AU orbit. */
export function sunEarth(): BodySpec[] {
  const sun = { ...SUN };
  return [sun, circularOrbit(sun, world("Earth", 1, 1, "#4f9dff", 0.12), 1, 0)];
}

/** Mercury to Mars plus Jupiter, on circular orbits at their real distances. */
export function innerSolarSystem(): BodySpec[] {
  const sun: BodySpec = { ...SUN, displaySize: 0.3 };
  return [
    sun,
    circularOrbit(
      sun,
      world("Mercury", 0.0553, 0.383, "#b5a99a", 0.06),
      0.387,
      20,
    ),
    circularOrbit(
      sun,
      world("Venus", 0.815, 0.949, "#e8c07a", 0.09),
      0.723,
      140,
    ),
    circularOrbit(sun, world("Earth", 1, 1, "#4f9dff", 0.1), 1, 260),
    circularOrbit(sun, world("Mars", 0.107, 0.532, "#e0714a", 0.07), 1.524, 60),
    circularOrbit(sun, giant("Jupiter", 1, "#d9a066", 0.22), 5.203, 200),
  ];
}

/**
 * The Chenciner-Montgomery figure-8 choreography: three equal masses
 * chasing each other along ONE figure-eight curve.
 * Published values use G = M = L = 1; we scale them to M = 1 solar mass,
 * L = 1 AU, which turns velocities into units of 2π AU/yr (period ≈ 1.007 yr).
 */
export function figureEight(): BodySpec[] {
  const s = 2 * Math.PI;
  const pairVelocity: Vec3 = [0.466203685 * s, 0.43236573 * s, 0];
  return [
    {
      ...star("Alpha", 1, 0.25, "#6fd6ff"),
      position: [0.97000436, -0.24308753, 0],
      velocity: pairVelocity,
    },
    {
      ...star("Beta", 1, 0.25, "#ff7ad9"),
      position: [-0.97000436, 0.24308753, 0],
      velocity: pairVelocity,
    },
    {
      ...star("Gamma", 1, 0.25, "#ffd27a"),
      position: [0, 0, 0],
      velocity: [-0.93240737 * s, -0.86473146 * s, 0],
    },
  ];
}

/* ------------------------------------------------------------------ */
/*  Planets around two suns (circumbinary, "P-type")                  */
/* ------------------------------------------------------------------ */

/** Kepler-16: the first confirmed "Tatooine" planet (Doyle et al. 2011). */
export function kepler16(): BodySpec[] {
  const stars = binary(
    star("Kepler-16A", 0.6897, 0.45, "#ffb066"),
    star("Kepler-16B", 0.20255, 0.28, "#ff6a4d"),
    0.22431,
    0.15944,
  );
  const planet = circularOrbit(
    pointMass(stars),
    giant("Kepler-16b", 0.333, "#7ec8ff", 0.12),
    0.7048,
    0,
  );
  return [...stars, planet];
}

/** Kepler-34: two Sun-like stars on a very oval 28-day orbit, one giant planet around both. */
export function kepler34(): BodySpec[] {
  const stars = binary(
    star("Kepler-34A", 1.048, 0.3),
    star("Kepler-34B", 1.021, 0.3),
    0.22882,
    0.52087,
  );
  const planet = keplerOrbit(
    pointMass(stars),
    giant("Kepler-34b", 0.22, "#7ec8ff", 0.1),
    1.0896,
    0.182,
    0,
  );
  return [...stars, planet];
}

/** Kepler-47: three planets around a 7.4-day binary. Planet masses are estimates. */
export function kepler47(): BodySpec[] {
  const stars = binary(
    star("Kepler-47A", 1.043, 0.28),
    star("Kepler-47B", 0.362, 0.17),
    0.0836,
    0.0234,
  );
  const centre = pointMass(stars);
  return [
    ...stars,
    circularOrbit(
      centre,
      world("Kepler-47b", 2.07, 3.1, "#8fd3ff", 0.07),
      0.2877,
      0,
    ),
    circularOrbit(
      centre,
      world("Kepler-47d", 19.02, 7.0, "#7fe3b0", 0.11),
      0.6992,
      120,
    ),
    circularOrbit(
      centre,
      world("Kepler-47c", 3.17, 4.7, "#c9a7ff", 0.09),
      0.9638,
      240,
    ),
  ];
}

/**
 * Kepler-64 (PH1): a planet around a 20-day binary, with a second pair of
 * stars ~1000 AU away. The distant pair's masses and separation are approximate.
 */
export function kepler64(): BodySpec[] {
  const stars = binary(
    star("Kepler-64A", 1.528, 0.3),
    star("Kepler-64B", 0.408, 0.2),
    semiMajorAxis(1.936, days(20)),
    0.2,
  );
  const planet = circularOrbit(
    pointMass(stars),
    giant("Kepler-64b", 0.1, "#7ec8ff", 0.1),
    0.634,
    0,
  );
  const farPair = binary(
    star("Kepler-64C", 0.99, 0.3),
    star("Kepler-64D", 0.51, 0.25),
    60,
    0,
  );
  return pairSystems([...stars, planet], farPair, 1000, 0);
}

/* ------------------------------------------------------------------ */
/*  Planets in star systems ("S-type", orbiting one star)             */
/* ------------------------------------------------------------------ */

/**
 * Alpha Centauri A and B (a = 23.4 AU, e = 0.518, period ≈ 80 years)
 * with a hypothetical Earth-like planet orbiting star A at 1.2 AU.
 */
export function alphaCentauri(): BodySpec[] {
  const [a, b] = binary(
    { ...star("Alpha Cen A", 1.1, 0.55, "#ffe9a8"), radius: 0.00569 },
    { ...star("Alpha Cen B", 0.907, 0.5, "#ffb36b"), radius: 0.00401 },
    23.4,
    0.5179,
  );
  const planet = circularOrbit(
    a,
    world("Exo-Earth", 1, 1, "#7ec8ff", 0.14),
    1.2,
    0,
  );
  return [a, b, planet];
}

/**
 * Kepler-420: a giant planet on a very oval 87-day orbit around star A.
 * The companion star B is inferred from data, not directly seen.
 */
export function kepler420(): BodySpec[] {
  const a = atRest(star("Kepler-420A", 0.99, 0.4));
  const planet = keplerOrbit(
    a,
    giant("Kepler-420b", 1.45, "#ffb38a", 0.1),
    0.382,
    0.772,
    0,
  );
  return pairSystems(
    [a, planet],
    [atRest(star("Kepler-420B", 0.7, 0.3))],
    5.3,
    0.31,
  );
}

/**
 * Kepler-296: five small planets around star A; star B is ~80 AU away.
 * Planet masses are estimated from their sizes; B's orbit is assumed circular.
 */
export function kepler296(): BodySpec[] {
  const a = atRest(star("Kepler-296A", 0.498, 0.5));
  const planets: [string, number, number, number][] = [
    // name, Earth masses (estimated), Earth radii, orbit in AU
    ["Kepler-296c", 5.12, 2.0, 0.0521],
    ["Kepler-296b", 4.19, 1.61, 0.079],
    ["Kepler-296d", 5.34, 2.09, 0.118],
    ["Kepler-296e", 3.99, 1.53, 0.169],
    ["Kepler-296f", 4.65, 1.8, 0.255],
  ];
  const colors = ["#8fd3ff", "#7fe3b0", "#c9a7ff", "#ffd27a", "#ff9d9d"];
  const bodies = planets.map(([name, m, r, orbit], i) =>
    circularOrbit(a, world(name, m, r, colors[i], 0.1), orbit, i * 70),
  );
  return pairSystems(
    [a, ...bodies],
    [atRest(star("Kepler-296B", 0.326, 0.4))],
    80,
    0,
  );
}

/**
 * HD 131399: a triple-star system. In 2016 a planet "Ab" was announced
 * (and later retracted: it was a background star). Shown here as it was claimed.
 */
export function hd131399(): BodySpec[] {
  const a = atRest(star("HD 131399 A", 2.08, 1.6, "#eef3ff"));
  const claimed = keplerOrbit(
    a,
    giant("HD 131399 Ab (retracted)", 4, "#ff9d6e", 0.6),
    82,
    0.3,
    0,
  );
  const bc = binary(
    star("HD 131399 B", 0.95, 1.1),
    star("HD 131399 C", 0.35, 0.8),
    10,
    0,
  );
  return pairSystems([a, claimed], bc, 349, 0.13);
}

/* ------------------------------------------------------------------ */
/*  Famous multiple stars                                             */
/* ------------------------------------------------------------------ */

/** Eta Cassiopeiae (Achird): orbit from the 2025 solution, P ≈ 472 yr. */
export function etaCassiopeiae(): BodySpec[] {
  return binary(
    star("Eta Cas A", 0.972, 2.0),
    star("Eta Cas B", 0.57, 1.5),
    70.55,
    0.49416,
  );
}

/** Polaris: the Aa–Ab pair (29.4 yr) plus the distant companion B (orbit assumed circular). */
export function polaris(): BodySpec[] {
  const pair = binary(
    star("Polaris Aa", 5.13, 1.0, "#fff3c4"),
    star("Polaris Ab", 1.26, 0.45, "#ffffff"),
    semiMajorAxis(5.13 + 1.26, 29.4),
    0.63,
  );
  return pairSystems(
    pair,
    [atRest(star("Polaris B", 1.39, 0.5, "#fff6dd"))],
    2400,
    0,
  );
}

/** Mizar: two spectroscopic binaries (20.5 d and 175 d) ~380 AU apart. */
export function mizar(): BodySpec[] {
  const a = binary(
    star("Mizar Aa", 2.2224, 0.4, "#dfe9ff"),
    star("Mizar Ab", 2.2381, 0.4, "#dfe9ff"),
    semiMajorAxis(4.4605, days(20.5386)),
    0.5415,
  );
  const b = binary(
    star("Mizar Ba", 1.85, 0.35, "#eef3ff"),
    star("Mizar Bb", 0.25, 0.2, "#ff9a7a"),
    semiMajorAxis(2.1, days(175.06)),
    0.56,
  );
  return pairSystems(a, b, 380, 0);
}

/**
 * Castor: six stars (Torres et al. 2022). A and B are each tight binaries
 * orbiting each other every ~459 yr; the faint pair Castor C (YY Gem) is
 * ~1100 AU away.
 */
export function castor(): BodySpec[] {
  const a = binary(
    star("Castor Aa", 2.371, 0.5, "#e8efff"),
    star("Castor Ab", 0.3859, 0.2, "#ff8a65"),
    semiMajorAxis(2.7569, days(9.2127496)),
    0.48769,
  );
  const b = binary(
    star("Castor Ba", 1.789, 0.4, "#eef3ff"),
    star("Castor Bb", 0.3865, 0.2, "#ff8a65"),
    semiMajorAxis(2.1755, days(2.92835083)),
    0,
  );
  const ab = pairSystems(a, b, 101.3, 0.3382);
  const c = binary(
    star("Castor Ca", 0.5992, 0.2, "#ff8a65"),
    star("Castor Cb", 0.5992, 0.2, "#ff8a65"),
    semiMajorAxis(1.1984, days(0.81428)),
    0,
  );
  return pairSystems(ab, c, 1100, 0);
}

/**
 * Nu Scorpii: ILLUSTRATIVE. The nesting and periods follow published values
 * (5.55 d, 5.7 yr, ~200 AU, ~6200 AU) but the star masses are typical values
 * for their spectral types, not measurements. The unresolved pair "Da/Db" is
 * treated as one star, so this shows six of the seven stars.
 */
export function nuScorpii(): BodySpec[] {
  const blue = "#a9c8ff";
  const pair = binary(
    star("Nu Sco Aa", 9, 0.45, blue),
    star("Nu Sco Ab", 7, 0.4, blue),
    semiMajorAxis(16, days(5.5521)),
    0.1,
  );
  const triple = pairSystems(
    pair,
    [atRest(star("Nu Sco Ac", 10, 0.5, blue))],
    semiMajorAxis(26, 5.7),
    0,
  );
  const withB = pairSystems(
    triple,
    [atRest(star("Nu Sco B", 8, 0.5, blue))],
    200,
    0,
  );
  const far = binary(
    star("Nu Sco C", 4, 0.4, "#dfe9ff"),
    star("Nu Sco D", 4, 0.4, "#dfe9ff"),
    300,
    0,
  );
  return pairSystems(withB, far, 6200, 0);
}
