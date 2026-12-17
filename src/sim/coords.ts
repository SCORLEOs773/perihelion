/**
 * Simulation space has the orbital plane as x-y. Three.js has y pointing up,
 * so we map (x, y, z) -> (x, z, -y). This is a pure rotation (no mirroring),
 * so orbits keep their real direction and the orbital plane lies flat.
 * `scale` is scene units per AU and differs per preset.
 */
export function simToScene(
  x: number,
  y: number,
  z: number,
  scale: number,
): [number, number, number] {
  return [x * scale, z * scale, -y * scale];
}
