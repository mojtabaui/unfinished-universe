import { legacyProjects, type LegacyProject } from "./legacy-projects";

/**
 * Set to false to hide every "log entry pending" block on the public site.
 * While it is true, each missing case study section is shown as a visible
 * placeholder so it is easy to see what still needs writing.
 */
export const SHOW_PLACEHOLDERS = true;

export const caseStudySections = [
  { key: "overview", title: "Overview" },
  { key: "problem", title: "The Problem" },
  { key: "goals", title: "Goals and Constraints" },
  { key: "role", title: "My Role and Responsibilities" },
  { key: "research", title: "Research and Discovery" },
  { key: "process", title: "Design Process" },
  { key: "decisions", title: "Key Design Decisions" },
  { key: "solution", title: "Final Solution" },
  { key: "results", title: "Results and Impact" },
  { key: "lessons", title: "Lessons Learned" },
] as const;

export type SectionKey = (typeof caseStudySections)[number]["key"];

export type Figure = { src: string; alt: string; caption: string };

export type Project = {
  slug: string;
  name: string;
  title: string;
  summary: string;
  category: string;
  /** Empty string means "not written yet". */
  role: string;
  tools: string[];
  year: string;
  /** flagship and client projects stand in the Workshop; mentored ones are listed in the Academy. */
  kind: "flagship" | "client" | "mentored";
  /** Id of the machine that represents this project on the Workshop planet. */
  machine?: MachineId;
  cover?: Figure;
  links: { label: string; href: string }[];
  stats: { label: string; value: string }[];
  /** A missing key renders as a placeholder. Never fill one with invented facts. */
  sections: Partial<Record<SectionKey, string>>;
  /** Shown at the top of the case study, for example a confidentiality note. */
  note?: string;
};

export type MachineId =
  | "balinex"
  | "melina"
  | "robotype"
  | "village"
  | "flowda"
  | "silverbakhshi"
  | "ketab"
  | "fontnegar"
  | "gulfgate";

/* ── Flagship projects, written for this site ─────────────────────────── */

