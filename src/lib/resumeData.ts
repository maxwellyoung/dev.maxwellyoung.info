import { openSourceContributions } from "./openSource";

type ResumeData = {
  name: string;
  title: string;
  profile: string;
  contact: {
    email: string;
    location: string;
    website: string;
    github: string;
    linkedin: string;
  };
  experience: {
    title: string;
    company: string;
    companyHref?: string;
    caseStudyHref?: string;
    date: string;
    responsibilities: string[];
    metric?: string;
    summary?: string;
  }[];
  selectedWork: {
    name: string;
    descriptor: string;
    href: string;
    date: string;
    summary: string;
    inlineLinks?: { text: string; href: string }[];
  }[];
  education: {
    degree: string;
    institution: string;
    institutionHref?: string;
    date: string;
  }[];
  skills: { category: string; items: string[] }[];
  socials: { name: string; url: string }[];
};

const t3Code = openSourceContributions[0];

export const resumeData: ResumeData = {
  name: "Maxwell Young",
  title: "Software Engineer",
  profile:
    "Full-stack and design engineer shipping mobile, web, APIs, and AI tooling with strict verification. Built Silk's iOS and Android apps from scratch alongside web, PostgreSQL, and CI work; 15 merged T3 Code PRs.",
  contact: {
    email: "maxwell@ninetynine.digital",
    location: "NYC (J-1 eligible)",
    website: "dev.maxwellyoung.info",
    github: "github.com/maxwellyoung",
    linkedin: "linkedin.com/in/maxwell-young-a55032125",
  },
  experience: [
    {
      title: "Software Engineer (Mobile, Web & API)",
      company: "Silk",
      companyHref: "https://www.silk.cx/",
      caseStudyHref: "https://dev.maxwellyoung.info/case-study/silk",
      date: "Sep 2025 - Dec 2026",
      summary:
        "Visual-media social platform, New York (remote, contract) · iOS, Android, web, API, workers.",
      responsibilities: [
        "Built Silk's React Native/Expo app from scratch to iOS App Store and Google Play; cut budget Android dropped frames (tabs 16% to 2.4%, chat 14% to 4%, media 8% to 0%) and GPU memory (110MB to 6MB) with <1s cold starts.",
        "Shipped React Router web parity and navigation tuning: staging cold switches 1s+ to 100-360ms, warm library 1.23s to 35ms, and mobile-web warm tabs 1.4s to 73-182ms with zero skeleton flashes.",
        "Hardened multi-instance APIs with Redis rate limiting, static CI authz guards, idempotent Stripe webhook retries, and PostgreSQL tuning cutting auth 2 to 1 round trips (-58% p75 staging) and follow queries 5 to 3.",
        "Cut local wall time of the 157-file real-PostgreSQL test suite 39% (42.1s to 25.6s) across 4 parallel template-DB shards with import-graph merge-queue selection, backed by multi-model review and real-device verification.",
      ],
    },
    {
      title: "Software Research Assistant (Part-Time)",
      company: "University of Auckland",
      companyHref: "https://www.auckland.ac.nz/",
      date: "Apr 2026 - Present",
      summary:
        "Clinical data-provenance and research software built with pharmacists and researchers (Next.js, TypeScript, PostgreSQL).",
      responsibilities: [
        "Rx-Opt: built clinician review workflows tracing each recommendation back to its source workbook row across a 215-medicine ruleset so ambiguous clinical rules surface for review rather than silently guessing.",
        "MRB-QoL 2.0: built structured patient questionnaires, clinician scoring workflows, and gated researcher exports with strict schema validation and automated end-to-end tests.",
      ],
    },
    {
      title: "Software Research Assistant (Part-Time)",
      company: "Auckland University of Technology",
      companyHref: "https://www.aut.ac.nz/",
      date: "Nov 2025 - Jan 2026",
      summary: "Mobile sleep-session research tooling (React Native, Expo).",
      responsibilities: [
        "Built a React Native and Expo app for sleep-session review, structured questionnaires, and sleep-stage visualization connected to research backend workflows.",
      ],
    },
    {
      title: "Data Intelligence UI Developer",
      company: "Spark New Zealand",
      companyHref: "https://www.spark.co.nz/",
      date: "Nov 2022 - Apr 2023",
      summary: "Internal analytics dashboards for Spark's data intelligence team.",
      responsibilities: [
        "Built React and Next.js internal analytics dashboards and shared UI components replacing legacy Power BI reporting workflows.",
      ],
    },
  ],
  selectedWork: [
    {
      name: "Margin",
      descriptor: "Native macOS app (Swift, Python)",
      href: "https://dev.maxwellyoung.info/case-study/margin",
      date: "Signed Mac release · v1.2",
      summary:
        "Built and shipped a local-first Mac app for finding and revisiting exact moments in conversations, keeping original recordings intact if transcription fails (iPhone beta in preparation). Runs on-device transcription with identity-checked transfer receipts and a read-only MCP server.",
    },
    {
      name: t3Code.project,
      descriptor: "Open-source contributor",
      href: t3Code.href,
      date: t3Code.proof[0],
      summary: t3Code.resumeSummary,
      inlineLinks: t3Code.highlightedPrs.map((pr) => ({
        text: `#${pr.number}`,
        href: pr.href,
      })),
    },
    {
      name: "SkillScan",
      descriptor: "Open-source security scanner",
      href: "https://github.com/maxwellyoung/skillscan",
      date: "@maxwellyoung/skillscan · v0.2.0",
      summary:
        "Static security scanner for AI agent skills, MCP servers, npm packages, and VS Code extensions. One TypeScript engine drives the web app, npm CLI, and GitHub Action with file/line SARIF findings and fail-closed partial scans.",
    },
    {
      name: "Independent iOS apps",
      descriptor: "ninetynine.digital",
      href: "https://dev.maxwellyoung.info/apps",
      date: "Apr 2023 - Present · 5 App Store apps",
      summary:
        "Designed, engineered, and shipped five iOS apps to the App Store with React Native, Expo, and SwiftUI, including Afterlight and Vape Quit Coach.",
    },
  ],
  education: [
    {
      degree:
        "Bachelor of Computer and Information Sciences (Software Development and Data Science)",
      institution: "Auckland University of Technology",
      institutionHref: "https://www.aut.ac.nz/",
      date: "Dec 2026",
    },
  ],
  skills: [
    {
      category: "Languages",
      items: ["TypeScript", "Swift", "Python", "SQL"],
    },
    {
      category: "Backend & Data",
      items: ["Node.js", "Hono", "Next.js", "PostgreSQL", "Redis", "BullMQ", "Drizzle ORM", "SQLite", "MCP"],
    },
    {
      category: "Clients & Mobile",
      items: ["React", "React Router", "React Native", "Expo", "Reanimated", "SwiftUI"],
    },
    {
      category: "Testing & Infra",
      items: ["Docker", "Fly.io", "GitHub Actions", "Playwright", "Vitest", "Jest"],
    },
  ],
  socials: [
    { name: "GitHub", url: "https://github.com/maxwellyoung" },
    {
      name: "LinkedIn",
      url: "https://www.linkedin.com/in/maxwell-young-a55032125/",
    },
  ],
};
