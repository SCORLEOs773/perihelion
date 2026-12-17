import type { BodySpec } from "./types";

/** Messages the UI sends to the physics worker. */
export type ToWorker =
  | { type: "init"; bodies: BodySpec[] }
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
