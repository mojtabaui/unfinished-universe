// The AI Lab. Every entry is a real project folder or course asset.
// Add a `link` when a prototype is public; leave it out otherwise.

export type ExperimentStatus = "Experimenting" | "In Progress" | "Completed";

export type Experiment = {
  title: string;
  category: string;
  body: string;
  status: ExperimentStatus;
  tools: string[];
  link?: { label: string; href: string };
};

export const lab = {
  lead: "This is where I try things before I know whether they work. Most of it involves AI. Some of it will never be finished, and that is fine.",
};

export const experiments: Experiment[] = [
  {
    title: "ROBOTYPE",
    category: "AI-native product design",
    body: "A seven-chapter course on AI for product designers, from the first prompt to a product you publish. The first chapters are recorded and the rest are being finalised.",
    status: "In Progress",
    tools: ["Claude", "ChatGPT", "Codex", "Figma"],
    link: { label: "Course page", href: "https://mojtabaui.ir/robotype" },
  },
  {
    title: "Hamghadam",
    category: "Agentic workflows",
    body: "The product the ROBOTYPE course builds together: finding and booking a psychotherapy session. It goes from a four-sentence brief to research, use cases with acceptance criteria, a QA agent, a PRD, wireframes, a small design system and a prototype.",
    status: "In Progress",
    tools: ["Claude", "Figma"],
  },
  {
    title: "A robot that wakes up when you scroll",
    category: "Experimental interfaces",
    body: "The 3D robot on the ROBOTYPE page, built from code. There are four versions so far: full body, bust, device and an archive.",
    status: "Experimenting",
    tools: ["Three.js", "Claude Code"],
  },
  {
    title: "Design rules as agent skills",
    category: "Claude and Codex experiments",
    body: "Writing a team's design and writing guidelines as skills an agent can load, so every review starts from the same rules.",
    status: "In Progress",
    tools: ["Claude skills", "Figma MCP"],
  },
  {
    title: "This universe",
    category: "AI-assisted prototyping",
    body: "The site you are standing in. Six small worlds built from code, with no 3D model files. Still not finished.",
    status: "In Progress",
    tools: ["Three.js", "Next.js", "Claude Code"],
  },
  {
    title: "Chronicle",
    category: "Experimental interfaces",
    body: "A writing desk for my Skyrim character's story. It reads each chapter and marks where I summarised instead of showing: missing senses, skipped events, declared emotions.",
    status: "In Progress",
    tools: ["Next.js", "Claude Code"],
  },
  {
    title: "Mojtaba OS",
    category: "Unfinished concepts",
    body: "A personal operating system in the browser: tasks, goals, a calendar and weekly reviews inside a desktop with windows and a dock.",
    status: "Experimenting",
    tools: ["Next.js"],
  },
  {
    title: "AI Odyssey",
    category: "Unfinished concepts",
    body: "A course page where each of seven missions is a planet you scroll past.",
    status: "Experimenting",
    tools: ["Next.js", "SVG filters"],
  },
  {
    title: "Pixel portfolio",
    category: "Unfinished concepts",
    body: "An earlier portfolio drawn in pixel art, with a second version set in a bazaar.",
    status: "Experimenting",
    tools: ["HTML", "CSS", "JavaScript"],
  },
];
