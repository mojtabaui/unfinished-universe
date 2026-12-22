import { useSyncExternalStore } from "react";
import type { LocationId } from "@/content/locations";

/** Bridge between the React pages and the render loop. */
export type StageState = {
  status: "idle" | "loading" | "ready" | "unavailable";
  /** How many of the six worlds have been built so far. */
  built: number;
  hoverWorld: LocationId | null;
  hoverHotspot: string | null;
  openHotspot: string | null;
  paused: boolean;
};

const initial: StageState = {
  status: "idle",
  built: 0,
  hoverWorld: null,
  hoverHotspot: null,
  openHotspot: null,
  paused: false,
};

let state = initial;
const listeners = new Set<() => void>();

export const getStage = () => state;

export function setStage(patch: Partial<StageState>) {
  const changed = (Object.keys(patch) as (keyof StageState)[]).some((k) => patch[k] !== state[k]);
  if (!changed) return;
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}

export function subscribeStage(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useStage<T>(select: (s: StageState) => T): T {
  return useSyncExternalStore(
    subscribeStage,
    () => select(state),
    () => select(initial),
  );
}

/** HTML labels the engine moves every frame, keyed by world id. */
export const worldLabels = new Map<string, HTMLElement>();

/** One-off requests from the map controls. */
export type StageCommand = "zoom-in" | "zoom-out" | "reset" | "turn-left" | "turn-right";
const commandListeners = new Set<(c: StageCommand) => void>();
export const sendStage = (c: StageCommand) => commandListeners.forEach((l) => l(c));
export function onStageCommand(l: (c: StageCommand) => void) {
  commandListeners.add(l);
  return () => {
    commandListeners.delete(l);
  };
}
