import { useEffect, useRef } from "react";
import type { ComponentRef, RefObject } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls, Stars } from "@react-three/drei";
import type { BodySpec } from "../physics";
import type { Preset } from "../sim/catalog";
import Bodies from "./Bodies";
import Trails from "./Trails";

type OrbitControlsRef = ComponentRef<typeof OrbitControls>;

/** Moves the camera to a good starting view whenever the preset changes. */
function CameraRig({
  distance,
  controlsRef,
}: {
  distance: number;
  controlsRef: RefObject<OrbitControlsRef | null>;
}) {
  const camera = useThree((s) => s.camera);

  useEffect(() => {
    camera.position.set(0, distance * 0.55, distance);
    const controls = controlsRef.current;
    if (controls) {
      controls.target.set(0, 0, 0);
      controls.update();
    }
  }, [camera, distance, controlsRef]);

  return null;
}

interface Props {
  preset: Preset;
  bodies: BodySpec[];
}

export default function Scene({ preset, bodies }: Props) {
  const controlsRef = useRef<OrbitControlsRef>(null);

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

      {/* Each star carries its own light (see Bodies). This is just a faint fill. */}
      <ambientLight intensity={0.25} />

      {/* key = preset id, so everything resets cleanly when you switch systems */}
      <Trails
        key={`trails-${preset.id}`}
        bodies={bodies}
        scale={preset.sceneScale}
      />
      <Bodies
        key={`bodies-${preset.id}`}
        bodies={bodies}
        scale={preset.sceneScale}
      />

      <CameraRig
        key={`rig-${preset.id}`}
        distance={preset.cameraDistance}
        controlsRef={controlsRef}
      />
      <OrbitControls
        ref={controlsRef}
        enableDamping
        dampingFactor={0.05}
        minDistance={0.3}
        maxDistance={preset.cameraDistance * 6}
      />
    </Canvas>
  );
}
