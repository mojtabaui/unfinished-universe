export type LocationId =
  | "observatory"
  | "workshop"
  | "academy"
  | "ai-lab"
  | "memory-garden"
  | "next-frontier";

export type Location = {
  id: LocationId;
  no: string;
  name: string;
  category: string;
  /** One line shown when a world is hovered on the map. */
  blurb: string;
  /** Position in the 3D universe. The core sits at the origin. */
  position: [number, number, number];
};

export const locations: Location[] = [
  {
    id: "observatory",
    no: "01",
    name: "The Observatory",
    category: "About me",
    blurb: "A telescope, a lit window, and the story so far.",
    position: [-9.5, 1.0, 5.5],
  },
  {
    id: "workshop",
    no: "02",
    name: "The Workshop",
    category: "Selected projects",
    blurb: "Every machine on the floor is a real piece of work.",
    position: [0, -0.5, 11],
  },
  {
    id: "academy",
    no: "03",
    name: "The Academy",
    category: "Teaching & mentorship",
    blurb: "A small school where ideas get passed on.",
    position: [9.5, 0.8, 5.5],
  },
  {
    id: "ai-lab",
    no: "04",
    name: "The AI Lab",
    category: "Experiments & AI",
    blurb: "Things I am trying with AI. Some are still on the bench.",
    position: [9.5, 1.5, -5.5],
  },
  {
    id: "memory-garden",
    no: "05",
    name: "The Memory Garden",
    category: "Personal interests",
    blurb: "Music, games and books that shaped the rest.",
    position: [0.5, 1.2, -13],
  },
  {
    id: "next-frontier",
    no: "06",
    name: "The Next Frontier",
    category: "Future & contact",
    blurb: "What comes next, and how to reach me.",
    position: [-13, 2.6, -8],
  },
];

export const locationById = (id: string): Location | undefined =>
  locations.find((l) => l.id === id);

/** Chart-style coordinates derived from the real position on the map. */
export function coordinates(l: Location): string {
  const [x, , z] = l.position;
  const bearing = (Math.round((Math.atan2(x, z) * 180) / Math.PI) + 360) % 360;
  const distance = Math.hypot(x, z).toFixed(1);
  return `UU-${l.no} · BRG ${String(bearing).padStart(3, "0")}° · ${distance} AU`;
}
