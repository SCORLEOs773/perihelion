import { Canvas } from "@react-three/fiber";
import { OrbitControls, Stars } from "@react-three/drei";

export default function Scene() {
  return (
    <Canvas camera={{ position: [0, 6, 14], fov: 55 }} dpr={[1, 2]}>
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

      {/* Temporary placeholder sun: replaced by real simulated bodies later */}
      <mesh>
        <sphereGeometry args={[1, 64, 64]} />
        <meshBasicMaterial color="#ffd27a" />
      </mesh>

      <OrbitControls
        enableDamping
        dampingFactor={0.05}
        minDistance={2}
        maxDistance={200}
      />
    </Canvas>
  );
}
