import { useEffect, useMemo, useState } from "react";
import Scene from "./components/Scene";
import Hud from "./components/Hud";
import Controls from "./components/Controls";
import PresetPicker from "./components/PresetPicker";
import DeveloperCredit from "./components/DeveloperCredit";
import { getPreset } from "./sim/catalog";
import { loadSim, startSim, stopSim } from "./sim/simClient";
import { useSimStore } from "./store/simStore";

export default function App() {
  const [presetId, setPresetId] = useState("sun-earth");
  const preset = getPreset(presetId);
  const bodies = useMemo(() => preset.create(), [preset]);

  // Start the physics worker once.
  useEffect(() => {
    startSim();
    return () => stopSim();
  }, []);

  // Whenever the preset changes, load its bodies, speed and starting focus.
  useEffect(() => {
    const store = useSimStore.getState();
    store.setFocus(preset.focus ?? null);
    store.setSpeed(preset.defaultSpeed);
    loadSim(bodies, preset.maxDt);
  }, [bodies, preset]);

  return (
    <div className="app">
      <div className="canvas-layer">
        <Scene preset={preset} bodies={bodies} />
      </div>
      <Hud />
      <PresetPicker activeId={presetId} onSelect={setPresetId} />
      <Controls preset={preset} bodies={bodies} />
      <DeveloperCredit />
    </div>
  );
}
