import type { NBodySystem } from "./system";

/**
 * Velocity Verlet (kick-drift-kick leapfrog).
 * Symplectic: energy error stays bounded instead of growing forever.
 * Requires sys.acc to be valid on entry (the system keeps it up to date).
 */
export function stepVelocityVerlet(sys: NBodySystem, dt: number): void {
  const { pos, vel, acc } = sys;
  const len = 3 * sys.n;
  const half = 0.5 * dt;

  for (let i = 0; i < len; i++) vel[i] += acc[i] * half; // kick
  for (let i = 0; i < len; i++) pos[i] += vel[i] * dt; // drift
  sys.computeAccelerations();
  for (let i = 0; i < len; i++) vel[i] += acc[i] * half; // kick

  sys.time += dt;
}

/**
 * Explicit Euler. NOT used by the app. It exists only so our tests can
 * demonstrate why it is wrong for orbits: it keeps adding energy.
 */
export function stepEuler(sys: NBodySystem, dt: number): void {
  const { pos, vel, acc } = sys;
  const len = 3 * sys.n;

  for (let i = 0; i < len; i++) pos[i] += vel[i] * dt;
  for (let i = 0; i < len; i++) vel[i] += acc[i] * dt;
  sys.computeAccelerations();

  sys.time += dt;
}
