/**
 * Live simulation snapshot. Deliberately NOT React state: the 3D scene reads
 * it every animation frame, and putting it in React would cause 60
 * re-renders per second.
 */
interface SimData {
  /** Changes whenever the system is (re)created. */
  epoch: number;
  /** Simulated years. */
  time: number;
  /** x,y,z per body in AU (simulation coordinates). */
  positions: Float32Array;
}

export const simData: SimData = {
  epoch: 0,
  time: 0,
  positions: new Float32Array(0),
};
