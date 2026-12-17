/** Scene units per astronomical unit. */
export const SCENE_SCALE = 5;

/**
 * Simulation space has the orbital plane as x-y. Three.js has y pointing up,
 * so we map (x, y, z) -> (x, z, -y). This is a pure rotation (no mirroring),
 * so orbits keep their real direction and the orbital plane lies flat.
 */
export function simToScene(
  x: number,
  y: number,
  z: number,
): [number, number, number] {
  return [x * SCENE_SCALE, z * SCENE_SCALE, -y * SCENE_SCALE];
}
