import Scene from "./components/Scene";
import Hud from "./components/Hud";
import DeveloperCredit from "./components/DeveloperCredit";

export default function App() {
  return (
    <div className="app">
      <div className="canvas-layer">
        <Scene />
      </div>
      <Hud />
      <DeveloperCredit />
    </div>
  );
}
