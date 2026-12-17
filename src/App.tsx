import { useEffect } from "react";
import Scene from "./components/Scene";
import Hud from "./components/Hud";
import Controls from "./components/Controls";
import DeveloperCredit from "./components/DeveloperCredit";
import { sunEarth } from "./physics";
import { startSim, stopSim } from "./sim/simClient";

const BODIES = sunEarth();

export default function App() {
  useEffect(() => {
    startSim(BODIES);
    return () => stopSim();
  }, []);

  return (
    <div className="app">
      <div className="canvas-layer">
        <Scene bodies={BODIES} />
      </div>
      <Hud />
      <Controls />
      <DeveloperCredit />
    </div>
  );
}
