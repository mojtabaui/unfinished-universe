// Everything on the Observatory and the Next Frontier is edited here.
// Dates and employers follow the CV. Numbers follow the existing portfolio.

export const profile = {
  name: "Mojtaba Yazdanpanah",
  role: "Senior Product Designer & Project Manager",
  tagline: "A little world by Mojtaba Yazdanpanah",
  resume: (process.env.NEXT_PUBLIC_BASE_PATH ?? "") + "/resume/Mojtaba_Yazdanpanah_CV.pdf",

  intro: [
    "I'm a product designer interested in understanding people, building meaningful digital experiences, and exploring the intersection of design and technology.",
    "I'm naturally curious about how things work, why people behave the way they do, and what happens when we start building something new.",
  ],

  journey: [
    "I studied computer engineering at the University of Tehran and started designing interfaces while I was still there. From 2019 to 2021 I worked on apps, websites and smart home systems at RSO Company and Agah Smart Home.",
    "In 2021 I began taking freelance projects for clients in Iran, Germany and Oman, and started teaching what I was learning. That teaching became Melina Design School. In 2023 I founded Melina Agency and led a team of eight on enterprise dashboards, e-commerce and platform projects.",
    "My MSc thesis, finished in 2025, surveyed 130 website designers to study how design thinking and service quality relate to user satisfaction. Since 2026 I have been a Senior Product Designer at Balinex, a cryptocurrency exchange for Persian-speaking users.",
  ],

  // Each principle is taken from something I have already written or said in public.
  philosophy: [
    {
      title: "Test before deciding",
      body: "I test major decisions with real users. Explaining to a team why we test before we decide is part of the job.",
    },
    {
      title: "Watch what people do instead",
      body: "The most useful finding is rarely what users say. It is the workaround they invent when the product gets in the way.",
    },
    {
      title: "Trust is not a coat of paint",
      body: "It has to show up at every touchpoint: clear pricing, proof of work, honest wording.",
    },
    {
      title: "Tools change, the method stays",
      body: "Models and apps are replaced every few months. The way of thinking about them is what I try to keep and teach.",
    },
  ],

  skills: [
    {
      group: "Product design",
      items: [
        "Dashboards and web apps",
        "Design systems",
        "Information architecture",
        "Prototyping",
        "E-commerce",
        "Right-to-left interfaces (Persian, Arabic)",
      ],
    },
    {
      group: "Research",
      items: [
        "User interviews",
        "Surveys",
        "Usability testing",
        "A/B testing",
        "Structural equation modelling (SmartPLS)",
      ],
    },
    {
      group: "Leading and teaching",
      items: [
        "Project management",
        "Agile delivery",
        "Client communication",
        "Mentoring",
        "Workshop design",
      ],
    },
    {
      group: "Tools",
      items: ["Figma", "ProtoPie", "Miro", "Adobe XD", "Claude", "Codex", "HTML / CSS", "Phaser.js"],
    },
  ],

  timeline: [
    {
      period: "2026 to now",
      role: "Senior Product Designer",
      org: "Balinex",
      note: "Sign-up, login and identity verification flows for a cryptocurrency exchange, in Persian right-to-left layouts.",
    },
    {
      period: "2023 to 2025",
      role: "Founder & Product Designer",
      org: "Melina Agency",
      note: "Led a team of eight across enterprise, e-commerce and platform projects. Managed client communication, timelines and deliverables.",
    },
    {
      period: "2021 to now",
      role: "Founder, Instructor & Mentor",
      org: "Melina Design School",
      note: "A product design school with more than 7,000 students, taught through recorded courses and live mentoring.",
    },
    {
      period: "2022 to 2023",
      role: "Online Instructor",
      org: "FlashPlus",
      note: "International online courses on design thinking and prototyping.",
    },
    {
      period: "2022",
      role: "Workshop Instructor",
      org: "Shahid Beheshti University",
      note: "A project-based UI/UX workshop on interactive prototyping, design sprints and evaluation.",
    },
    {
      period: "2021 to 2023",
      role: "Freelance Product Designer",
      org: "Clients in Iran, Germany and Oman",
      note: "Independent UX and UI projects.",
    },
    {
      period: "2019 to 2021",
      role: "Visual & Product Designer",
      org: "RSO Company",
      note: "Wireframes, prototypes and user flows for apps and websites, improved through repeated usability testing.",
    },
    {
      period: "2019 to 2021",
      role: "UI/UX Designer",
      org: "Agah Smart Home",
      note: "Interfaces for smart home automation systems.",
    },
  ],

  education: [
    {
      period: "2021 to 2025",
      degree: "MSc, Computer Engineering (Software)",
      org: "Shahab Danesh University, Qom",
      note: "Thesis: the impact of design thinking and website service quality on user satisfaction in e-commerce websites. A survey of 130 website designers, analysed with structural equation modelling.",
    },
    {
      period: "2016 to 2020",
      degree: "BSc, Computer Engineering",
      org: "University of Tehran, Farabi Campus",
      note: "Final project: an OCR mobile app for visually impaired users.",
    },
  ],
};

export const contact = {
  email: "m.yazdanpanah.grad@gmail.com",
  links: [
    {
      label: "Email",
      value: "m.yazdanpanah.grad@gmail.com",
      href: "mailto:m.yazdanpanah.grad@gmail.com",
    },
    {
      label: "LinkedIn",
      value: "linkedin.com/in/mojtabayazdanpanah",
      href: "https://linkedin.com/in/mojtabayazdanpanah",
    },
    {
      label: "School",
      value: "mojtabaui.ir",
      href: "https://mojtabaui.ir",
    },
  ],
};

export const frontier = {
  lead: "The lighthouse points at the part of the map I have not drawn yet.",
  body: [
    "Two questions keep coming back in my work, and I want to study them properly.",
  ],
  questions: [
    {
      no: "01",
      title: "AI-native designers",
      body: "A generation is learning to design with generative AI from the very first project. How does design judgement form when the tool was always there, and how can we build tools that support that formation instead of replacing it?",
    },
    {
      no: "02",
      title: "Wellbeing and personal data",
      body: "Health and wellbeing tools succeed or fail on emotion, not features. I want to understand how people make sense of their own data, and how design can support reflection and care instead of guilt and fatigue.",
    },
  ],
  status:
    "I am applying for a funded PhD in human-computer interaction for 2027, alongside my design work.",
  openTo: [
    "Product design roles",
    "Freelance projects",
    "Research on AI and design practice",
    "Workshops and mentoring for design teams",
  ],
};
