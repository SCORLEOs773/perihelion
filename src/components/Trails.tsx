import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { BodySpec } from "../physics";
import { focusPoint } from "../sim/focus";
import { simData } from "../sim/simData";
import { simToScene } from "../sim/coords";
import { useSimStore } from "../store/simStore";

/** Number of points kept per trail. */
const TRAIL_POINTS = 500;

interface Trail {
  line: THREE.Line;
  positions: Float32Array;
  attribute: THREE.BufferAttribute;
}

function makeTrail(color: string): Trail {
  const positions = new Float32Array(TRAIL_POINTS * 3);
  const colors = new Float32Array(TRAIL_POINTS * 3);
  const base = new THREE.Color(color);

  // Oldest point (index 0) is black = invisible under additive blending,
  // newest point is full colour. That produces the fade-out effect.
  for (let i = 0; i < TRAIL_POINTS; i++) {
    const fade = (i / (TRAIL_POINTS - 1)) ** 2;
    colors[3 * i] = base.r * fade;
    colors[3 * i + 1] = base.g * fade;
    colors[3 * i + 2] = base.b * fade;
  }

  const attribute = new THREE.BufferAttribute(positions, 3);
  attribute.setUsage(THREE.DynamicDrawUsage);

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", attribute);
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  const material = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const line = new THREE.Line(geometry, material);
  line.frustumCulled = false; // the line moves; its initial bounds are meaningless
  return { line, positions, attribute };
}

interface Props {
  bodies: BodySpec[];
  /** Scene units per AU. */
  scale: number;
}

export default function Trails({ bodies, scale }: Props) {
  const trails = useMemo(
    () => bodies.map((b) => makeTrail(b.color ?? "#ffffff")),
    [bodies],
  );
  const seen = useRef<{
    epoch: number;
    time: number;
    focus: string | null | undefined;
  }>({
    epoch: -1,
    time: -1,
    focus: undefined,
  });

  useEffect(() => {
    return () => {
      trails.forEach((t) => {
        t.line.geometry.dispose();
        (t.line.material as THREE.Material).dispose();
      });
    };
  }, [trails]);

  useFrame(() => {
    const p = simData.positions;
    if (p.length < bodies.length * 3) return;
    const s = seen.current;
    const focus = useSimStore.getState().focus;
    const [fx, fy, fz] = focusPoint(p, bodies, scale);

    // Position of body i relative to the followed body, in scene units.
    const relative = (i: number): [number, number, number] => {
      const [x, y, z] = simToScene(p[3 * i], p[3 * i + 1], p[3 * i + 2], scale);
      return [x - fx, y - fy, z - fz];
    };

    // New or reset system, or the followed body changed: restart every trail.
    if (s.epoch !== simData.epoch || s.focus !== focus) {
      s.epoch = simData.epoch;
      s.time = simData.time;
      s.focus = focus;
      trails.forEach((t, i) => {
        const [x, y, z] = relative(i);
        for (let k = 0; k < TRAIL_POINTS; k++) {
          t.positions[3 * k] = x;
          t.positions[3 * k + 1] = y;
          t.positions[3 * k + 2] = z;
        }
        t.attribute.needsUpdate = true;
      });
      return;
    }

    // Only add a point when simulated time actually advanced (not while paused).
    if (simData.time === s.time) return;
    s.time = simData.time;

    const end = 3 * (TRAIL_POINTS - 1);
    trails.forEach((t, i) => {
      t.positions.copyWithin(0, 3); // drop the oldest point
      const [x, y, z] = relative(i);
      t.positions[end] = x;
      t.positions[end + 1] = y;
      t.positions[end + 2] = z;
      t.attribute.needsUpdate = true;
    });
  });

  return (
    <>
      {trails.map((t, i) => (
        <primitive key={bodies[i].name} object={t.line} />
      ))}
    </>
  );
}
