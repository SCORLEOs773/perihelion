import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import type { Mesh } from "three";
import type { BodySpec } from "../physics";
import { focusPoint } from "../sim/focus";
import { simData } from "../sim/simData";
import { simToScene } from "../sim/coords";
import { useSimStore } from "../store/simStore";

interface Props {
  bodies: BodySpec[];
  /** Scene units per AU. */
  scale: number;
}

export default function Bodies({ bodies, scale }: Props) {
  const meshes = useRef<(Mesh | null)[]>([]);
  const showLabels = useSimStore((s) => s.showLabels);

  useFrame(() => {
    const p = simData.positions;
    if (p.length < bodies.length * 3) return;
    const [fx, fy, fz] = focusPoint(p, bodies, scale);

    for (let i = 0; i < bodies.length; i++) {
      const mesh = meshes.current[i];
      if (!mesh) continue;
      const [x, y, z] = simToScene(p[3 * i], p[3 * i + 1], p[3 * i + 2], scale);
      mesh.position.set(x - fx, y - fy, z - fz);
    }
  });

  return (
    <>
      {bodies.map((b, i) => (
        <mesh
          key={b.name}
          ref={(el) => {
            meshes.current[i] = el;
          }}
        >
          <sphereGeometry args={[b.displaySize ?? 0.1, 48, 48]} />
          {b.kind === "star" ? (
            <>
              <meshBasicMaterial color={b.color ?? "#ffffff"} />
              <pointLight intensity={2.5} decay={0} />
            </>
          ) : (
            <meshStandardMaterial
              color={b.color ?? "#ffffff"}
              roughness={0.8}
              metalness={0}
            />
          )}
          {showLabels && (
            <Html
              position={[0, (b.displaySize ?? 0.1) + 0.12, 0]}
              center
              zIndexRange={[4, 0]}
              style={{ pointerEvents: "none" }}
            >
              <span className="body-label">{b.name}</span>
            </Html>
          )}
        </mesh>
      ))}
    </>
  );
}