const flagship: Project[] = [
  {
    slug: "balinex",
    name: "Balinex",
    title: "Balinex: identity flows for a crypto exchange",
    summary:
      "Sign-up, login and identity verification for a cryptocurrency exchange used by Persian speakers.",
    category: "Fintech · Crypto exchange",
    role: "Senior Product Designer",
    tools: ["Figma", "Company design system"],
    year: "2026 to now",
    kind: "flagship",
    machine: "balinex",
    links: [],
    stats: [],
    note: "This is current work under confidentiality. Screens and numbers will be added once they are cleared to share.",
    sections: {
      overview:
        "Balinex is a cryptocurrency exchange for Persian-speaking users. I joined in 2026 as a Senior Product Designer and work on the screens people meet first: sign-up, login and identity verification (KYC), along with other core exchange screens.",
      role: "Senior Product Designer. I design flows in Persian right-to-left layouts, work inside the company's Figma design system, and write handoff specs for developers.",
    },
  },
  {
    slug: "melina",
    name: "Melina",
    title: "Melina Design School",
    summary: "A product design school I founded in 2021. More than 7,000 students so far.",
    category: "Education · Product and brand",
    role: "Founder, Instructor & Product Designer",
    tools: ["Figma", "Next.js", "React", "PostgreSQL"],
    year: "2021 to now",
    kind: "flagship",
    machine: "melina",
    links: [{ label: "mojtabaui.ir", href: "https://mojtabaui.ir" }],
    stats: [
      { label: "Students taught", value: "7,000+" },
      { label: "Founded", value: "2021" },
      { label: "Projects supervised", value: "12+" },
      { label: "Format", value: "Recorded + live" },
    ],
    sections: {
      overview:
        "Melina is a school for people learning digital product design in Persian. It combines recorded courses with live mentoring. Students start from zero, build a real project, and get feedback every week. Melina means canary: a small bird you hear from behind the window.",
      problem:
        "People who come to learn design are usually leaving something behind. The school is there to give them hope and a structure to start again.",
      role: "Founder, instructor and product designer. I write and teach the courses, mentor cohorts through their projects, and design the school's brand and website.",
      solution:
        "Three programmes today: UI Infinity, UX Infinity and ROBOTYPE. Certificates carry a code that anyone can check on the site. Free articles come with downloadable files, and student work is published on Figma Community.",
    },
  },
  {
    slug: "robotype",
    name: "ROBOTYPE",
    title: "ROBOTYPE: AI for product designers",
    summary: "A seven-chapter course that goes from the first prompt to a product you publish.",
    category: "Course · AI-native product design",
    role: "Course Author & Instructor",
    tools: ["Claude", "ChatGPT", "Codex", "Figma", "Three.js"],
    year: "2026",
    kind: "flagship",
    machine: "robotype",
    links: [{ label: "Course page", href: "https://mojtabaui.ir/robotype" }],
    // Participants: the figure shown on mojtabaui.ir in December 2026. Update or remove as it changes.
    stats: [
      { label: "Chapters", value: "7" },
      { label: "Participants, Dec 2026", value: "110" },
      { label: "Shared project", value: "Hamghadam" },
    ],
    sections: {
      overview:
        "ROBOTYPE is a course at Melina Design School on using AI in product design. It has seven chapters. Each one ends with a piece of work the student has to finish, and together the seven add up to one product built from zero.",
      problem:
        "For years my job was to design a product and then wait for someone to build it. That wait is no longer necessary. Something else has taken its place: we know AI can do the work, and we do not know where we should hold back. The seven chapters are about that line.",
      goals:
        "Three rules shape the course. You never start empty-handed: every chapter opens with a problem you have had yourself. Tools change and the method does not. And it is not finished until it is published: the last chapter is about getting the work into people's hands.",
      role: "I wrote the curriculum, recorded the lessons, and designed and built the course page, including the 3D robot that wakes up as you scroll.",
      process:
        "The course moves in three stages. Understanding (chapters 1 and 2): how these models work and where they fail. Building (chapters 3 to 6): experience, agents, interface, and a team of agents working on the interface. Delivering (chapter 7): code, publishing, and a project that gets finished.",
      decisions:
        "One shared project instead of separate exercises. Everyone works on Hamghadam, a product for finding and booking a psychotherapy session. On a simple product AI always looks right. Here every wrong decision has a real cost, and that is what makes learning possible. Chapter and lesson names stay in English because they are terms of the trade. There is no certificate: what you built is the certificate.",
      solution:
        "Each chapter is a package: a teaching deck, a project deck that applies the lesson to the real product, a handout with every prompt and output, and an exercise whose result goes straight into the project file.",
    },
  },
  {
    slug: "village",
    name: "Village",
    title: "Village: a small farming world in the browser",
    summary:
      "An isometric farm game that runs in the browser, with one shared rulebook for the client and the server.",
    category: "Game · Web",
    role: "",
    tools: ["React", "Phaser 3", "NestJS", "PostgreSQL", "TypeScript"],
    year: "",
    kind: "flagship",
    machine: "village",
    links: [],
    stats: [],
    sections: {
      overview:
        "Village is an isometric farm game played in the browser. Players sign in through the Bale messenger. The rules of the game (prices, recipes, timers) live in one shared package, so the client and the server always agree.",
      solution:
        "A React and Phaser 3 client, a NestJS API on PostgreSQL, and shared TypeScript packages for the game's contracts and domain rules.",
    },
  },
];

/* ── Projects carried over from the previous portfolio ────────────────── */

type Extra = {
  name: string;
  summary: string;
  category: string;
  tools: string[];
  kind: Project["kind"];
  machine?: MachineId;
  roleDetail?: string;
  goals?: string;
  research?: string;
  decisions?: string;
  solution?: string;
  resultsText?: string;
};

const AGENCY_ROLE =
  "Delivered through Melina Agency. I managed client communication, timelines and deliverables, and worked with UI designers, frontend developers and Android engineers.";
const MENTOR_ROLE =
  "I supervised a student team at Melina Design School through this project, from planning the research to presenting the findings.";

