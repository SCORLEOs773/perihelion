export type Vec3 = [number, number, number];

/** Description of one body before it enters the simulation. */
export interface BodySpec {
  name: string;
  mass: number; // solar masses
  radius: number; // AU (used later for collision detection)
  position: Vec3; // AU
  velocity: Vec3; // AU / year

  // Visual hints (ignored by the physics engine)
  kind?: "star" | "planet";
  color?: string;
  /** Size of the sphere in scene units (not to scale, real planets would be invisible). */
  displaySize?: number;
}
