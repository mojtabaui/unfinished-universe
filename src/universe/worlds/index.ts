import type { LocationId } from "@/content/locations";
import type { BuildOptions, World } from "../types";
import { build as academy } from "./academy";
import { build as aiLab } from "./ai-lab";
import { build as memoryGarden } from "./memory-garden";
import { build as nextFrontier } from "./next-frontier";
import { build as observatory } from "./observatory";
import { build as workshop } from "./workshop";

export { buildCore } from "./core";

export const worldBuilders: Record<LocationId, (o: BuildOptions) => World> = {
  observatory,
  workshop,
  academy,
  "ai-lab": aiLab,
  "memory-garden": memoryGarden,
  "next-frontier": nextFrontier,
};
