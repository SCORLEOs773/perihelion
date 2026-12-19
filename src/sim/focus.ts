import type { BodySpec } from "../physics";
import { useSimStore } from "../store/simStore";
import { simToScene } from "./coords";

/**
 * Scene-space position of the body the view is following, or the origin
 * when following the system's centre of mass. Everything is drawn relative
 * to this point, so the focused body stays still in the middle of the screen.
 */
export function focusPoint(
  positions: Float32Array,
  bodies: BodySpec[],
  scale: number,
): [number, number, number] {
  const name = useSimStore.getState().focus;
  if (name === null) return [0, 0, 0];
  const i = bodies.findIndex((b) => b.name === name);
  if (i < 0) return [0, 0, 0];
  return simToScene(
    positions[3 * i],
    positions[3 * i + 1],
    positions[3 * i + 2],
    scale,
  );
}
