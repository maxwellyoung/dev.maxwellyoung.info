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
    "Full-stack software engineer focused on reliability, data correctness, and performance across mobile, web, APIs, and workers. Shipped Silk to iOS and Android alongside PostgreSQL, security, and CI work; 15 merged T3 Code PRs.",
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
      caseStudyHref: "https://dev.maxwellyoung.info/case-study/silk",
      date: "Sep 2025 - Present",
      summary:
        "Visual-media social platform, New York (remote, contract) · iOS, Android, web, API, workers.",
      responsibilities: [
        "Built Silk's React Native/Expo app from first build through live iOS App Store and Google Play launches; own ART baseline profiles, Android FrameMetrics diagnostics, session crash-free metrics, and Play crash/ANR gates.",
        "Closed media-connection IDOR/authz flaws, multipart rate-limit bypasses, and a Stripe webhook lost-write bug (releasing claims on failure for safe retries); added a CI check failing the build if any connect path skips access checks.",
        "Moved API rate limiting from per-process memory to shared Redis across API instances; coalesced duplicate search embeddings behind bounded caches, closed upload dedup races, and ensured crashed BullMQ workers release budget holds.",
        "Cut hot-path PostgreSQL auth lookup from 2 protocol round trips to 1 by reusing a named prepared statement on a warm connection (-58% p75 staging query latency, direct session) and follow enrichment from 5 SQL statements to 3 (2 waits to 1).",
        "Cut local wall time of the 157-file shared PostgreSQL test suite 39% (42.1s to 25.6s) across 4 parallel groups on cloned databases, paired with import-graph test selection in the merge queue.",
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
        "Rx-Opt: built clinician review workflows keeping row-level workbook provenance visible across a curated 215-medicine ruleset so ambiguous clinical rules surface for review rather than silently guessing.",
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
        "Local-first notes and meeting capture protecting original audio on failure (iPhone beta in preparation). Identity-checked Mac receipts confirm phone-to-Mac transfer, local whisper.cpp/Silero VAD/sherpa-onnx verify SHA-256 models, a triage CLI repairs missing paths, and a read-only MCP server exposes source evidence.",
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
      date: "Completed Nov 2026 (graduation Dec 2026)",
    },
  ],
  skills: [
    {
      category: "Languages",
      items: ["TypeScript", "Swift", "Python", "SQL"],
    },
    {
      category: "Backend & Data",
      items: ["Node.js", "Hono", "Next.js", "PostgreSQL", "Redis", "BullMQ", "Drizzle ORM", "SQLite"],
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
