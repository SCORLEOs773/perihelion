import { DAYS_PER_YEAR } from "../physics";
import { resetSim } from "../sim/simClient";
import { useSimStore } from "../store/simStore";

function formatSpeed(yearsPerSecond: number): string {
  if (yearsPerSecond >= 1) return `${yearsPerSecond.toFixed(1)} yr / s`;
  return `${(yearsPerSecond * DAYS_PER_YEAR).toFixed(1)} days / s`;
}

export default function Controls() {
  const paused = useSimStore((s) => s.paused);
  const speed = useSimStore((s) => s.speed);
  const time = useSimStore((s) => s.time);
  const energyDrift = useSimStore((s) => s.energyDrift);
  const setPaused = useSimStore((s) => s.setPaused);
  const setSpeed = useSimStore((s) => s.setSpeed);

  return (
    <aside className="controls">
      <div className="controls__buttons">
        <button onClick={() => setPaused(!paused)}>
          {paused ? "▶ Play" : "❚❚ Pause"}
        </button>
        <button onClick={resetSim}>↺ Reset</button>
      </div>

      <div className="controls__label">
        <span>Speed</span>
        <span>{formatSpeed(speed)}</span>
      </div>
      <input
        type="range"
        min={-2}
        max={2}
        step={0.01}
        value={Math.log10(speed)}
        onChange={(e) => setSpeed(10 ** Number(e.target.value))}
      />

      <div className="controls__telemetry">
        <div>
          <span>Sim time</span>
          <span>{time.toFixed(2)} yr</span>
        </div>
        <div>
          <span>Energy drift ΔE/E₀</span>
          <span>{energyDrift.toExponential(2)}</span>
        </div>
      </div>
    </aside>
  );
}
