import { create } from "zustand";

interface SimState {
  paused: boolean;
  /** Simulated years per real second. */
  speed: number;
  /** Simulated time in years (updated ~10×/s). */
  time: number;
  /** Relative energy drift (E - E0) / |E0|. */
  energyDrift: number;
  /** Name of the body the view follows, or null for the system's centre of mass. */
  focus: string | null;
  showLabels: boolean;

  setPaused: (paused: boolean) => void;
  setSpeed: (speed: number) => void;
  setTelemetry: (time: number, energyDrift: number) => void;
  setFocus: (focus: string | null) => void;
  setShowLabels: (show: boolean) => void;
}

export const useSimStore = create<SimState>()((set) => ({
  paused: false,
  speed: 0.25,
  time: 0,
  energyDrift: 0,
  focus: null,
  showLabels: true,

  setPaused: (paused) => set({ paused }),
  setSpeed: (speed) => set({ speed }),
  setTelemetry: (time, energyDrift) => set({ time, energyDrift }),
  setFocus: (focus) => set({ focus }),
  setShowLabels: (showLabels) => set({ showLabels }),
}));
