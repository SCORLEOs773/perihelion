import {
  alphaCentauri,
  figureEight,
  innerSolarSystem,
  kepler16,
  sunEarth,
} from "../physics";
import type { BodySpec } from "../physics";

export interface Preset {
  id: string;
  name: string;
  tagline: string;
  create: () => BodySpec[];
  /** Scene units per AU: bigger = more zoomed in. */
  sceneScale: number;
  /** Starting camera distance in scene units. */
  cameraDistance: number;
  /** Starting speed in simulated years per real second. */
  defaultSpeed: number;
}

export const PRESETS: Preset[] = [
  {
    id: "sun-earth",
    name: "Sun & Earth",
    tagline: "The baseline: one planet, one star",
    create: sunEarth,
    sceneScale: 5,
    cameraDistance: 12,
    defaultSpeed: 0.25,
  },
  {
    id: "inner-solar",
    name: "Inner Solar System",
    tagline: "Mercury to Mars, plus Jupiter",
    create: innerSolarSystem,
    sceneScale: 3,
    cameraDistance: 28,
    defaultSpeed: 0.3,
  },
  {
    id: "alpha-centauri",
    name: "Alpha Centauri",
    tagline: "A planet orbiting one star of a binary",
    create: alphaCentauri,
    sceneScale: 1,
    cameraDistance: 55,
    defaultSpeed: 1,
  },
  {
    id: "kepler-16",
    name: "Kepler-16",
    tagline: "A real planet orbiting two suns",
    create: kepler16,
    sceneScale: 12,
    cameraDistance: 22,
    defaultSpeed: 0.08,
  },
  {
    id: "figure-8",
    name: "Figure-8",
    tagline: "Three stars on one looping path",
    create: figureEight,
    sceneScale: 4,
    cameraDistance: 12,
    defaultSpeed: 0.1,
  },
];

export function getPreset(id: string): Preset {
  return PRESETS.find((p) => p.id === id) ?? PRESETS[0];
}
