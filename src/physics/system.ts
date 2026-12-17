import { G } from "./constants";
import type { BodySpec, Vec3 } from "./types";

export interface SystemOptions {
  /** Plummer softening length in AU. 0 = pure Newtonian gravity. */
  softening?: number;
}

/**
 * State of an N-body system, stored as flat Float64Arrays
 * (x0,y0,z0,x1,y1,z1,...). This is fast and can later be transferred
 * between a Web Worker and the UI without copying.
 */
export class NBodySystem {
  readonly n: number;
  readonly names: string[];
  readonly mass: Float64Array;
  readonly radius: Float64Array;
  readonly pos: Float64Array;
  readonly vel: Float64Array;
  readonly acc: Float64Array;
  readonly softening: number;
  time = 0; // years

  private constructor(bodies: BodySpec[], softening: number) {
    this.n = bodies.length;
    this.softening = softening;
    this.names = bodies.map((b) => b.name);
    this.mass = Float64Array.from(bodies, (b) => b.mass);
    this.radius = Float64Array.from(bodies, (b) => b.radius);
    this.pos = new Float64Array(3 * this.n);
    this.vel = new Float64Array(3 * this.n);
    this.acc = new Float64Array(3 * this.n);
    bodies.forEach((b, i) => {
      this.pos.set(b.position, 3 * i);
      this.vel.set(b.velocity, 3 * i);
    });
    this.computeAccelerations();
  }

  static fromBodies(
    bodies: BodySpec[],
    options: SystemOptions = {},
  ): NBodySystem {
    return new NBodySystem(bodies, options.softening ?? 0);
  }

  /** Newtonian gravity, O(n²), using Newton's third law to halve the work. */
  computeAccelerations(): void {
    const { n, mass, pos, acc } = this;
    const eps2 = this.softening * this.softening;
    acc.fill(0);

    for (let i = 0; i < n; i++) {
      const i3 = 3 * i;
      for (let j = i + 1; j < n; j++) {
        const j3 = 3 * j;
        const dx = pos[j3] - pos[i3];
        const dy = pos[j3 + 1] - pos[i3 + 1];
        const dz = pos[j3 + 2] - pos[i3 + 2];
        const r2 = dx * dx + dy * dy + dz * dz + eps2;
        const invR3 = 1 / (r2 * Math.sqrt(r2));
        const fi = G * mass[j] * invR3; // pull on i, towards j
        const fj = G * mass[i] * invR3; // pull on j, towards i

        acc[i3] += dx * fi;
        acc[i3 + 1] += dy * fi;
        acc[i3 + 2] += dz * fi;
        acc[j3] -= dx * fj;
        acc[j3 + 1] -= dy * fj;
        acc[j3 + 2] -= dz * fj;
      }
    }
  }

  kineticEnergy(): number {
    let k = 0;
    for (let i = 0; i < this.n; i++) {
      const i3 = 3 * i;
      const v2 =
        this.vel[i3] ** 2 + this.vel[i3 + 1] ** 2 + this.vel[i3 + 2] ** 2;
      k += 0.5 * this.mass[i] * v2;
    }
    return k;
  }

  potentialEnergy(): number {
    const { n, mass, pos } = this;
    const eps2 = this.softening * this.softening;
    let u = 0;
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const dx = pos[3 * j] - pos[3 * i];
        const dy = pos[3 * j + 1] - pos[3 * i + 1];
        const dz = pos[3 * j + 2] - pos[3 * i + 2];
        const r = Math.sqrt(dx * dx + dy * dy + dz * dz + eps2);
        u -= (G * mass[i] * mass[j]) / r;
      }
    }
    return u;
  }

  totalEnergy(): number {
    return this.kineticEnergy() + this.potentialEnergy();
  }

  /** Total linear momentum (should stay ~0 in the barycentric frame). */
  momentum(): Vec3 {
    const p: Vec3 = [0, 0, 0];
    for (let i = 0; i < this.n; i++) {
      for (let k = 0; k < 3; k++) {
        p[k] += this.mass[i] * this.vel[3 * i + k];
      }
    }
    return p;
  }

  /** Total angular momentum about the origin. */
  angularMomentum(): Vec3 {
    const L: Vec3 = [0, 0, 0];
    for (let i = 0; i < this.n; i++) {
      const i3 = 3 * i;
      const x = this.pos[i3];
      const y = this.pos[i3 + 1];
      const z = this.pos[i3 + 2];
      const vx = this.vel[i3];
      const vy = this.vel[i3 + 1];
      const vz = this.vel[i3 + 2];
      const m = this.mass[i];
      L[0] += m * (y * vz - z * vy);
      L[1] += m * (z * vx - x * vz);
      L[2] += m * (x * vy - y * vx);
    }
    return L;
  }

  centerOfMass(): { position: Vec3; velocity: Vec3 } {
    let total = 0;
    const position: Vec3 = [0, 0, 0];
    const velocity: Vec3 = [0, 0, 0];
    for (let i = 0; i < this.n; i++) {
      const m = this.mass[i];
      total += m;
      for (let k = 0; k < 3; k++) {
        position[k] += m * this.pos[3 * i + k];
        velocity[k] += m * this.vel[3 * i + k];
      }
    }
    for (let k = 0; k < 3; k++) {
      position[k] /= total;
      velocity[k] /= total;
    }
    return { position, velocity };
  }

  /** Shift to the centre-of-mass frame so the system doesn't drift away. */
  toBarycentricFrame(): void {
    const { position, velocity } = this.centerOfMass();
    for (let i = 0; i < this.n; i++) {
      for (let k = 0; k < 3; k++) {
        this.pos[3 * i + k] -= position[k];
        this.vel[3 * i + k] -= velocity[k];
      }
    }
    this.computeAccelerations();
  }
}
