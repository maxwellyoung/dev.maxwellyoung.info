// lib/projects.ts

type Status = "Completed" | "WIP" | "Planned" | "Active";
type Role =
  | "Solo"
  | "Lead"
  | "Software Engineer (Mobile, Web & API)"
  | "Collaborator"
  | "Frontend"
  | "Studio Collaboration"
  | "Research Assistant"
  | "Fork & extensions"
  | "Designer & Developer";
type Category =
  | "work"
  | "personal"
  | "studio"
  | "experiment"
  | "research"
  | "school";
type Visibility = "public" | "parked" | "private";
type Lifecycle = "current" | "completed" | "archived" | "sensitive";
type LaunchStage = "Live" | "In development" | "Case study" | "Client shipped" | "Production work" | "Research software" | "Private tool" | "Private extensions" | "Local extension";

interface BuildLogEntry {
  date: string;
  whatWorks: string[];
  nextMilestone?: string;
  openQuestion?: string;
}

interface Links {
  live?: string;
  repo?: string;
  video?: string;
  ios?: string;
  android?: string;
}

type ProjectCoverVariant = "image" | "device" | "brand" | "concept";
type ProjectCoverTone = "slate" | "teal" | "amber" | "forest" | "plum";

interface ProjectCover {
  platform?: "android" | "ios";
  variant?: ProjectCoverVariant;
  src?: string;
  alt?: string;
  fit?: "cover" | "contain";
  objectPosition?: string;
  kicker?: string;
  summary?: string;
  tone?: ProjectCoverTone;
}

export interface Project {
  slug: string;
  name: string;
  status: Status;
  category: Category;
  role?: Role;
  description: string;
  longDescription?: string;
  startDate?: string;
  endDate?: string;
  featured?: boolean;
  visibility?: Visibility;
  lifecycle?: Lifecycle;
  launchStage?: LaunchStage;
  priority?: number;
  tags?: string[];
  stack?: string[];
  client?: string;
  redacted?: boolean;
  links?: Links;
  screenshots?: string[];
  thumb?: string;
  cover?: ProjectCover;
  impact?: string[];
  proof?: { label: string; text: string; href?: string };
  collection?: "personal-tools";
  mediaCaption?: string;
  attribution?: { text: string; links: { label: string; href: string }[] };
  buildLog?: BuildLogEntry[];
  caseStudySlug?: string;
  link?: string;
  codeLink?: string;
}

