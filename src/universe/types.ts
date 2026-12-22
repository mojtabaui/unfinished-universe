import type { Object3D, Group, Scene } from "three";

export type Quality = "high" | "low";

export type BuildOptions = { quality: Quality };

/** Something inside a world that can be pointed at and opened. */
export type Hotspot = {
  /** MachineId in the Workshop, MemoryId in the Memory Garden. */
  id: string;
  /** Raycast target. Hover and click on any descendant counts. */
  object: Object3D;
  /** Empty object placed where the HTML label should sit, just above the prop. */
  anchor: Object3D;
};

/** Camera framing for the close-up of a world, relative to its group. */
export type ViewHint = {
  target: [number, number, number];
  distance: number;
  /** Radians. 0 looks from +z, positive turns towards +x. */
  azimuth: number;
  /** Radians above the horizon. */
  elevation: number;
};

export type World = {
  /** Origin is the centre of the walkable top surface; y is up. */
  group: Group;
  view: ViewHint;
  hotspots: Hotspot[];
  /** Ambient motion. `t` is seconds and stands still when motion is paused. */
  update: (t: number, dt: number) => void;
  /** Eased 0 to 1 while the pointer is over a hotspot, or 1 while it is open. */
  setHotspotGlow?: (id: string, amount: number) => void;
};

/** Lights, sky, fog and drifting astronomical objects. */
export type Environment = {
  attach: (scene: Scene) => void;
  update: (t: number, dt: number) => void;
};
