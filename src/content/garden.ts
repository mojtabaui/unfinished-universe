// DRAFTS. These notes were written as a starting point in Mojtaba's voice.
// The only hard fact in them is the Skyrim chronicle. Rewrite the rest in
// your own words: this is the most personal part of the site.

export type MemoryId =
  | "radio"
  | "vinyl"
  | "tea"
  | "telescope"
  | "computer"
  | "book"
  | "robot"
  | "house";

export type Memory = {
  id: MemoryId;
  object: string;
  title: string;
  note: string;
};

export const garden = {
  lead: "Eight things are lying around this garden. None of them are for work.",
  hint: "Pick one up.",
};

export const memories: Memory[] = [
  {
    id: "radio",
    object: "An old radio",
    title: "Radiohead",
    note: "Songs that sound like machines and are still about being human. I leave the dial a little off the station on purpose.",
  },
  {
    id: "vinyl",
    object: "A vinyl record",
    title: "David Bowie",
    note: "He kept changing and stayed himself the whole time. I put this on when a project needs a new costume.",
  },
  {
    id: "tea",
    object: "A cup of tea",
    title: "Albert Camus",
    note: "Camus asks us to imagine Sisyphus happy. I imagine him stopping halfway up for tea. Most of my better ideas arrived while a cup was cooling.",
  },
  {
    id: "telescope",
    object: "A small telescope",
    title: "Outer Wilds",
    note: "Twenty-two minutes, a telescope, and no instructions. It is still the best lesson in curiosity I know.",
  },
  {
    id: "computer",
    object: "A vintage computer",
    title: "Skyrim and Mass Effect",
    note: "There is a save file in here somewhere. I still write my Skyrim character's story like a novel, one chapter at a time. Mass Effect taught me that the crew matters more than the mission.",
  },
  {
    id: "book",
    object: "A book",
    title: "Science fiction",
    note: "Science fiction first, philosophy second, often in the same week. The good ones leave a question behind instead of an answer.",
  },
  {
    id: "robot",
    object: "A tiny robot",
    title: "Robots",
    note: "I have liked robots for longer than I have been able to build them. This one does nothing useful. That is why it stays.",
  },
  {
    id: "house",
    object: "A little wooden house",
    title: "Somewhere to come back to",
    note: "Every world I enjoy getting lost in has a small place to return to. This one is mine.",
  },
];

export const memoryById = (id: string) => memories.find((m) => m.id === id);