const extras: Record<string, Extra> = {
  "flowda-dashboard": {
    name: "Flowda",
    summary: "A resource management dashboard for Arabic-speaking markets, redesigned in two months.",
    category: "Enterprise dashboard · Arabic RTL",
    tools: ["Figma", "Agile"],
    kind: "client",
    machine: "flowda",
    roleDetail: AGENCY_ROLE,
    goals:
      "Deliver in two months, inside the limits of the client's in-house development team. Fix the user flows, clear up the interface, and leave a design system the client could adapt to its own brand.",
    research:
      "Research and discovery started with user behavior analysis, to find where the existing flows broke down.",
    decisions:
      "Build the design system as modules in Figma, so each client brand could be applied without redrawing screens.",
  },
  silverbakhshi: {
    name: "SilverBakhshi",
    summary: "A test-first redesign for a luxury silver jewelry brand that kept its identity intact.",
    category: "Luxury e-commerce",
    tools: ["Figma", "Microsoft Clarity", "A/B testing", "WordPress"],
    kind: "client",
    machine: "silverbakhshi",
    roleDetail: AGENCY_ROLE,
    goals:
      "Improve measurable performance without changing an established luxury identity. Bring stakeholders who were not UX specialists along with the method. Coordinate across functions under real constraints.",
    research:
      "Competitive analysis, and behavior tracking on real sessions with Microsoft Clarity. A/B tests checked each change before it stayed.",
    decisions:
      "Every change had to earn its place against the brand. Working on the existing WordPress site made it possible to measure performance before and after under the same conditions.",
    solution: "A scalable Figma design system, applied to the live WordPress store at noghrebakhshi.com.",
    resultsText:
      "Overall performance score rose from 67 to 88 out of 100. Largest contentful paint fell from 6.8 s to 3.9 s. First input delay fell from 9 ms to 4 ms. Conversion rate went from 2% to 3.5%, with an estimated 20% drop in bounce rate.",
  },
  "bagh-e-ketab": {
    name: "Bagh-e Ketab",
    summary: "Three separate systems of a Tehran cultural institution, brought into one platform.",
    category: "Cultural institution · Information architecture",
    tools: ["Figma", "Mizito"],
    kind: "client",
    machine: "ketab",
    roleDetail: AGENCY_ROLE,
    goals:
      "Merge several independent platforms into one without losing what each of them did. Serve user groups with competing needs. Keep a very large page count manageable.",
    research:
      "Requirements came from documentation analysis. Content was then structured into a hierarchy before any interface work began.",
    decisions:
      "Information architecture first. Wireframes were used as scaffolding to validate the navigation logic before the modular component library was built.",
  },
  fontnegar: {
    name: "Fontnegar",
    summary: "A place to search, compare and choose Persian fonts with confidence.",
    category: "Platform · Persian typography",
    tools: ["Figma", "FigJam"],
    kind: "client",
    machine: "fontnegar",
    goals:
      "Shift the product from displaying fonts to guiding a confident choice: trust, control and saved time.",
    research:
      "Interviews, questionnaires, desk research, and a competitive analysis of MyFonts and local alternatives. Then empathy maps, an affinity diagram, a user journey map and an Impact/Effort matrix to choose features.",
    decisions:
      "A Font Lab for live testing, and a details page that puts comparison and licensing side by side, because unclear licensing and no live preview were the main trust failures.",
  },
  gulfgate: {
    name: "GulfGate",
    summary: "An immigration platform for Switzerland, Germany and Oman, designed around trust.",
    category: "Legal tech · Immigration",
    tools: ["Figma", "FigJam"],
    kind: "client",
    machine: "gulfgate",
    goals:
      "Align the business's revenue goals with what users need before they will trust any provider: clear costs, legal credibility and one place to follow their case.",
    research:
      "Stakeholder interviews, a jobs-to-be-done analysis, eight depth interviews over Google Meet, and a questionnaire confirming that more than half of users distrust online sources. A competitive analysis mapped the gaps in self-service tools.",
    decisions:
      "Two tools no analysed competitor offered: an immigration cost calculator for financial transparency, and an embassy interview simulator to build confidence. A three-step assessment and a short booking flow lower the barrier for people ready to act.",
  },
  "arman-software": {
    name: "Arman Software",
    summary: "A new website for an enterprise software provider, built to earn trust from decision-makers.",
    category: "B2B website",
    tools: [],
    kind: "client",
    roleDetail: AGENCY_ROLE,
  },
  vivooland: {
    name: "Vivooland",
    summary: "An electronics store with instalment plans, designed mobile-first from no brand at all.",
    category: "E-commerce · Mobile-first",
    tools: ["Figma", "WordPress"],
    kind: "client",
    roleDetail: AGENCY_ROLE,
  },
  bemabespaar: {
    name: "BeMaBespaar",
    summary: "A six-week redesign for a digital agency, run with a supervised student team on a live client project.",
    category: "Digital agency · Trust",
    tools: ["Figma", "FigJam"],
    kind: "mentored",
    roleDetail: MENTOR_ROLE,
  },
  calmind: {
    name: "Calmind",
    summary: "Student research on stress, loneliness and what wellness apps leave out.",
    category: "Mental health · Student research",
    tools: ["Survey", "Interviews", "Affinity mapping"],
    kind: "mentored",
    roleDetail: MENTOR_ROLE,
  },
  dietbetes: {
    name: "DietBetes",
    summary: "Research on the emotional load of managing diabetes, and what an AI nutrition companion should do about it.",
    category: "Healthcare · AI nutrition",
    tools: ["Figma", "Survey", "Interviews", "Empathy mapping"],
    kind: "mentored",
    roleDetail: MENTOR_ROLE,
  },
  "divar-redesign": {
    name: "Divar",
    summary: "Why experienced sellers abandon the ad form on Iran's largest marketplace.",
    category: "Marketplace · Form design",
    tools: ["Figma", "FigJam", "Survey", "Interviews"],
    kind: "mentored",
    roleDetail: MENTOR_ROLE,
  },
  "taaghche-redesign": {
    name: "Taaghche",
    summary: "Turning solitary reading into a shared habit, to fix the unfinished books problem.",
    category: "Reading app · Social features",
    tools: ["Figma", "FigJam"],
    kind: "mentored",
    roleDetail: MENTOR_ROLE,
  },
};

