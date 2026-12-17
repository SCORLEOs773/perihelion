import type { Vec3 } from "./types";

/** (E - E0) / |E0|: the number we show in the "Energy Drift" meter. */
export function relativeDrift(current: number, initial: number): number {
  return (current - initial) / Math.abs(initial);
}

export function magnitude(v: Vec3): number {
  return Math.hypot(v[0], v[1], v[2]);
}
