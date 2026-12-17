import { NBodySystem, relativeDrift, stepVelocityVerlet } from "./index";
import type { BodySpec } from "./types";
import type { FromWorker, ToWorker } from "./protocol";

const ctx = self as unknown as Worker;

/** Largest allowed time step: 0.0002 yr ≈ 1.75 hours. */
const MAX_DT = 0.0002;
/** Safety valve so extreme speeds can never freeze the worker. */
const MAX_SUBSTEPS = 5000;
const TICK_MS = 16;

let specs: BodySpec[] = [];
let sys: NBodySystem | null = null;
let e0 = 0;
let epoch = 0;
let speed = 0.25; // simulated years per real second
let paused = false;
let last = performance.now();

function build(): void {
  sys = NBodySystem.fromBodies(specs);
  sys.toBarycentricFrame();
  e0 = sys.totalEnergy();
  epoch += 1;
  post();
}

function post(): void {
  if (!sys) return;
  const positions = new Float32Array(3 * sys.n);
  for (let i = 0; i < positions.length; i++) positions[i] = sys.pos[i];

  const msg: FromWorker = {
    type: "frame",
    epoch,
    time: sys.time,
    energyDrift: relativeDrift(sys.totalEnergy(), e0),
    positions,
  };
  ctx.postMessage(msg, [positions.buffer]);
}

function tick(): void {
  const now = performance.now();
  const realDt = Math.min((now - last) / 1000, 0.1);
  last = now;
  if (!sys) return;

  if (!paused) {
    const advance = speed * realDt; // simulated years this tick
    const substeps = Math.min(
      Math.max(1, Math.ceil(advance / MAX_DT)),
      MAX_SUBSTEPS,
    );
    const dt = advance / substeps;
    for (let i = 0; i < substeps; i++) stepVelocityVerlet(sys, dt);
  }
  post();
}

ctx.onmessage = (e: MessageEvent<ToWorker>) => {
  const msg = e.data;
  switch (msg.type) {
    case "init":
      specs = msg.bodies;
      build();
      break;
    case "reset":
      build();
      break;
    case "setSpeed":
      speed = msg.yearsPerSecond;
      break;
    case "setPaused":
      paused = msg.paused;
      last = performance.now();
      break;
  }
};

setInterval(tick, TICK_MS);
