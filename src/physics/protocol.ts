import type { BodySpec } from "./types";

/** Most physics sub-steps the worker will run in one tick. */
export const MAX_SUBSTEPS = 12_000;
/** Length of one worker tick, in seconds. */
export const TICK_SECONDS = 0.016;

/**
 * Fastest simulation speed (simulated years per real second) that still
 * uses the full-accuracy time step for a given maximum step size.
 */
export function safeMaxSpeed(maxDt: number): number {
  return (0.7 * MAX_SUBSTEPS * maxDt) / TICK_SECONDS;
}

/** Messages the UI sends to the physics worker. */
export type ToWorker =
  | { type: "init"; bodies: BodySpec[]; maxDt: number }
  | { type: "reset" }
  | { type: "setSpeed"; yearsPerSecond: number }
  | { type: "setPaused"; paused: boolean };

/** One snapshot of the simulation, sent ~60 times per second. */
export interface FrameMessage {
  type: "frame";
  /** Increases whenever the system is (re)created, so the UI can clear trails. */
  epoch: number;
  /** Simulated time in years. */
  time: number;
  /** (E - E0) / |E0| */
  energyDrift: number;
  /** x,y,z per body in AU (simulation coordinates). */
  positions: Float32Array;
}

export type FromWorker = FrameMessage;