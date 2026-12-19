import type { BodySpec } from "../physics";
import type { FromWorker, ToWorker } from "../physics/protocol";
import { useSimStore } from "../store/simStore";
import { simData } from "./simData";

let worker: Worker | null = null;
let unsubscribe: (() => void) | null = null;
let lastTelemetry = 0;

function send(msg: ToWorker): void {
  worker?.postMessage(msg);
}

/** Starts the physics worker. Call loadSim() afterwards to give it a system. */
export function startSim(): void {
  stopSim();

  const w = new Worker(new URL("../physics/worker.ts", import.meta.url), {
    type: "module",
  });
  worker = w;

  w.onmessage = (e: MessageEvent<FromWorker>) => {
    const frame = e.data;
    simData.epoch = frame.epoch;
    simData.time = frame.time;
    simData.positions = frame.positions;

    // The readouts only need ~10 updates per second.
    const now = performance.now();
    if (now - lastTelemetry > 100) {
      lastTelemetry = now;
      useSimStore.getState().setTelemetry(frame.time, frame.energyDrift);
    }
  };

  const { speed, paused } = useSimStore.getState();
  send({ type: "setSpeed", yearsPerSecond: speed });
  send({ type: "setPaused", paused });

  // Forward UI changes to the worker.
  unsubscribe = useSimStore.subscribe((state, prev) => {
    if (state.speed !== prev.speed) {
      send({ type: "setSpeed", yearsPerSecond: state.speed });
    }
    if (state.paused !== prev.paused) {
      send({ type: "setPaused", paused: state.paused });
    }
  });
}

/** Replaces the running system with a new set of bodies. */
export function loadSim(bodies: BodySpec[], maxDt: number): void {
  send({ type: "init", bodies, maxDt });
}

export function resetSim(): void {
  send({ type: "reset" });
}

export function stopSim(): void {
  unsubscribe?.();
  unsubscribe = null;
  worker?.terminate();
  worker = null;

  simData.epoch = 0;
  simData.time = 0;
  simData.positions = new Float32Array(0);
}
