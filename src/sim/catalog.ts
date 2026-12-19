import {
  alphaCentauri,
  castor,
  etaCassiopeiae,
  figureEight,
  hd131399,
  innerSolarSystem,
  kepler16,
  kepler296,
  kepler34,
  kepler420,
  kepler47,
  kepler64,
  mizar,
  nuScorpii,
  polaris,
  sunEarth,
} from "../physics";
import { safeMaxSpeed } from "../physics/protocol";
import type { BodySpec } from "../physics";

export type Confidence = "measured" | "partial" | "idealised" | "illustrative";

export type Group =
  | "Starter worlds"
  | "Planets around two suns"
  | "Planets in star systems"
  | "Famous multiple stars";

export const GROUPS: Group[] = [
  "Starter worlds",
  "Planets around two suns",
  "Planets in star systems",
  "Famous multiple stars",
];

export const CONFIDENCE_LABEL: Record<Confidence, string> = {
  measured: "Measured",
  partial: "Partly assumed",
  idealised: "Idealised",
  illustrative: "Illustrative",
};

export const CONFIDENCE_HINT: Record<Confidence, string> = {
  measured: "Built from published, measured orbits and masses.",
  partial:
    "Mostly measured, but some values (a mass, an orbit shape) are estimated or assumed.",
  idealised: "A simplified textbook setup (perfect circles, rounded numbers).",
  illustrative:
    "Real structure and periods, but several star masses are typical values, not measurements.",
};

export interface Preset {
  id: string;
  name: string;
  tagline: string;
  group: Group;
  confidence: Confidence;
  create: () => BodySpec[];
  /** Scene units per AU: bigger = more zoomed in. */
  sceneScale: number;
  /** Starting camera distance in scene units. */
  cameraDistance: number;
  /** Starting speed in simulated years per real second. */
  defaultSpeed: number;
  /** Largest physics time step (years) that keeps this system accurate. */
  maxDt: number;
  /** Body the view starts centred on (defaults to the centre of mass). */
  focus?: string;
}

