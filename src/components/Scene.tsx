import { Canvas } from "@react-three/fiber";
import { OrbitControls, Stars } from "@react-three/drei";
import type { BodySpec } from "../physics";
import Bodies from "./Bodies";
import Trails from "./Trails";

export default function Scene({ bodies }: { bodies: BodySpec[] }) {
  return (
    <Canvas camera={{ position: [0, 7, 12], fov: 55 }} dpr={[1, 2]}>
      <color attach="background" args={["#02030a"]} />

      <Stars
        radius={150}
        depth={60}
        count={6000}
        factor={4}
        saturation={0}
        fade
        speed={0.6}
      />

      {/* The star lights the planets. Tweak intensity if it looks too bright or dim. */}
      <ambientLight intensity={0.25} />
      <pointLight position={[0, 0, 0]} intensity={3} decay={0} />

      <Trails bodies={bodies} />
      <Bodies bodies={bodies} />

      <OrbitControls
        enableDamping
        dampingFactor={0.05}
        minDistance={0.5}
        maxDistance={200}
      />
    </Canvas>
  );
}