function roleOf(p: LegacyProject): string {
  return p.subtitle.split(" · ")[0];
}

function linksOf(p: LegacyProject): Project["links"] {
  const links: Project["links"] = [];
  if (p.live) links.push({ label: "Live site", href: p.live });
  if (p.caseStudyUrl) links.push({ label: "Case study file", href: p.caseStudyUrl });
  if (p.figmaUxUrl) links.push({ label: "UX board (FigJam)", href: p.figmaUxUrl });
  if (p.figmaUiUrl) links.push({ label: "UI file (Figma)", href: p.figmaUiUrl });
  return links;
}

function fromLegacy(p: LegacyProject): Project {
  const x = extras[p.slug];
  const role = roleOf(p);
  const isResearch = p.type === "research";
  const sections: Project["sections"] = {
    overview: p.overview,
    problem: p.challenge,
    role: x.roleDetail ? `${role}. ${x.roleDetail}` : `${role}.`,
    solution: x.solution ?? p.impact,
    lessons: p.takeaway,
  };
  if (x.goals) sections.goals = x.goals;
  // Research studies describe their whole method as discovery work.
  if (isResearch) sections.research = p.approach;
  else {
    sections.process = p.approach;
    if (x.research) sections.research = x.research;
  }
  if (x.decisions) sections.decisions = x.decisions;
  if (x.resultsText) sections.results = x.resultsText;

  return {
    slug: p.slug,
    name: x.name,
    title: p.title,
    summary: x.summary,
    category: x.category,
    role,
    tools: x.tools,
    year: p.year,
    kind: x.kind,
    machine: x.machine,
    cover: p.coverImage
      ? {
          src: p.coverImage.replace("/assets/projects/", `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/projects/`),
          alt: `${x.name}: screens from the project`,
          caption: `${x.name}, selected screens.`,
        }
      : undefined,
    links: linksOf(p),
    stats: p.stats ?? [],
    sections,
  };
}

const order = [
  "balinex",
  "silverbakhshi",
  "flowda-dashboard",
  "melina",
  "robotype",
  "gulfgate",
  "fontnegar",
  "bagh-e-ketab",
  "village",
  "vivooland",
  "arman-software",
  "bemabespaar",
  "taaghche-redesign",
  "divar-redesign",
  "calmind",
  "dietbetes",
];

const all = [...flagship, ...legacyProjects.map(fromLegacy)];

export const projects: Project[] = order
  .map((slug) => all.find((p) => p.slug === slug))
  .filter((p): p is Project => Boolean(p));

export const projectBySlug = (slug: string) => projects.find((p) => p.slug === slug);
export const projectByMachine = (id: string) => projects.find((p) => p.machine === id);

/** Projects with a machine on the Workshop floor. */
export const machineProjects = projects.filter((p) => p.machine);
/** Client work without a machine, kept in the Workshop's drawer. */
export const drawerProjects = projects.filter((p) => !p.machine && p.kind !== "mentored");
/** Projects I mentored, listed in the Academy. */
export const mentoredProjects = projects.filter((p) => p.kind === "mentored");