const projects: Project[] = [
  {
    slug: "second-brain",
    name: "Second Brain",
    status: "Active",
    category: "personal",
    collection: "personal-tools",
    role: "Solo",
    visibility: "public",
    lifecycle: "current",
    launchStage: "Private tool",
    priority: 8.5,
    description: "Study notes, source-backed reading, and practice in one workspace.",
    longDescription: "Second Brain is my private study workspace. I designed and built it to bring source documents, study plans, and practice together rather than keeping them in separate tabs. The reader keeps the original evidence close to the explanation, while an exportable learning history records practice attempts. The current local build adds deadline-aware practice. Answer-generation and adaptive features are still being tested; this is a personal tool rather than a public service.",
    tags: ["TypeScript", "React", "Study tools"],
    stack: ["TypeScript", "React", "Vite"],
    screenshots: ["/projectImages/second-brain-sources.png", "/projectImages/second-brain-today.png"],
    thumb: "/projectImages/second-brain-sources.png",
    cover: { variant: "image", src: "/projectImages/second-brain-sources.png", alt: "Second Brain source reader in a local build, showing authored sample notes and a fictional course", fit: "contain" },
    mediaCaption: "Local development build with authored sample notes and a fictional course. No course or student records are shown.",
    caseStudySlug: "second-brain",
    impact: ["Designed and built a personal study workspace", "Source reading and practice share the same context", "Validated learning-history import and export"],
  },
  {
    slug: "margin",
    name: "Margin",
    status: "Active",
    category: "personal",
    collection: "personal-tools",
    role: "Solo",
    visibility: "public",
    lifecycle: "current",
    launchStage: "Live",
    priority: 8.2,
    description: "Native Mac capture app with on-device transcription, SHA-256 verified models, receipt-confirmed transfer, and read-only MCP access.",
    longDescription: "Margin joins a native Mac capture panel, a local library, and an iPhone writing canvas. Original notes and recordings stay accessible while the Mac transcribes locally with whisper.cpp, Silero VAD, and optional sherpa-onnx speaker separation. A triage CLI repairs missing model paths without touching queued audio and verifies pinned SHA-256 model checksums, while a read-only MCP server and JSON CLI give agents source-linked context. The Mac app has a public signed download; the iPhone beta is in preparation.",
    link: "https://margin.maxwellyoung.info",
    links: { live: "https://margin.maxwellyoung.info" },
    tags: ["Swift", "Python", "whisper.cpp", "MCP"],
    stack: ["Swift", "Python", "whisper.cpp", "MCP", "SwiftUI", "AppKit"],
    screenshots: ["/projectImages/margin-meeting.png", "/projectImages/margin-insights.png", "/projectImages/margin-predictions.png", "/projectImages/margin-capture.png"],
    thumb: "/projectImages/margin-meeting.png",
    cover: { variant: "image", src: "/projectImages/margin-meeting.png", alt: "Margin library showing a fictional meeting transcript with two notes anchored to moments in the call", fit: "contain" },
    mediaCaption: "The real app running against a separate demo library with fictional notes and a fictional meeting. No personal recordings or notes are shown.",
    caseStudySlug: "margin",
    impact: [
      "On-device meeting transcription (whisper.cpp, Silero VAD, optional sherpa-onnx) with notes anchored to timestamps",
      "Triage CLI and Settings flow that repair missing model paths and verify SHA-256 digests without touching queued audio",
      "Sealed phone-to-Mac transfer confirmed by identity-checked Mac receipts",
      "Read-only agent access through MCP and a JSON CLI",
    ],
  },
  {
    slug: "autobahn-extensions",
    name: "Autobahn extensions",
    status: "Active",
    category: "personal",
    collection: "personal-tools",
    role: "Fork & extensions",
    visibility: "parked",
    lifecycle: "current",
    launchStage: "Private extensions",
    priority: 4.2,
    description: "My extensions to Autobahn, originally created by Eli Rousso / Rams.",
    longDescription: "I extended Autobahn into the control room for my agent-assisted work. Markdown cards become bounded agent runs on my MacBook, Mac mini or ThinkPad; each run is admitted, paced against usage limits and returns completion proof for review. Home starts with the one thing that needs me, and nothing is pushed or posted without a second confirmation. My extensions are private.",
    tags: ["JavaScript", "Python", "Workflow tools"],
    stack: ["JavaScript", "Node.js", "Python", "T3 Code", "MCP"],
    attribution: { text: "My extensions to Autobahn, originally created by Eli Rousso / Rams. Upstream is MIT licensed.", links: [{ label: "Eli Rousso", href: "https://elirousso.com" }, { label: "Original Autobahn", href: "https://github.com/rams-design/autobahn" }] },
    screenshots: ["/projectImages/autobahn-board.png", "/projectImages/autobahn-review.png"],
    thumb: "/projectImages/autobahn-board.png",
    cover: { variant: "image", src: "/projectImages/autobahn-board.png", alt: "Autobahn board with a synthetic backlog across Inbox, Now, Next and Later; no real runs are shown", fit: "contain" },
    mediaCaption: "Actual local UI with a synthetic board and simulated machines. No real runs, workers or client systems are connected.",
    caseStudySlug: "autobahn-extensions",
    impact: ["Extended an existing MIT-licensed tool", "Dispatch agent runs across up to three machines with admission and pacing", "Review completion proof before anything ships"],
  },
  {
    slug: "epub-compressor",
    name: "EPUB Compressor",
    status: "Completed",
    category: "personal",
    collection: "personal-tools",
    role: "Solo",
    visibility: "parked",
    lifecycle: "current",
    launchStage: "Local extension",
    priority: 4.3,
    description: "A small Raycast tool for shrinking EPUBs while keeping the original file.",
    longDescription: "EPUB Compressor takes files selected in Finder or a Raycast file picker, recompresses their images, and writes a separate compressed EPUB. The core uses pure JavaScript ZIP and image handling, preserving the archive structure and rewriting references when an image format changes. Synthetic tests check the manifest, local references, transparency, and original-file preservation. It is a local extension; it has not been published to the Raycast Store.",
    tags: ["TypeScript", "Raycast", "EPUB"],
    stack: ["TypeScript", "Node.js", "Raycast"],
    screenshots: ["/projectImages/epub-compression-check.png"],
    thumb: "/projectImages/epub-compression-check.png",
    cover: { variant: "image", src: "/projectImages/epub-compression-check.png", alt: "Actual compression-core test results on a synthetic EPUB; this is a test report rather than the Raycast interface", fit: "contain" },
    mediaCaption: "Actual compression-core test output on a synthetic EPUB. This report is not a Raycast UI capture or a Store release.",
    impact: ["Non-destructive output beside the original EPUB", "Pure JavaScript compression core", "Synthetic tests cover ZIP structure and rewritten references"],
  },
  {
    slug: "silk",
    name: "Silk",
    status: "Active",
    category: "work",
    role: "Software Engineer (Mobile, Web & API)",
    featured: true,
    visibility: "public",
    lifecycle: "current",
    launchStage: "Production work",
    priority: 0,
    caseStudySlug: "silk",
    description:
      "Built the React Native app through App Store and Google Play launches; closed IDOR and Stripe webhook lost-write bugs with CI authz guards, cut Postgres auth round trips 2 to 1 (-58% p75 staging), and cut local Postgres DB suite wall time 39%.",
    longDescription:
      "Silk is a New York visual-media social platform across iOS, Android, web, a Hono/PostgreSQL API (migrated from Next.js), and background workers. Over 15 months (Sep 2025 - Present), I built the React Native app from first build through live iOS App Store and Google Play launches, closed media-connection IDOR/authz flaws, multipart rate-limit bypasses, and a Stripe webhook lost-write bug backed by a static CI authorization guard, built first-party mobile crash-free telemetry and Play Console crash/ANR release gates, moved API rate limiting to Redis across instances, merged Postgres hot-path optimizations cutting auth lookups from 2 protocol round trips to 1 (-58% p75 on staging) and follow enrichment from 5 SQL statements to 3, coalesced query embeddings and hardened BullMQ AI-ingestion budget holds, and cut local Postgres DB test wall time 39% (42.1s to 25.6s) across 157 files via 4 parallel groups on cloned databases.",
    tags: ["TypeScript", "PostgreSQL", "Hono", "Redis", "React Native"],
    stack: ["TypeScript", "PostgreSQL", "Hono", "Redis", "React Native", "BullMQ"],
    startDate: "2025-09-01",
    links: {
      live: "https://www.silk.cx",
      ios: "https://apps.apple.com/app/id6759175278",
      android: "https://play.google.com/store/apps/details?id=cx.silk.mobile",
    },
    link: "https://www.silk.cx",
    screenshots: ["/projectImages/silk-mobile-profile.png", "/projectImages/silk-mobile-webs.png"],
    mediaCaption: "From Silk's public Google Play listing.",
    thumb: "/projectImages/silk-mobile-profile.png",
    cover: {
      variant: "device",
      platform: "android",
      src: "/projectImages/silk-mobile-profile.png",
      alt: "Silk native Android profile, from its public Google Play listing",
      objectPosition: "center top",
      tone: "slate",
    },
    proof: { label: "Architecture & verification", text: "Live on iOS App Store and Google Play. Covers IDOR/Stripe webhook fixes with CI authz guards, Redis rate limiting, 2 to 1 Postgres auth round trips (-58% p75 staging), 5 to 3 SQL follow queries, BullMQ liveness holds, and 39% faster local Postgres DB tests (42.1s to 25.6s).", href: "/case-study/silk" },
    impact: [
      "Closed media-connection IDOR/authz flaws, multipart rate-limit bypasses, and a Stripe webhook lost-write bug; enforced shared access helpers via a static CI guard",
      "Merged Postgres auth lookup optimization cutting 2 protocol round trips to 1 via named prepared statements (-58% p75 staging) and follow enrichment from 5 SQL statements to 3",
      "Moved API rate limiting to Redis, hardened BullMQ budget holds, and cut local Postgres DB test wall time 39% (42.1s to 25.6s) across 157 files",
    ],
  },
  {
    slug: "medicines-safety",
    name: "University of Auckland research software",
    status: "Active",
    category: "research",
    role: "Research Assistant",
    featured: true,
    visibility: "public",
    lifecycle: "current",
    launchStage: "Research software",
    priority: 1,
    description: "Clinician review workflows keeping row-level workbook provenance visible for Rx-Opt, plus MRB-QoL 2.0.",
    longDescription: "I build full-stack clinical research applications at the University of Auckland directly with pharmacists and researchers. For Rx-Opt, I built clinician review workflows that keep row-level workbook provenance visible across a curated 215-medicine ruleset so ambiguous clinical rules surface for review rather than silently guessing. For MRB-QoL 2.0, I built structured patient questionnaires, clinician scoring workflows, and gated researcher exports with strict schema validation and automated tests.",
    startDate: "2026-04-01",
    tags: ["TypeScript", "Next.js", "Research Software"],
    stack: ["TypeScript", "Next.js", "React", "PostgreSQL"],
    screenshots: ["/projectImages/medicines-safety-workflow.svg"],
    thumb: "/projectImages/medicines-safety-workflow.svg",
    cover: { variant: "image", src: "/projectImages/medicines-safety-workflow.svg", alt: "Schematic of Rx-Opt source review and MRB-QoL research workflows; no patient data", fit: "contain" },
    proof: { label: "Clinical provenance", text: "Row-level workbook provenance in Rx-Opt and schema-validated clinician workflows and gated exports in MRB-QoL 2.0." },
    impact: [
      "Rx-Opt: row-level workbook provenance across a curated 215-medicine ruleset so ambiguous rules never silently guess",
      "MRB-QoL 2.0: structured patient questionnaires, clinician scoring workflows, and gated researcher exports",
    ],
  },
  {
    slug: "liner",
    name: "Liner",
    status: "Active",
    category: "personal",
    role: "Solo",
    featured: true,
    visibility: "public",
    lifecycle: "current",
    launchStage: "Live",
    priority: 2,
    description:
      "A visual workspace for organizing songs and planning releases.",
    longDescription:
      "I designed and built Liner to keep demos, notes, references, and tracklists in one visual workspace. Songs can be grouped into frames, annotated, and sequenced while audio remains playable. The web app uses a custom HTML canvas engine, Web Audio, and local browser persistence, with optional account-based sync through Convex and Clerk. This presentation covers the web app. The pictured release board is a public demo; its notes and alternate tracks are illustrative.",
    tags: ["Next.js", "TypeScript", "Web Audio", "Canvas", "Convex"],
    stack: [
      "Next.js",
      "TypeScript",
      "Custom HTML canvas",
      "Web Audio API",
      "Convex",
      "Clerk",
      "Zustand",
      "Tailwind CSS",
    ],
    startDate: "2025-01-01",
    caseStudySlug: "liner",
    links: {
      live: "https://liner.ninetynine.digital",
    },
    link: "https://liner.ninetynine.digital",
    screenshots: ["/projectImages/liner-release-demo-editor.jpg"],
    thumb: "/projectImages/liner-release-demo-editor.jpg",
    cover: {
      variant: "image",
      src: "/projectImages/liner-release-demo-editor.jpg",
      alt: "Liner public release-demo board with songs, frames, references, and notes",
      objectPosition: "center center",
    },
    proof: { label: "Reliable saving", text: "Liner shows whether your song details and canvas have saved, with an export backup if local saving fails.", href: "/case-study/liner" },
    impact: [
      "Custom HTML canvas engine with frames, notes, and Web Audio playback",
      "Local browser saves, optional sync through Convex, and an export path when saving fails",
    ],
  },
  {
    slug: "vape-quit-coach",
    name: "Vape Quit Coach",
    status: "Active",
    category: "personal",
    role: "Solo",
    featured: true,
    visibility: "public",
    lifecycle: "current",
    launchStage: "Live",
    priority: 1,
    description:
      "iPhone support for quitting vaping: track progress, reflect on triggers, and reach an AI coach.",
    longDescription:
      "Vape Quit Coach is an iPhone app for quitting vaping, with quit tracking, journaling, breathing exercises, and AI coaching. I designed and shipped it alone in React Native and Expo. Coaching runs on an online AI service, and the app is a tool for coping, not medical care.",
    tags: ["React Native", "Expo", "Behavior Design", "Mobile App"],
    stack: ["React Native", "Expo", "TypeScript"],
    startDate: "2024-01-01",
    caseStudySlug: "vape-quit-coach",
    screenshots: [
      "/projectImages/vqc-1.webp",
      "/projectImages/vqc-2.webp",
      "/projectImages/vqc-3.webp",
      "/projectImages/vqc-4.webp",
      "/projectImages/vqc-5.webp",
    ],
    thumb: "/projectImages/vqc-1.webp",
    cover: {
      variant: "image",
      src: "/projectImages/vqc-cover-2.webp",
      alt: "Vape Quit Coach product page and iPhone interface",
      objectPosition: "center center",
    },
    links: {
      live: "https://apps.apple.com/nz/app/vape-quit-coach/id6754863295",
    },
    link: "https://apps.apple.com/nz/app/vape-quit-coach/id6754863295",
    impact: [
      "Live on the iOS App Store",
      "Solo-designed tracking, coaching, and relapse-support flows",
      "Local progress tracking with separately processed online AI coaching",
    ],
  },
  {
    slug: "skillscan",
    name: "SkillScan",
    status: "Active",
    category: "personal",
    role: "Solo",
    featured: true,
    visibility: "public",
    lifecycle: "current",
    launchStage: "Live",
    priority: 3.5,
    description:
      "Security scanner for agent tools, npm packages, and VS Code extensions, shipped as a web app, npm CLI, and GitHub Action.",
    longDescription:
      "I designed and built SkillScan to inspect agent skills, MCP servers, npm packages, VS Code extensions, and repositories before installation. One deterministic TypeScript engine powers the web app, the published @maxwellyoung/skillscan CLI, and a GitHub Action. Findings include the source file, line, snippet, and suggested fix; JSON and SARIF reports fit into code review. Fetches and archive extraction are bounded, and incomplete scans require review rather than returning a clean verdict. It is static analysis, not a guarantee that code is safe.",
    tags: [
      "Next.js",
      "TypeScript",
      "Security",
      "Static Analysis",
      "Developer Tools",
    ],
    stack: ["TypeScript", "Node.js", "Next.js", "GitHub Actions", "SARIF"],
    startDate: "2026-01-01",
    screenshots: [
      "/projectImages/skillscan-cover.webp",
      "/projectImages/skillscan-result.webp",
    ],
    thumb: "/projectImages/skillscan-cover.webp",
    cover: {
      variant: "image",
      src: "/projectImages/skillscan-cover.webp",
      alt: "SkillScan scanner with a pasted-code input and inspectable validation evidence",
      objectPosition: "center center",
    },
    links: {
      live: "https://skillscan.ninetynine.digital",
      repo: "https://github.com/maxwellyoung/skillscan",
    },
    link: "https://skillscan.ninetynine.digital",
    codeLink: "https://github.com/maxwellyoung/skillscan",
    proof: {
      label: "Published developer tool",
      text: "npm CLI, web scanner, and GitHub Action share one engine. Main CI passes 85 regression tests and the 17-fixture benchmark blocks all 13 malicious fixtures.",
      href: "/case-study/skillscan",
    },
    impact: [
      "Published npm CLI and GitHub Action with JSON and SARIF reports",
      "Bounded remote fetches and archive extraction; incomplete scans require review",
      "29 deterministic checks with file, line, snippet, and remediation evidence",
    ],
    caseStudySlug: "skillscan",
  },
  {
    slug: "nova-shell",
    name: "Nova Shell",
    status: "Active",
    category: "personal",
    role: "Solo",
    featured: true,
    visibility: "public",
    lifecycle: "current",
    launchStage: "Live",
    priority: 2.5,
    description:
      "145 KB zero-dependency plain-Java Android handheld launcher with procedural 24 kHz console audio and a live browser simulator.",
    longDescription:
      "Built from first principles as a single-Canvas Android handheld library with no Pegasus, Qt, Gradle, Kotlin, or third-party dependencies. Measured on hardware at 110 ms cold return and 0 janky frames across 462 frames (p99 9 ms), with 3D box flip, 5 live hardware skins, atomic saves, and a browser simulator.",
    tags: ["Java", "Android", "Canvas", "Motion", "Audio"],
    stack: ["Plain Java", "Android Canvas", "24 kHz PCM Synth"],
    startDate: "2026-12-01",
    cover: {
      variant: "concept",
      kicker: "145 KB / 0% JANK",
      summary:
        "Zero-dependency plain-Java Android handheld OS, single-Canvas focus engine, and procedural 24 kHz console audio.",
      tone: "slate",
    },
    links: {
      live: "https://nova-shell-lac.vercel.app",
      repo: "https://github.com/maxwellyoung/nova-library",
    },
    link: "https://nova-shell-lac.vercel.app",
    codeLink: "https://github.com/maxwellyoung/nova-library",
    proof: {
      label: "Measured on hardware",
      text: "145 KB APK, 110 ms cold return, 0 janky frames across 462 frames (p99 9 ms), 147 logic checks, and a live browser simulator.",
      href: "https://github.com/maxwellyoung/nova-library",
    },
    impact: [
      "145 KB APK with zero third-party dependencies",
      "0 janky frames across 462 frames (p99 9 ms) and 110 ms cold return",
      "Procedural 24 kHz console audio, 3D box flip, and 5 live hardware skins",
    ],
  },
  {
    slug: "default-index",
    name: "Default Index",
    status: "Active",
    category: "experiment",
    role: "Solo",
    featured: true,
    visibility: "public",
    lifecycle: "current",
    launchStage: "Live",
    priority: 3.6,
    description:
      "Benchmark that measures recurring design defaults in model-generated frontends.",
    longDescription:
      "Default Index turns 'AI frontends all look the same' into something measurable. Fixed briefs, preserved source and renders, rule-based detectors, and a blind-review queue sit behind every chart, so any disagreement has an artifact to look at. The current release is a synthetic calibration corpus that proves the pipeline; it makes no claims about real models yet.",
    tags: [
      "React",
      "TypeScript",
      "Playwright",
      "Benchmarking",
      "Static Analysis",
      "Research",
    ],
    stack: ["React", "TypeScript", "Vite", "Playwright", "Vitest"],
    startDate: "2026-07-20",
    screenshots: [
      "/projectImages/default-index-lab.webp",
      "/projectImages/default-index-corpus.webp",
    ],
    thumb: "/projectImages/default-index-cover.webp",
    cover: {
      variant: "image",
      src: "/projectImages/default-index-cover.webp",
      alt: "Default Index calibration release cover with a measured pattern distribution",
      fit: "contain",
      objectPosition: "center center",
    },
    links: {
      live: "https://default-index.vercel.app",
    },
    link: "https://default-index.vercel.app",
    impact: [
      "Every chart links back to the source and renders that produced it",
      "Fixed briefs and blind review replace screenshot arguments",
      "Calibration corpus is labelled synthetic — no model claims until real runs land",
    ],
    caseStudySlug: "default-index",
  },
  {
    slug: "holdspace",
    name: "Holdspace",
    status: "Active",
    category: "personal",
    role: "Solo",
    featured: false,
    visibility: "public",
    lifecycle: "current",
    launchStage: "Live",
    priority: 7,
    description:
      "Native iOS queue for keeping one item in focus while the rest waits in the background.",
    longDescription:
      "Holdspace is a native SwiftUI app for a lightweight personal queue. One item stays in focus while saved items wait, and gestures move them through the queue. The queue is stored on-device with SwiftData.",
    tags: ["Swift", "SwiftUI", "iOS", "SwiftData", "Native"],
    stack: ["Swift", "SwiftUI", "SwiftData", "WidgetKit", "Live Activities"],
    startDate: "2025-01-01",
    screenshots: ["/projectImages/holdspace-1.webp"],
    thumb: "/projectImages/holdspace-1.webp",
    cover: {
      variant: "device",
      src: "/projectImages/holdspace-1.webp",
      alt: "Holdspace iPhone screenshot",
      kicker: "Native iOS app",
      summary: "A focused queue with widgets, gestures, and on-device data",
      tone: "plum",
    },
    links: {
      live: "https://apps.apple.com/nz/app/holdspace/id6758010909",
    },
    link: "https://apps.apple.com/nz/app/holdspace/id6758010909",
    impact: [
      "One current item, with a waiting queue instead of an endless task list",
      "Native SwiftUI with physics-based motion and haptics",
      "Queue records stay on the device",
    ],
  },
  {
    slug: "playback",
    name: "Playback",
    status: "Active",
    category: "personal",
    role: "Solo",
    featured: false,
    visibility: "public",
    lifecycle: "current",
    launchStage: "In development",
    priority: 7,
    description:
      "Native macOS app for shooting lipsync, dance, and music video takes locked to the original track.",
    longDescription:
      "Playback records camera video against a song and exports it with the original audio lined up by timestamp. Instead of pressing play and record together, it schedules the track and reads camera frames on the system host clock, so every take knows exactly where it sits in the song. That turns a set of takes into a synced multicam session: a cut editor switches between them on the beat, loop mode records reps of a section hands-free, and a half-speed mode retimes slowed performances back to full speed. Lyrics are typed by hand, timed with on-device speech recognition, nudged, and exported as captions.",
    tags: ["Swift", "SwiftUI", "macOS", "AVFoundation", "Video", "Audio"],
    stack: ["Swift", "SwiftUI", "AVFoundation", "Speech", "MusicUnderstanding", "XCTest"],
    startDate: "2026-09-01",
    cover: {
      variant: "concept",
      kicker: "Native macOS app",
      summary: "Record takes locked to the track, then cut between them on the beat",
      tone: "amber",
    },
    impact: [
      "Takes align to the track on the system host clock, not by pressing play and record together",
      "Multi-take cut editor over one song timeline with beat-snapped switching",
      "36 automated tests against synthesized video and audio cover export alignment, retiming, and cut resolution",
    ],
    buildLog: [
      {
        date: "2026-09-17",
        whatWorks: [
          "Synced export, loop takes, half-speed retiming, multi-take cut editor, and lyric captions",
          "Export, editor, and alignment logic verified by automated tests",
        ],
        nextMilestone: "First real shoot and a demo clip made with the app",
        openQuestion: "How well speech recognition times lyrics on dense vocal mixes",
      },
    ],
  },
  {
    slug: "whakapapa",
    name: "Whakapapa",
    status: "Active",
    category: "personal",
    role: "Solo",
    featured: false,
    visibility: "public",
    lifecycle: "current",
    launchStage: "In development",
    priority: 9,
    description:
      "Family-history workspace that turns documents, photos, and voice notes into reviewed family records.",
    longDescription:
      "Whakapapa is a family history app built around source material. You can scan letters and documents, upload photos, record stories, and review extracted people, dates, relationships, and places before adding them to a shared tree. A story mode lets you read a family line as people and places rather than rows in a database. The stack combines OCR, LLM-assisted extraction, React Flow for the tree view, and support for GEDCOM import and multi-workspace collaboration.",
    tags: ["Next.js", "Supabase", "Claude AI", "OCR", "React Flow", "Genealogy"],
    stack: [
      "Next.js 16",
      "TypeScript",
      "Supabase",
      "Claude API",
      "Tesseract.js",
      "React Flow",
      "dagre",
      "Framer Motion",
      "Tailwind CSS",
    ],
    startDate: "2025-01-01",
    caseStudySlug: "whakapapa",
    links: {
      live: "https://whakapapa.vercel.app",
    },
    link: "https://whakapapa.vercel.app",
    screenshots: ["/projectImages/whakapapa-cover-2.webp"],
    thumb: "/projectImages/whakapapa-cover-2.webp",
    cover: {
      variant: "image",
      src: "/projectImages/whakapapa-cover-2.webp",
      alt: "Whakapapa homepage showing a family tree and story-led archive",
      objectPosition: "center center",
    },
    impact: [
      "AI extraction pipeline: document → OCR → Claude → structured genealogical data",
      "Narrative Atlas design language: parchment, serif display type, story-first navigation",
      "Voice recording preserves stories in the storyteller's own voice",
      "Cultural respect: named after Māori concept of living genealogy",
    ],
  },
  {
    slug: "basketcase",
    name: "Basketcase",
    status: "Active",
    category: "personal",
    role: "Solo",
    featured: false,
    visibility: "parked",
    lifecycle: "current",
    launchStage: "In development",
    priority: 10,
    description:
      "Mobile receipt scanner that turns grocery receipts into item history, price memory, and calmer pre-shop comparison.",
    longDescription:
      "Basketcase turns paper receipts into structured grocery history. It scans receipts, normalizes line items, tracks spend over time, and gives each price comparison a source trail before the next shop. Built with React Native, Expo, OCR services, and a real-time backend.",
    tags: ["React Native", "Expo", "Convex", "OCR", "Price Memory"],
    stack: [
      "React Native",
      "Expo",
      "TypeScript",
      "Convex",
      "Supabase",
      "FastAPI",
    ],
    startDate: "2025-01-01",
    screenshots: [
      "/projectImages/basketcase-cover.webp",
      "/projectImages/basketcase-hero.webp",
    ],
    thumb: "/projectImages/basketcase-cover.webp",
    cover: {
      variant: "image",
      src: "/projectImages/basketcase-cover.webp",
      alt: "Basketcase product artwork with receipt strips and price-memory charts",
      objectPosition: "center center",
    },
    links: {
      live: "/basketcase",
    },
    link: "/basketcase",
    impact: [
      "Receipt parsing and item normalization turn messy receipts into longitudinal history",
      "Price memory stays source-labelled so comparisons remain explainable",
      "Mobile-first workflow designed around the few minutes after a real grocery run",
    ],
  },
  {
    slug: "good-news-bad-news",
    name: "Good News Bad News",
    status: "Active",
    category: "personal",
    role: "Solo",
    featured: false,
    visibility: "public",
    lifecycle: "current",
    launchStage: "Live",
    priority: 10,
    description:
      "A finite daily news pack that pairs positive and difficult stories, then asks how the reading felt.",
    longDescription:
      "Good News Bad News is a React Native and Expo app that gives you one finite news pack a day: a few positive and difficult stories, links to the publishers, a short balance check after reading, and a local archive. A Cloudflare Worker picks and summarizes each pack from RSS feeds with Workers AI. It is listed as GNBN on the App Store.",
    tags: [
      "React Native",
      "Expo",
      "Cloudflare Workers",
      "SQLite",
      "Workers AI",
      "News",
    ],
    stack: [
      "React Native",
      "Expo",
      "TypeScript",
      "Expo SQLite",
      "Zustand",
      "Cloudflare Workers",
      "Workers AI",
      "KV",
    ],
    startDate: "2026-01-01",
    screenshots: [
      "/projectImages/good-news-bad-news-1.webp",
      "/projectImages/good-news-bad-news-2.webp",
      "/projectImages/good-news-bad-news-3.webp",
      "/projectImages/good-news-bad-news-4.webp",
    ],
    thumb: "/projectImages/good-news-bad-news-1.webp",
    cover: {
      variant: "device",
      src: "/projectImages/good-news-bad-news-1.webp",
      alt: "Good News Bad News app screen",
      tone: "forest",
    },
    links: {
      live: "https://apps.apple.com/nz/app/id6759082896",
    },
    link: "https://apps.apple.com/nz/app/id6759082896",
    impact: [
      "Live on the App Store",
      "Daily pack model keeps news reading intentionally bounded",
      "Cloudflare Worker fetches RSS sources, curates with Workers AI, and caches packs in KV",
      "Local reading history and balance checks, with network requests for news packs",
    ],
  },
  {
    slug: "afterlight",
    name: "Afterlight",
    status: "Active",
    category: "personal",
    role: "Solo",
    featured: false,
    visibility: "public",
    lifecycle: "current",
    launchStage: "Live",
    priority: 4,
    description:
      "An iPhone concert diary for recording the nights, notes, and memories you want to keep.",
    longDescription:
      "Afterlight is a concert diary on the iPhone App Store, built in React Native and Expo. It keeps a record of each concert with your own notes about the night, and the released app can scan tickets and import concerts from photos. Finding past concerts from your calendar, and better backups, are in development for a later release.",
    tags: [
      "React Native",
      "Expo",
      "Local-first",
      "Native Extensions",
      "Design System",
    ],
    stack: ["React Native", "Expo", "TypeScript", "AsyncStorage"],
    startDate: "2025-11-01",
    caseStudySlug: "afterlight",
    links: {
      live: "https://apps.apple.com/nz/app/afterlight-concert-diary/id6755545440",
    },
    link: "https://apps.apple.com/nz/app/afterlight-concert-diary/id6755545440",
    screenshots: [
      "/projectImages/afterlight-diary-v2.webp",
      "/projectImages/afterlight-detail-v2.webp",
    ],
    thumb: "/projectImages/afterlight-diary-v2.webp",
    cover: {
      variant: "image",
      src: "/projectImages/afterlight-cover-2.webp",
      alt: "Afterlight product page showing the concert diary on a phone",
      objectPosition: "center center",
    },
    impact: [
      "Available on the iPhone App Store",
      "Concert records and reflections in a concert-poster-inspired interface",
      "Recovery and backup improvements remain separate from the published build",
    ],
  },
  {
    slug: "doomscroll",
    name: "doomscroll",
    status: "Active",
    category: "personal",
    role: "Solo",
    featured: false,
    visibility: "public",
    lifecycle: "current",
    launchStage: "Live",
    priority: 11,
    description:
      "A swipeable code-review feed with GitHub imports, prompts, and progress tracking.",
    longDescription:
      "doomscroll turns code into a swipeable review feed with progress tracking. GitHub imports bring in any public repository, or one folder of it, and cards and prompts are generated with on-device rules rather than a remote AI model.",
    tags: ["React Native", "Expo", "Code Review", "Developer Tools"],
    stack: ["React Native", "Expo", "TypeScript"],
    startDate: "2026-02-01",
    screenshots: [
      "/projectImages/doomscroll-1.webp",
      "/projectImages/doomscroll-2.webp",
    ],
    thumb: "/projectImages/doomscroll-1.webp",
    cover: {
      variant: "device",
      src: "/projectImages/doomscroll-2.webp",
      alt: "doomscroll swipe-to-learn card feed",
      kicker: "Swipe-to-learn for code",
      summary: "Code review in a swipeable feed",
      tone: "teal",
    },
    links: {
      live: "https://apps.apple.com/nz/app/id6759310735",
    },
    link: "https://apps.apple.com/nz/app/id6759310735",
    impact: [
      "Live on the App Store",
      "Swipe-first card feed with review progress",
      "Interaction design built on a strict motion grammar — springs, not decorations",
    ],
  },
  {
    slug: "playback",
    name: "Playback",
    status: "Active",
    category: "personal",
    role: "Solo",
    featured: false,
    visibility: "public",
    lifecycle: "current",
    launchStage: "In development",
    priority: 8,
    description:
      "Native macOS app for shooting performance video locked to the track — count in, perform, and export footage already in sync.",
    longDescription:
      "Playback is a native macOS app for lipsync, dance, and music-video takes. Instead of pressing play and record together, camera and music are both scheduled on the system host clock, so every take carries its exact offset in track time. Exports mux the original audio back in aligned to the frame, and any set of takes is already a synced multicam session for the built-in cut editor. It supports iPhone capture via Continuity Camera, loop-and-reps mode, half-speed performance with pitch-preserved retiming, tap-along latency calibration for Bluetooth headphones, and lyrics where pasted text stays the source of truth while on-device speech recognition only supplies timing.",
    tags: ["Swift", "SwiftUI", "AVFoundation", "macOS", "Video"],
    stack: ["Swift", "SwiftUI", "AVFoundation", "Speech", "XCTest"],
    screenshots: ["/projectImages/playback-1.webp"],
    thumb: "/projectImages/playback-1.webp",
    cover: {
      variant: "image",
      src: "/projectImages/playback-1.webp",
      alt: "Playback recording view with a track loaded, detected tempo, and synced waveform",
      objectPosition: "center",
      kicker: "Native macOS app",
      summary: "Synced performance video — every take locked to track time",
      tone: "amber",
    },
    impact: [
      "Camera and music scheduled on the system host clock — no 'press play and record together' drift",
      "Every take stores its offset in track time, so the multi-take editor is a cut list, not a sync problem",
      "On-device speech recognition supplies lyric timing while pasted text stays the source of truth",
      "Per-headphone latency calibration with exporter-level compensation",
    ],
  },
  {
    slug: "t3craft",
    name: "T3 Craft",
    status: "Active",
    category: "personal",
    role: "Solo",
    featured: true,
    visibility: "public",
    lifecycle: "current",
    launchStage: "Live",
    priority: 3,
    description:
      "A released Minecraft mod for managing coding agents across machines, answering approvals, and reviewing checkpoint diffs in game.",
    longDescription:
      "T3 Craft connects Minecraft Java to T3 Code the same way T3's mobile app does. An in-game panel lists threads from every paired machine and renders the conversation as Markdown, with approvals on Y/N and agent questions answered with the number keys. Updates stream over T3's RPC WebSocket and fall back to polling, so a turn can run while you mine and one toast tells you when it's done. Threads can also appear as villagers whose name tags show what they're waiting on; right-click one to open it. A loopback MCP server lets local agents see and build in the world, gated behind an explicit opt-in, and installed on a server the mod runs a shared village every player can see. Theo showed my demo in his video “Anthropic Actually Fixed Opus”. Open source with tagged releases.",
    tags: ["Java", "Minecraft", "Fabric", "MCP", "AI agents"],
    stack: ["Java 25", "Fabric", "WebSocket RPC", "MCP", "Gradle"],
    links: {
      video: "https://www.youtube.com/watch?v=jgGyX7MPPVg&t=1637s",
    },
    link: "https://github.com/maxwellyoung/t3craft/releases/latest",
    codeLink: "https://github.com/maxwellyoung/t3craft",
    screenshots: [
      "/projectImages/t3craft-1.webp",
      "/projectImages/t3craft-2.webp",
      "/projectImages/t3craft-3.webp",
      "/projectImages/t3craft-4.webp",
    ],
    thumb: "/projectImages/t3craft-1.webp",
    cover: {
      variant: "image",
      src: "/projectImages/t3craft-1.webp",
      alt: "T3 Craft panel in Minecraft: a thread list and an agent's reply after it built a beacon platform",
      objectPosition: "center",
      kicker: "Minecraft mod",
      summary: "Coding agents you can check on without leaving the game",
      tone: "forest",
    },
    impact: [
      "Published Fabric mod with activity history and numbered checkpoint review",
      "Featured in Theo's video “Anthropic Actually Fixed Opus”",
      "Speaks T3's client protocol: pairing, orchestration, and live RPC streams",
      "Threads from several machines in one sidebar, each action routed to the machine that owns it",
      "One notification per event, and approvals answered without leaving the game",
      "Local agents can build in the world through an opt-in MCP server",
    ],
  },
  {
    slug: "chlita",
    name: "Ch'lita",
    status: "Completed",
    category: "studio",
    role: "Solo",
    featured: true,
    visibility: "public",
    lifecycle: "completed",
    launchStage: "Client shipped",
    priority: 2,
    description:
      "Portfolio for Ch'lita Collins — Fashion Editor-at-Large at i-D — built around fast image browsing and quiet editorial motion.",
    longDescription:
      "Built for Ch'lita Collins, Fashion Editor-at-Large at i-D and stylist to Rosalía and The Dare. An image-led portfolio that keeps the work in front: Sanity for authoring, responsive image handling, and restrained motion so new editorial work ships without touching code.",
    tags: ["Next.js", "Sanity CMS", "Fashion", "Art Direction", "i-D"],
    stack: ["Next.js", "TypeScript", "Sanity", "Framer Motion", "Vercel"],
    client: "Ch'lita — Fashion Editor-at-Large, i-D",
    caseStudySlug: "chlita",
    links: {
      live: "https://chlita.com",
    },
    link: "https://chlita.com",
    screenshots: [
      "/projectImages/chlita-1.webp",
      "/projectImages/chlita-2.webp",
      "/projectImages/chlita-3.webp",
      "/projectImages/chlita-4.webp",
      "/projectImages/chlita-5.webp",
    ],
    thumb: "/projectImages/chlita-1.webp",
    cover: {
      variant: "image",
      src: "/projectImages/chlita-3.webp",
      alt: "Ch'lita portfolio site",
      objectPosition: "center top",
      kicker: "Portfolio for i-D's Fashion Editor-at-Large",
      summary: "Image-led layout with restrained motion and fast editorial browsing",
      tone: "plum",
    },
    impact: [
      "Sanity-backed publishing flow for updating portfolio work without code changes",
      "Responsive image treatment keeps the work prominent across mobile and desktop",
      "Restrained motion supports editorial browsing without competing with the styling work",
    ],
  },
  {
    slug: "dayle",
    name: "Dayle Palfreyman",
    status: "Completed",
    category: "studio",
    role: "Solo",
    featured: false,
    visibility: "public",
    lifecycle: "completed",
    launchStage: "Client shipped",
    priority: 12,
    description:
      "Artist portfolio with a full-screen gallery, vertical rhythm, and client-managed content.",
    longDescription:
      "Built for Dayle Palfreyman as a full-screen installation-art portfolio. The interface uses vertical snapping, minimal navigation, and Sanity-managed content so the site can stay sparse while still being easy to update.",
    tags: [
      "Next.js 15",
      "Sanity CMS",
      "Framer Motion",
      "Accessibility",
      "Portfolio",
    ],
    stack: [
      "Next.js 15",
      "TypeScript",
      "Sanity",
      "Tailwind CSS",
      "Framer Motion",
    ],
    client: "Dayle Palfreyman",
    caseStudySlug: "dayle",
    links: {
      live: "https://dayle.vercel.app",
    },
    link: "https://dayle.vercel.app",
    screenshots: ["/projectImages/dayle-1.webp"],
    thumb: "/projectImages/dayle-1.webp",
    cover: {
      variant: "image",
      src: "/projectImages/dayle-1.webp",
      alt: "Dayle Palfreyman portfolio",
      objectPosition: "center center",
      kicker: "Artist portfolio",
      summary: "Full-screen gallery with Sanity-managed content",
      tone: "slate",
    },
    impact: [
      "Client-managed Sanity content keeps installation documentation easy to update",
      "Full-screen gallery treatment prioritizes artwork over site chrome",
      "Simple navigation and vertical rhythm suit repeated portfolio browsing",
    ],
  },
  {
    slug: "goodness-gracious",
    name: "Goodness Gracious",
    status: "Completed",
    category: "studio",
    role: "Frontend",
    featured: false,
    visibility: "parked",
    lifecycle: "completed",
    launchStage: "Client shipped",
    priority: 13,
    description:
      "Shopify storefront for an Auckland bakery, built with New Territory Studio.",
    longDescription:
      "A Shopify build for Goodness Gracious through New Territory Studio. The work focused on stable responsive templates, straightforward commerce flows, and a visual tone that matched the bakery without slowing down browsing or ordering.",
    tags: ["Shopify", "Performance", "Ecommerce"],
    stack: ["Shopify Liquid", "CSS"],
    client: "Goodness Gracious (via New Territory Studio)",
    links: {
      live: "https://www.goodnessgracious.co.nz/",
    },
    link: "https://www.goodnessgracious.co.nz/",
    screenshots: [
      "/projectImages/goodness-1.webp",
      "/projectImages/goodness-2.webp",
    ],
    thumb: "/projectImages/goodness-1.webp",
    cover: {
      variant: "image",
      src: "/projectImages/goodness-1.webp",
      alt: "Goodness Gracious bakery site",
      objectPosition: "center top",
      kicker: "Shopify storefront",
      summary: "Commerce flows and stable layout for a bakery brand",
      tone: "amber",
    },
    impact: [
      "Shopify Liquid implementation for a live bakery storefront",
      "Responsive templates support browsing, product selection, and ordering",
      "Built in collaboration with New Territory Studio",
    ],
  },
  {
    slug: "jeremy-blake",
    name: "Jeremy Blake",
    status: "Completed",
    category: "personal",
    role: "Solo",
    featured: false,
    visibility: "parked",
    lifecycle: "archived",
    launchStage: "Case study",
    priority: 14,
    description:
      "Interactive WebGL color-field study built in response to Jeremy Blake's digital paintings.",
    longDescription:
      "A personal WebGL study inspired by Jeremy Blake's digital paintings. It uses shader-driven color fields, browser-native interaction, and pointer-responsive motion to explore atmosphere without a conventional interface.",
    tags: ["React", "Three.js", "WebGL", "GLSL", "Interactive Art"],
    stack: ["React", "Three.js", "WebGL"],
    links: {
      live: "https://jeremy-blake.vercel.app/",
    },
    link: "https://jeremy-blake.vercel.app/",
    screenshots: ["/projectImages/blake.webp", "/projectImages/blake2.webp"],
    thumb: "/projectImages/blake.webp",
    cover: {
      variant: "image",
      src: "/projectImages/blake2.webp",
      alt: "Jeremy Blake interactive WebGL study",
      objectPosition: "center center",
      kicker: "Interactive WebGL study",
      summary: "Shader-driven color fields reacting to pointer movement",
      tone: "teal",
    },
    impact: [
      "Browser-native WebGL study with shader-driven motion",
      "Pointer interaction changes the color-field composition in real time",
      "Small experimental build focused on atmosphere and responsiveness",
    ],
  },
];

