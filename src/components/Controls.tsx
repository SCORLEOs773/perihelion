import { DAYS_PER_YEAR } from "../physics";
import type { BodySpec } from "../physics";
import { speedRange } from "../sim/catalog";
import type { Preset } from "../sim/catalog";
import { resetSim } from "../sim/simClient";
import { useSimStore } from "../store/simStore";

function formatSpeed(yearsPerSecond: number): string {
  if (yearsPerSecond >= 1) return `${yearsPerSecond.toFixed(1)} yr / s`;
  return `${(yearsPerSecond * DAYS_PER_YEAR).toFixed(1)} days / s`;
}

function formatTime(years: number): string {
  if (years < 1) return `${(years * DAYS_PER_YEAR).toFixed(1)} days`;
  if (years < 1000) return `${years.toFixed(2)} yr`;
  return `${years.toFixed(0)} yr`;
}

interface Props {
  preset: Preset;
  bodies: BodySpec[];
}

export default function Controls({ preset, bodies }: Props) {
  const paused = useSimStore((s) => s.paused);
  const speed = useSimStore((s) => s.speed);
  const time = useSimStore((s) => s.time);
  const energyDrift = useSimStore((s) => s.energyDrift);
  const focus = useSimStore((s) => s.focus);
  const showLabels = useSimStore((s) => s.showLabels);
  const setPaused = useSimStore((s) => s.setPaused);
  const setSpeed = useSimStore((s) => s.setSpeed);
  const setFocus = useSimStore((s) => s.setFocus);
  const setShowLabels = useSimStore((s) => s.setShowLabels);

  const range = speedRange(preset);
  const logMin = Math.log10(range.min);
  const logMax = Math.log10(range.max);
  const logSpeed = Math.min(logMax, Math.max(logMin, Math.log10(speed)));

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
        min={logMin}
        max={logMax}
        step={0.01}
        value={logSpeed}
        onChange={(e) => setSpeed(10 ** Number(e.target.value))}
      />

      <div className="controls__label controls__label--spaced">
        <span>Follow</span>
      </div>
      <select
        value={focus ?? ""}
        onChange={(e) =>
          setFocus(e.target.value === "" ? null : e.target.value)
        }
        title="Centre the view on one body. Everything else is drawn relative to it."
      >
        <option value="">Centre of mass</option>
        {bodies.map((b) => (
          <option key={b.name} value={b.name}>
            {b.name}
          </option>
        ))}
      </select>

      <label className="controls__check">
        <input
          type="checkbox"
          checked={showLabels}
          onChange={(e) => setShowLabels(e.target.checked)}
        />
        Show names
      </label>

      <div className="controls__telemetry">
        <div>
          <span>Sim time</span>
          <span>{formatTime(time)}</span>
        </div>
        <div title="How much the total energy has changed since the start. Near zero means the physics is trustworthy.">
          <span>Energy drift ΔE/E₀</span>
          <span>{energyDrift.toExponential(2)}</span>
        </div>
      </div>
    </aside>
  );
}
