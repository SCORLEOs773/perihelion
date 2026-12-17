import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Mesh } from "three";
import type { BodySpec } from "../physics";
import { simData } from "../sim/simData";
import { simToScene } from "../sim/coords";

export default function Bodies({ bodies }: { bodies: BodySpec[] }) {
  const meshes = useRef<(Mesh | null)[]>([]);

  useFrame(() => {
    const p = simData.positions;
    if (p.length < bodies.length * 3) return;

    for (let i = 0; i < bodies.length; i++) {
      const mesh = meshes.current[i];
      if (!mesh) continue;
      const [x, y, z] = simToScene(p[3 * i], p[3 * i + 1], p[3 * i + 2]);
      mesh.position.set(x, y, z);
    }
  });

  return (
    <>
      {bodies.map((b, i) => (
        <mesh
          key={b.name}
          position={simToScene(...b.position)}
          ref={(el) => {
            meshes.current[i] = el;
          }}
        >
          <sphereGeometry args={[b.displaySize ?? 0.1, 48, 48]} />
          {b.kind === "star" ? (
            <meshBasicMaterial color={b.color ?? "#ffffff"} />
          ) : (
            <meshStandardMaterial
              color={b.color ?? "#ffffff"}
              roughness={0.8}
              metalness={0}
            />
          )}
        </mesh>
      ))}
    </>
  );
}