export function isActiveStatus(project: Pick<Project, "status">): boolean {
  return project.status === "Active" || project.status === "WIP";
}

export const rankedProjects = projects
  .filter((project) => project.visibility === "public" || project.featured)
  .filter((project) => project.visibility !== "private")
  .sort(
    (a, b) =>
      (a.priority ?? Number.MAX_SAFE_INTEGER) -
      (b.priority ?? Number.MAX_SAFE_INTEGER),
  );

export const flagshipProjects = rankedProjects.filter((project) => project.featured);

const appSlugs = new Set(["vape-quit-coach", "afterlight", "holdspace", "good-news-bad-news", "doomscroll"]);

export const independentApps = rankedProjects.filter((project) => appSlugs.has(project.slug));
// The homepage is a short selection. The work and app catalogs use the full lists.
export const selectedWorkProjects = [
  "silk",
  "margin",
  "skillscan",
  "medicines-safety",
]
  .map((slug) => rankedProjects.find((project) => project.slug === slug))
  .filter((project) => project !== undefined);

export const homepageApps = independentApps.filter(
  (project) => project.slug === "afterlight" || project.slug === "holdspace",
);
export const supportingProjects = ["liner", "default-index"]
  .map((slug) => rankedProjects.find((project) => project.slug === slug))
  .filter((project) => project !== undefined);

export function getProjectContextLabel(
  project: Pick<Project, "category" | "client" | "collection">
): string {
  if (project.collection === "personal-tools") return "Personal tool";
  if (project.category === "work" || project.category === "research") {
    return "Work";
  }
  if (project.category === "school") {
    return "School R&D";
  }
  if (project.category === "personal") {
    return "Personal Product";
  }
  if (project.client || project.category === "studio") {
    return "Client Work";
  }
  return "Experiment";
}

export function getProjectStatusLabel(
  project: Pick<Project, "status" | "launchStage">
): string | null {
  if (project.launchStage) return project.launchStage;
  if (project.status === "Active") return "In development";
  if (project.status === "WIP") return "WIP";
  if (project.status === "Planned") return "Planned";
  if (project.status === "Completed") return "Live";
  return null;
}
