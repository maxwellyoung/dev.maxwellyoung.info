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
    "Full-stack software engineer focused on reliability, data correctness, and systems performance across mobile, web, APIs, and background workers. Experienced owning production failure modes end to end alongside 15 merged upstream PRs to T3 Code and native local-first tooling.",
  contact: {
    email: "maxwell@ninetynine.digital",
    location: "Auckland, NZ",
    website: "dev.maxwellyoung.info",
    github: "github.com/maxwellyoung",
    linkedin: "linkedin.com/in/maxwell-young-a55032125",
  },
  experience: [
    {
      title: "Software Engineer (Mobile, Web & API)",
      company: "Silk",
      companyHref: "https://www.silk.cx/",
      date: "Sep 2025 - Present",
      summary:
        "Visual-media social platform, New York (remote, contract) · iOS, Android, web, API, workers.",
      responsibilities: [
        "Built Silk's React Native and Expo app from first build through Google Play launch and ongoing iOS TestFlight releases; own ART baseline profiles, JankStats/NDK diagnostics, and real-device verification.",
        "Moved API rate limiting from per-process memory to Redis so quotas hold across Next.js instances; shipped idempotent chat sends, Better Auth reauth flows, and query embedding coalescing with bounded caches.",
        "Cut PostgreSQL auth and follow lookups to single prepared and joined round trips, hardened BullMQ AI-ingestion budget holds, and guarded concurrent upload deduplication races.",
        "Fixed memory and resource leaks across mobile, React Router web SSR, API, and workers (bounded caches, Skia disposal, SSE/timer teardown), maintained Docker/Fly.io deploys, and made CI run only Postgres DB suites reachable from changed files.",
      ],
    },
    {
      title: "Software Research Assistant",
      company: "University of Auckland",
      companyHref: "https://www.auckland.ac.nz/",
      date: "Apr 2026 - Present",
      summary:
        "Clinical data-provenance and research software built with pharmacists and researchers (Next.js, TypeScript, PostgreSQL).",
      responsibilities: [
        "Rx-Opt: built clinician review workflows keeping row-level workbook provenance visible across a curated 215-medicine ruleset so ambiguous clinical rules surface for review rather than silently guessing.",
        "MRB-QoL 2.0: built structured patient questionnaires, clinician scoring workflows, and gated researcher exports with strict schema validation and automated end-to-end tests.",
      ],
    },
    {
      title: "Software Research Assistant",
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
        "Captures notes and meetings without losing audio when processing or sync fails: identity-checked Mac receipts confirm phone-to-Mac transfer, whisper.cpp, Silero VAD, and optional sherpa-onnx transcribe locally with SHA-256 verified models, a triage CLI repairs missing model paths, and a read-only MCP server exposes source evidence.",
    },
    {
      name: t3Code.project,
      descriptor: "Open-source contributor",
      href: t3Code.href,
      date: t3Code.proof[0],
      summary: t3Code.resumeSummary,
    },
    {
      name: "SkillScan",
      descriptor: "Open-source security scanner",
      href: "https://github.com/maxwellyoung/skillscan",
      date: "@maxwellyoung/skillscan · v0.2.0",
      summary:
        "Static security scanner for AI agent skills, MCP servers, npm packages, and VS Code extensions: one deterministic TypeScript engine behind a web app, npm CLI, and GitHub Action with file/line SARIF findings, bounded fetches, and fail-closed partial scans.",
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
      date: "Completed Nov 2026 · graduation Dec 2026",
    },
  ],
  skills: [
    {
      category: "Languages",
      items: ["TypeScript", "Swift", "Python", "SQL"],
    },
    {
      category: "Backend & Data",
      items: ["Node.js", "PostgreSQL", "Redis", "BullMQ", "Next.js", "Embeddings"],
    },
    {
      category: "Clients & Mobile",
      items: ["React", "React Router", "React Native", "Expo", "SwiftUI"],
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