export const PRESETS: Preset[] = [
  /* Starter worlds */
  {
    id: "sun-earth",
    name: "Sun & Earth",
    tagline: "The baseline: one planet, one star",
    group: "Starter worlds",
    confidence: "idealised",
    create: sunEarth,
    sceneScale: 5,
    cameraDistance: 12,
    defaultSpeed: 0.25,
    maxDt: 0.0002,
  },
  {
    id: "inner-solar",
    name: "Inner Solar System",
    tagline: "Mercury to Mars, plus Jupiter",
    group: "Starter worlds",
    confidence: "idealised",
    create: innerSolarSystem,
    sceneScale: 3,
    cameraDistance: 28,
    defaultSpeed: 0.3,
    maxDt: 0.0002,
  },
  {
    id: "figure-8",
    name: "Figure-8",
    tagline: "Three stars on one looping path",
    group: "Starter worlds",
    confidence: "idealised",
    create: figureEight,
    sceneScale: 4,
    cameraDistance: 12,
    defaultSpeed: 0.1,
    maxDt: 0.0002,
  },

  /* Planets around two suns */
  {
    id: "kepler-16",
    name: "Kepler-16",
    tagline: "A real planet orbiting two suns",
    group: "Planets around two suns",
    confidence: "measured",
    create: kepler16,
    sceneScale: 12,
    cameraDistance: 22,
    defaultSpeed: 0.08,
    maxDt: 0.0002,
  },
  {
    id: "kepler-34",
    name: "Kepler-34",
    tagline: "Twin suns on a stretched-out orbit",
    group: "Planets around two suns",
    confidence: "measured",
    create: kepler34,
    sceneScale: 6,
    cameraDistance: 16,
    defaultSpeed: 0.1,
    maxDt: 0.00005,
  },
  {
    id: "kepler-47",
    name: "Kepler-47",
    tagline: "Three planets around two suns",
    group: "Planets around two suns",
    confidence: "partial",
    create: kepler47,
    sceneScale: 10,
    cameraDistance: 22,
    defaultSpeed: 0.04,
    maxDt: 0.00005,
  },
  {
    id: "kepler-64",
    name: "Kepler-64",
    tagline: "A planet in a four-star system",
    group: "Planets around two suns",
    confidence: "partial",
    create: kepler64,
    sceneScale: 10,
    cameraDistance: 18,
    defaultSpeed: 0.05,
    maxDt: 0.00005,
  },

  /* Planets in star systems */
  {
    id: "alpha-centauri",
    name: "Alpha Centauri",
    tagline: "A planet orbiting one star of a binary",
    group: "Planets in star systems",
    confidence: "partial",
    create: alphaCentauri,
    sceneScale: 1,
    cameraDistance: 55,
    defaultSpeed: 1,
    maxDt: 0.0005,
  },
  {
    id: "kepler-420",
    name: "Kepler-420",
    tagline: "A giant planet on a wildly oval orbit",
    group: "Planets in star systems",
    confidence: "partial",
    create: kepler420,
    sceneScale: 12,
    cameraDistance: 20,
    defaultSpeed: 0.05,
    maxDt: 0.00005,
    focus: "Kepler-420A",
  },
  {
    id: "kepler-296",
    name: "Kepler-296",
    tagline: "Five small planets, one binary",
    group: "Planets in star systems",
    confidence: "partial",
    create: kepler296,
    sceneScale: 25,
    cameraDistance: 14,
    defaultSpeed: 0.03,
    maxDt: 0.00005,
    focus: "Kepler-296A",
  },
  {
    id: "hd-131399",
    name: "HD 131399",
    tagline: "The planet that turned out to be a star",
    group: "Planets in star systems",
    confidence: "partial",
    create: hd131399,
    sceneScale: 0.5,
    cameraDistance: 260,
    defaultSpeed: 15,
    maxDt: 0.01,
    focus: "HD 131399 A",
  },

  /* Famous multiple stars */
  {
    id: "eta-cas",
    name: "Eta Cassiopeiae",
    tagline: "A Sun-like star and an orange dwarf",
    group: "Famous multiple stars",
    confidence: "measured",
    create: etaCassiopeiae,
    sceneScale: 1,
    cameraDistance: 140,
    defaultSpeed: 15,
    maxDt: 0.01,
  },
  {
    id: "polaris",
    name: "Polaris",
    tagline: "The North Star is three stars",
    group: "Famous multiple stars",
    confidence: "partial",
    create: polaris,
    sceneScale: 0.6,
    cameraDistance: 30,
    defaultSpeed: 3,
    maxDt: 0.01,
    focus: "Polaris Aa",
  },
  {
    id: "mizar",
    name: "Mizar",
    tagline: "Two pairs of stars, orbiting each other",
    group: "Famous multiple stars",
    confidence: "partial",
    create: mizar,
    sceneScale: 15,
    cameraDistance: 12,
    defaultSpeed: 0.02,
    maxDt: 0.00002,
    focus: "Mizar Aa",
  },
  {
    id: "castor",
    name: "Castor",
    tagline: "Six stars in three pairs",
    group: "Famous multiple stars",
    confidence: "measured",
    create: castor,
    sceneScale: 40,
    cameraDistance: 16,
    defaultSpeed: 0.02,
    maxDt: 0.00001,
    focus: "Castor Aa",
  },
  {
    id: "nu-scorpii",
    name: "Nu Scorpii",
    tagline: "A nest of stars within stars",
    group: "Famous multiple stars",
    confidence: "illustrative",
    create: nuScorpii,
    sceneScale: 10,
    cameraDistance: 6,
    defaultSpeed: 0.05,
    maxDt: 0.00002,
    focus: "Nu Sco Aa",
  },
];

export function getPreset(id: string): Preset {
  return PRESETS.find((p) => p.id === id) ?? PRESETS[0];
}

/** Speed slider limits (simulated years per real second) for a preset. */
export function speedRange(preset: Preset): { min: number; max: number } {
  return {
    min: preset.defaultSpeed / 100,
    max: Math.min(preset.defaultSpeed * 1000, safeMaxSpeed(preset.maxDt)),
  };
}
