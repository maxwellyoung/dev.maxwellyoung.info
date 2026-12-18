// Case study data - shared between metadata and page component

export interface CaseStudy {
  slug: string;
  title: string;
  subtitle: string;
  heroImage?: string;
  timeline: string;
  role: string;
  team?: string;
  credits?: { text: string; links: { label: string; href: string }[] };
  tools: string[];
  liveUrl?: string;
  /** Label for liveUrl when it isn't a website, e.g. an App Store listing. */
  liveLabel?: string;
  githubUrl?: string;
  /** Additional direct proof links rendered in the hero bar (e.g. Google Play, npm, benchmark). */
  secondaryLinks?: { label: string; href: string }[];
  overview: string;
  challenge: string;
  constraints?: string[];
  decisionLog?: {
    problem: string;
    decision: string;
    tradeoff: string;
    impact?: string;
  }[];
  approach: {
    title: string;
    description: string;
    image?: string;
    /** Width / height, for a step image that isn't 16:9, so it isn't letterboxed. */
    imageRatio?: number;
  }[];
  outcome: string;
  proofPoints?: { label: string; value: string }[];
  avoidedPatterns?: string[];
  nextIterations?: string[];
  learnings: string[];
}

// Case study data - shared between metadata and page component
// Employer work stays strictly public-safe: architectural decisions, tradeoffs,
// and public store surfaces only - no internal code, schemas, or customer data.
export const caseStudies: Record<string, CaseStudy> = {
  "silk": {
    slug: "silk",
    title: "Silk",
    subtitle: "15 months of full-stack delivery: iOS and Android launches, real-device mobile and web speedups, CI authorization guards, and PostgreSQL query performance",
    heroImage: "/projectImages/silk-mobile-profile.png",
    timeline: "Sep 2025 - Dec 2026",
    role: "Software Engineer (Mobile, Web & API)",
    team: "New York visual-media platform (remote, contract)",
    tools: [
      "TypeScript",
      "PostgreSQL",
      "Drizzle ORM",
      "Hono",
      "Redis",
      "BullMQ",
      "React Router",
      "React Native",
      "Expo",
      "Reanimated",
      "Docker",
      "Fly.io",
    ],
    liveUrl: "https://apps.apple.com/app/id6759175278",
    liveLabel: "iOS App Store",
    secondaryLinks: [
      {
        label: "Google Play",
        href: "https://play.google.com/store/apps/details?id=cx.silk.mobile",
      },
      {
        label: "silk.cx",
        href: "https://www.silk.cx",
      },
    ],
    overview:
      "Silk is a visual-media social platform shipping across iOS, Android, a React Router web client, a Hono/PostgreSQL API (migrated from Next.js), and background workers. Over 15 months (Sep 2025 - Dec 2026), I built the React Native app from first build through live iOS App Store and Google Play launches, tuned real-device Android smoothness and staging web navigation speed, hardened API authorization and Stripe webhook retries behind static CI guards, moved rate limiting to Redis, merged hot-path PostgreSQL query optimizations, and sped up real-Postgres database testing. These notes document the architectural decisions and tradeoffs behind merged and shipped work while keeping internal code and customer data private.",
    challenge:
      "Shipping one product across native iOS, Android, web, multi-instance API routes, billing webhooks, and async workers means failures cross layer boundaries. Budget Android phones expose frame drops and GPU memory spikes simulators hide; web route transitions stall behind client waterfalls; divergent write paths drift on authorization; premature webhook claims turn transient errors into dropped payment updates; extra database round trips multiply on every authenticated read; and slow database tests tempt teams into mocking the very layer where regressions hide.",
    constraints: [
      "Enforce authorization and write-path invariants structurally in CI rather than relying on code-review memory.",
      "Verify database queries and webhook/worker recovery against a real PostgreSQL instance with migrations applied.",
      "Measure mobile startup, scrolling, frame drops, and memory against physical budget Android and iOS hardware.",
      "Label every benchmark with its exact environment (hardware, staging, or local) and avoid claiming unmeasured production deltas.",
    ],
    decisionLog: [
      {
        problem:
          "Real-device profiling on budget Android hardware showed heavy frame drops during tab switches (16%), chat opens (14%), library opens (14%), and repeated media opens (8%), alongside graphics memory climbing to 110MB; on web, cold desktop route switches took 1s+ and mobile-web tab switches hit up to 1.4s with visible skeleton flashes.",
        decision:
          "Loaded heavy mobile sheets (connect, create, media detail, pickers) lazily on first open and kept them warm, switched Android touch feedback to respond on touch-down, trimmed image/layer GPU residency, paired ART baseline profiles with FrameMetrics release gates, and prewarmed web chat/public routes with first-paint HTML image hints and reduced chat JS payloads.",
        tradeoff:
          "Lazy sheet mounting and route prewarming require explicit warmup boundaries and real-device regression runs so first-open latency stays smooth without inflating background memory.",
        impact:
          "On budget Android hardware: dropped frames fell 16% to 2.4% on tab switches, 14% to 4% opening chat, 14% to 5.7% opening library, and 8% to 0% on repeated media opens; GPU memory dropped 110MB to 6MB with sub-second cold starts. On staging web: cold route switches dropped 1s+ to 100-360ms (chat 1.44s to 201ms, communities 750ms to 109ms), warm library fell 1.23s to 35ms, and mobile-web warm tabs fell 1.4s to 73-182ms with zero skeleton flashes.",
      },
      {
        problem:
          "Multiple endpoints wrote media connections independently, risking authorization drift across collaborator states; meanwhile, claiming Stripe webhook events before handler execution caused transient failures to drop retries as duplicates, and request rate limits needed consistent enforcement across multipart uploads and API instances.",
        decision:
          "Consolidated connection write and media-access checks onto shared access helpers backed by a static CI guard covering sanctioned connection writers (failing the build if a writer skips access checks or accepts unaccepted collaborator rows); added claim release on Stripe webhook failure so retries reprocess cleanly; and moved API rate limiting (including multipart ceilings) into shared Redis counters with bounded timeouts.",
        tradeoff:
          "Adding a new sanctioned connection writer requires updating the guard's allowlist and passing the static CI check, and shared Redis checks add a network hop with explicit fail-safe timeouts, in exchange for blocking whole classes of authorization and retry regressions.",
        impact: "Enforced connection authorization invariants structurally in CI, ensured idempotent Stripe webhook retry recovery, and aligned cross-instance API rate limiting.",
      },
      {
        problem:
          "Hot-path authenticated reads paid two PostgreSQL protocol round trips per lookup (unnamed parse/describe then bind/execute) and issued five SQL statements across two sequential waits to enrich follow state; concurrent identical search requests also risked duplicating embedding work and crashed BullMQ workers could strand AI-ingestion budget holds.",
        decision:
          "Switched the hot auth lookup to a module-scoped server-side named prepared statement (Drizzle + postgres.js reusing the prepared statement on a warm connection in 1 round trip), collapsed follow enrichment into 3 joined SQL statements in 1 sequential wait, coalesced concurrent query-embedding calls behind bounded caches, and added liveness guards so active BullMQ holds stay alive while failed jobs expire cleanly.",
        tradeoff:
          "Named prepared statements depend on session-level connection stability (requiring reconnect and schema-revalidation tests), and bounded caches and liveness probes add expiry invariants verified in database tests.",
        impact: "Cut hot-path auth lookup from 2 protocol round trips to 1 (-58% p75 query latency measured on staging: direct session, postgres.js + Drizzle, 24 warmed alternated samples per arm; production latency not yet benchmarked) and follow enrichment from 5 SQL statements to 3 (18 baseline/candidate responses matched byte-for-byte).",
      },
      {
        problem:
          "The 157-file shared PostgreSQL test suite took 42.1s locally in a single serial group, slowing iteration and tempting engineers to skip or mock real-database coverage.",
        decision:
          "Split the shared DB test group round-robin across 4 parallel groups on cloned template databases, cut hub type-only schema dependencies (35 to 19) with a fail-closed hub-edge CI lint guard, and wired import-graph test selection in the merge queue (running the full DB suite post-merge on main).",
        tradeoff:
          "Import-graph test selection must fall back to the full suite whenever shared schema or scripts change, and parallel groups require strict per-group database isolation.",
        impact: "Cut local Postgres wall time for the 157-file shared DB suite 39% (42.1s to 25.6s, 0 failures) without mocking PostgreSQL.",
      },
    ],
    approach: [
      {
        title: "Ship iOS and Android on real-hardware gates",
        description:
          "Built Silk's React Native and Expo app from first build through live iOS App Store and Google Play launches, measuring frame drops (16% to 2.4% on tab switches, 8% to 0% on repeated media opens), GPU memory (110MB to 6MB), ART baseline profiles, and FrameMetrics release gates on real phones.",
        image: "/projectImages/silk-mobile-webs.png",
        imageRatio: 1080 / 2160,
      },
      {
        title: "Make web navigation feel instant across desktop and mobile",
        description:
          "Delivered web/mobile parity and route prewarming cutting staging cold route switches from 1s+ to 100-360ms, warm library opens from 1.23s to 35ms, and mobile-web warm tabs from 1.4s to 73-182ms with zero skeleton flashes.",
      },
      {
        title: "Turn reliability and authorization rules into structural guards",
        description:
          "Enforced shared connection-write authorization helpers via a static CI guard, moved rate limiting to shared Redis across instances, and added claim release on Stripe webhook failure so transient errors retry cleanly.",
      },
      {
        title: "Eliminate database round trips and keep real-Postgres tests fast",
        description:
          "Cut hot-path auth lookups from 2 Postgres protocol round trips to 1 (-58% p75 staging) and follow enrichment from 5 SQL statements to 3, while cutting local wall time for the 157-file shared real-Postgres test suite 39% (42.1s to 25.6s).",
      },
    ],
    outcome:
      "Silk's mobile app is live on both the iOS App Store (cx.silk.native) and Google Play (cx.silk.mobile), backed by 15 months (Sep 2025 - Dec 2026) of full-stack delivery across mobile, web, the Hono/PostgreSQL API, Redis/BullMQ workers, Docker/Fly.io deploys, and CI verification. Mobile frame-drop and memory gains were measured on physical budget Android hardware; web navigation timings and the auth latency reduction (-58% p75, 24 warmed alternated samples per arm) were measured on staging; and the 39% DB test speedup (42.1s to 25.6s) was measured on local runs of the 157-file shared Postgres suite.",
    proofPoints: [
      { label: "Live apps", value: "iOS App Store & Google Play" },
      { label: "Budget Android perf", value: "16% to 2.4% dropped frames · 110MB to 6MB GPU" },
      { label: "Staging web nav", value: "1s+ to 100-360ms cold · 1.23s to 35ms warm" },
      { label: "Auth & Postgres tests", value: "2 to 1 round trips (-58% p75) · 39% faster DB suite" },
    ],
    avoidedPatterns: [
      "Relying on code review instead of CI guards to keep authorization checks on sanctioned write paths.",
      "Claiming webhook idempotency keys before handler success without releasing on transient failure.",
      "Mocking PostgreSQL drivers on query refactors instead of running real migrations.",
      "Reporting staging or local benchmarks as production measurements.",
    ],
    learnings: [
      "Structural CI guards beat prose reminders: encoding authorization and schema-hub invariants in CI stops whole classes of repeat regressions.",
      "Removing a protocol round trip or sequential SQL wait is simpler and safer to maintain than layering a cache over a chatty path.",
      "Fast local real-Postgres suites (42.1s to 25.6s) keep engineers running real database tests before pushing rather than waiting on CI.",
    ],
  },
  "second-brain": {
    slug: "second-brain",
    title: "Second Brain",
    subtitle: "Keep the source close to the study session",
    heroImage: "/projectImages/second-brain-sources.png",
    timeline: "Personal tool · ongoing",
    role: "Designer & Developer",
    tools: ["TypeScript", "React", "Vite", "Local storage"],
    overview: "I built Second Brain for my own studying. It's a private workspace where the source documents, a plan for today and a few minutes of practice sit side by side, and everything I've learned can be exported and restored. The screenshots use authored sample notes and a fictional course, not real course material or student records.",
    challenge: "A note app is good at holding things and bad at helping me use them. What I wanted was a short path from \"what needs my attention today\" to the source that explains it, then straight into practice, without losing my place between those steps.",
    approach: [
      { title: "Read with the source in view", description: "The library opens source text inside the workspace. Reading and practice keep their source identity, so an explanation can be checked against the material behind it.", image: "/projectImages/second-brain-sources.png" },
      { title: "Plan around the next deadline", description: "The local build brings upcoming work and review needs into a daily view. Practice scheduling considers prior attempts and future assessment dates; it does not treat practice as a completed assessment.", image: "/projectImages/second-brain-today.png" },
      { title: "Keep learning history portable", description: "Practice attempts use a validated learning ledger. Imports merge records rather than blindly replacing the current history, and export provides a backup outside browser storage." },
    ],
    outcome: "A personal study workspace I can keep refining around my own use. The source reader and learning ledger have direct implementation and test evidence. The newer adaptive work is local development, and the answer-generation audit is unfinished; this case study does not claim a released tutoring service or verified learning outcomes.",
    proofPoints: [{ label: "Delivery", value: "Private personal tool" }, { label: "Screenshot data", value: "Authored synthetic fixtures" }],
    learnings: ["Reading and practice work better when the original source remains easy to open.", "A completed practice attempt and a completed assessment need separate records.", "A browser-stored history needs validation and a portable backup."],
  },
  "margin": {
    slug: "margin",
    title: "Margin",
    subtitle: "Native capture, with evidence agents can use",
    heroImage: "/projectImages/margin-meeting.png",
    timeline: "Mac app · October 2026 · ongoing",
    liveUrl: "https://margin.maxwellyoung.info",
    role: "Product design & engineering",
    tools: ["Swift", "SwiftUI", "AppKit", "Python", "whisper.cpp", "Silero VAD", "sherpa-onnx", "MCP"],
    overview: "Margin began with a small problem in my own work: useful thoughts arrive while I am already doing something else. I built a native Mac capture panel, a library for notes and recordings, and an iPhone companion that opens to a blank writing canvas. The Mac transcribes locally with whisper.cpp, Silero VAD, and optional sherpa-onnx speaker separation, verifies speech models with pinned SHA-256 digests, and includes a triage CLI that repairs missing model paths without touching queued audio. Agents can retrieve the original words through a read-only interface. The screenshots show the current Mac candidate in a separate fictional library.",
    challenge: "Saving a thought should be immediate. Understanding what happened to it should be equally clear. The difficult work was joining capture, original audio, local processing and device transfer without making the person manage a pipeline.",
    constraints: [
      "A thought can be saved before choosing a project or connecting a service.",
      "Original notes and audio remain available when processing or transfer fails.",
      "Agent access exposes source evidence; consequential changes remain explicit actions.",
    ],
    decisionLog: [
      { problem: "Organisation gets in the way of capture.", decision: "Inbox is a complete destination. The Mac panel stays one shortcut away; iPhone starts with a writing canvas and a Record action. Typing gives Save priority, and drafts survive relaunch.", tradeoff: "Sorting happens later, so finding and moving a capture must stay easy." },
      { problem: "A cloud upload can finish before the Mac has received a note.", decision: "The phone retains its original and sends a sealed package. The Mac verifies and imports it, then returns an identity-checked receipt. Receipts and returned transcripts explicitly request iCloud downloads before being read.", tradeoff: "Both devices need the same selected folder, and the Mac must be awake with Margin open. Waiting has to remain visible." },
      { problem: "Transcription should not turn setup, a cache cleanup, or a failed job into lost audio.", decision: "The Mac package includes its processing tools and speech models (whisper.cpp, Silero VAD, and optional sherpa-onnx). Model paths automatically fall back to bundled or managed copies if a saved path disappears, downloads verify pinned SHA-256 digests, and a margin triage CLI plus Settings flow repairs setup without touching queued audio.", tradeoff: "The bundle is larger, and packaging, checksums, and hardware behaviour need their own verification." },
      { problem: "An agent answer needs evidence that can be checked.", decision: "A read-only MCP server and CLI expose original text, source identities, hashes and coverage limits. Notes written during a meeting retain a link to the moment they refer to.", tradeoff: "Retrieval coverage and answer quality remain separate claims. Experimental search work is evaluated separately from the released app." },
    ],
    approach: [
      { title: "Catch the thought", description: "Quick Capture saves without a folder or title decision. Explicit project tags provide a home when one is already known.", image: "/projectImages/margin-capture.png", imageRatio: 1088 / 216 },
      { title: "Keep the original", description: "Notes and recordings remain accessible during processing and transfer. Trash and restore are explicit, and a valid Mac receipt confirms receipt rather than assuming it from cloud availability." },
      { title: "Read beside the moment", description: "The meeting reader keeps the transcript, speaker labels and timestamped notes together. Speaker separation is optional and experimental; names are chosen by the person.", image: "/projectImages/margin-meeting.png" },
      { title: "Hand over evidence", description: "The agent interface returns source-linked context through read-only operations. The separate demo library keeps public examples away from personal notes and recordings." },
    ],
    outcome: "Margin is a signed, notarized Mac app with a public download. A clean install on a second Mac passed capture, transcription and the agent tools. The iPhone companion, whose notes already reach the Mac, has its beta in preparation; first-run setup for new users and real-voice testing are the work still ahead.",
    proofPoints: [{ label: "Delivery", value: "Public Mac download · iPhone beta in preparation" }, { label: "Processing", value: "Bundled local tools and speech models" }, { label: "Agent access", value: "Read-only MCP server and CLI" }, { label: "Screenshot data", value: "Separate fictional library" }],
    avoidedPatterns: ["Setup decisions before the first save", "Treating cloud upload as Mac receipt", "Replacing original evidence with generated prose", "Silent agent writes"],
    nextIterations: ["Complete physical voice, transfer and interruption acceptance on current builds", "Observe two people completing first-use tasks without coaching"],
    learnings: ["A transfer is complete when the receiver acknowledges it.", "Installation and model availability are part of the product experience.", "A rebuildable index and recoverable processing state protect the original evidence."],
  },
  "autobahn-extensions": {
    slug: "autobahn-extensions",
    title: "Autobahn extensions",
    subtitle: "A markdown board that runs agents across my machines, and tells me the one thing that needs me",
    heroImage: "/projectImages/autobahn-board.png",
    timeline: "Private extensions · October 2026 · ongoing",
    role: "Extensions & workflow design",
    credits: { text: "Original Autobahn by Eli Rousso / Rams · MIT licensed", links: [{ label: "Eli Rousso", href: "https://elirousso.com" }, { label: "Original Autobahn", href: "https://github.com/rams-design/autobahn" }] },
    tools: ["JavaScript", "Node.js", "Python", "Markdown", "T3 Code", "MCP"],
    overview: "Autobahn is Eli Rousso's (Rams) MIT-licensed board that keeps work as plain markdown cards, and I've built my agent workflow on top of it. My private extensions turn it into a control room: a card becomes a bounded agent run on whichever of my machines has room, every run comes back with its own evidence, and the home screen opens on the one thing that actually needs me. The images use the real local UI with a synthetic board and a simulated fleet; no real runs, workers or client systems are shown.",
    challenge: "Once I had several agents running at once across more than one machine, starting work stopped being the hard part. Knowing what was really happening was: which run is working, which is stuck, which is waiting on me, whether there's budget left, and whether a finished run actually proved anything. A busy board can look like progress when nothing has happened.",
    constraints: [
      "The board stays a readable markdown file I can edit by hand.",
      "Nothing is pushed, merged or written to an issue tracker without a second, explicit confirmation.",
      "Planned, running, reviewed and shipped are different states and must look different.",
      "A missing reading is shown as missing, never filled in.",
    ],
    decisionLog: [
      { problem: "Dashboards full of status still left me asking what to do next.", decision: "Home opens with one sentence and one next step. Home, Review and the phone view share the same advice, so they never disagree.", tradeoff: "Detail moves one click down; the default view is deliberately sparse." },
      { problem: "Agent runs failed for boring reasons: half-installed dependencies, the wrong Node version, a full disk.", decision: "An admission check runs before every start, gives each run the toolchain its checkout pins, and says in plain words why a run is held or stopped.", tradeoff: "Some runs wait that might have worked; a clear reason beats a mysterious failure." },
      { problem: "Usage limits ran out mid-run, often just before a reset.", decision: "Budget pacing uses the recent average and says when a runout would land relative to the reset, so the queue slows down before it hits the wall.", tradeoff: "Pacing is an estimate and is labelled as one." },
      { problem: "A finished run is not the same as finished work.", decision: "Each run records completion proof (checks, diff and, for UI changes, a read-only browser check) that can be replayed during review. Claims are judged by the card's own updates, not an external timestamp.", tradeoff: "Review takes a little longer, but approval rests on evidence." },
    ],
    approach: [
      { title: "One board, plain text", description: "Cards stay Autobahn's markdown blocks across Inbox, Now, Next and Later. Now is capped, blocked work says what it is waiting on, and shipped cards move to an archive verbatim.", image: "/projectImages/autobahn-board.png" },
      { title: "A small fleet of machines", description: "Runs are dispatched to coding-agent threads on my MacBook, a Mac mini and a ThinkPad. Each machine reports what is running, queued or held, and an offline machine is shown as offline rather than idle." },
      { title: "Evidence before approval", description: "Review brings together each run's stages, checks, diff and completion proof. Missing or stale evidence stays visible, and context passed in from Margin keeps its source and model provenance.", image: "/projectImages/autobahn-review.png" },
      { title: "Guardrails that run themselves", description: "Hourly off-machine snapshots of unpushed work, a weekly friction review that turns repeated annoyances into fixes, and reusable sweep recipes for maintenance across a codebase." },
    ],
    outcome: "A private extension of an existing open-source tool that now coordinates agent work across up to three machines and is in daily use. The web UI has 460 passing tests, with a separate Python runtime suite. The screenshots are a synthetic board and simulated fleet, not real model executions or shipped client work.",
    proofPoints: [{ label: "My contribution", value: "Dispatch, review, pacing and safety extensions" }, { label: "Foundation", value: "Autobahn by Eli Rousso / Rams · MIT" }, { label: "Screenshot data", value: "Synthetic board, simulated machines" }],
    avoidedPatterns: ["Agents pushing or posting without a second confirmation", "A green check standing in for proof of the actual change", "Dashboards that list everything and recommend nothing"],
    nextIterations: ["Sharper replay of completion proof inside Review", "Pacing that learns per model rather than per provider"],
    learnings: ["The planned state of a ticket should not stand in for execution evidence.", "Most agent failures are environment problems; say why a run stopped in plain words.", "A home screen earns trust by recommending one thing, not by showing everything."],
  },
  afterlight: {
    slug: "afterlight",
    title: "Afterlight",
    subtitle: "Recover a concert history without surrendering it",
    heroImage: "/projectImages/afterlight-cover-2.webp",
    timeline: "2025 - Present",
    role: "Solo Designer & Developer",
    tools: ["React Native", "Expo", "TypeScript", "AsyncStorage"],
    liveUrl: "https://afterlight.ninetynine.digital",
    overview: "Afterlight is my concert diary on the iPhone App Store. The released version (1.2.1) already scans tickets and imports past shows from photos, Spotify hints and Setlist.fm. This case study covers the Recovery Desk I'm building on top of that: calendar scans, Gmail receipts and share targets added to the same review queue. Every source turns into a clue to review, and a clue never becomes a night you were at until you confirm it.",
    challenge: "Concert memories end up scattered across camera rolls, ticket receipts, calendar events, Wallet passes, files, setlists and half-remembered nights, and those sources deserve very different trust: a Spotify play is a hint, while a ticket plus a dated photo at the venue is strong evidence. So the real problem wasn't importing data. It was reconciling messy evidence without letting software invent that someone was there.",
    constraints: [
      "The canonical diary and recovery queue must work on-device; optional connected services cannot become the source of truth.",
      "Low-confidence evidence can suggest a night but can never auto-confirm attendance.",
      "Calendar, photo, and email access must be permission-gated, purpose-limited, and reduced to concert fields rather than retained source content.",
      "Solo build: every feature competes with finishing.",
    ],
    decisionLog: [
      {
        problem: "Each import source originally behaved like its own workflow, and some hints could move too close to diary creation.",
        decision: "Put every source behind one versioned candidate model with provenance, confidence, deduplication, dismissal, editing, and explicit confirmation.",
        tradeoff: "Every integration has to translate into the shared evidence vocabulary instead of taking a shortcut to the diary.",
        impact: "The app can add new recovery sources without weakening the trust boundary: evidence proposes, the person decides.",
      },
      {
        problem: "Music apps default to streaming-service aesthetics: gradients, glass, glow.",
        decision: "Authored a design system from gig poster modernism instead: Factory Records palette, Swiss type discipline, grain, true black.",
        tradeoff: "A strong aesthetic position will alienate some users.",
        impact: "Palette, type and grain come from gig posters and tickets rather than streaming apps.",
      },
      {
        problem: "Spring animation invites spectacle.",
        decision: "Built a small motion grammar: a handful of springs used consistently, nothing animating from scale(0), nothing over 300ms.",
        tradeoff: "Restraint reads as less impressive in a screen recording.",
        impact: "Every transition draws on the same few springs, so the same kind of change always moves the same way.",
      },
    ],
    approach: [
      {
        title: "One desk for scattered evidence",
        description:
          "Shares, uploads, calendar scans, photo clusters, Gmail receipts, Setlist.fm attendance, and Spotify hints all land in the same Recovery Desk. Provenance survives merging, so a candidate can explain why it exists.",
      },
      {
        title: "Confirmation is the write boundary",
        description:
          "Recovery candidates remain separate from confirmed concerts. People can review, correct, dismiss, or complete them; only completion calls the existing local concert-creation path.",
      },
      {
        title: "Native reach, local core",
        description:
          "iOS and Android share targets, calendar and photo access, and native Gmail OAuth reach evidence where it already lives. The canonical diary and candidate queue stay on-device, while optional network lookups enrich rather than own the record.",
      },
      {
        title: "Gig poster modernism",
        description:
          "The interface borrows from the printed history of live music (FAC blue, true black, grain textures, and Swiss type discipline) with a restrained motion grammar used to clarify state.",
      },
    ],
    outcome:
      "Ticket scanning and photo, Spotify and Setlist.fm import ship in the App Store release. Calendar scans, Gmail receipts and share targets run in development builds with regression tests around evidence parsing and confirmation, and aren't released yet.",
    proofPoints: [
      { label: "Published", value: "iPhone App Store" },
      { label: "Calendar & Gmail", value: "In development" },
      { label: "Diary writes", value: "User-confirmed only" },
      { label: "Canonical data", value: "On-device" },
    ],
    avoidedPatterns: [
      "Treating listening history, a photo cluster, or a ticket receipt as proof of attendance.",
      "Retaining Gmail message bodies or calendar content after extracting candidate fields.",
      "Making a hosted database the canonical source for a private concert diary.",
    ],
    nextIterations: [
      "Complete Google restricted-scope verification before broad Gmail recovery access.",
      "Ship the updated native targets after same-build physical-device verification.",
      "Expand the versioned archive into a plain, durable export and restore workflow.",
    ],
    learnings: [
      "Import is a trust problem before it is a parsing problem; provenance and confirmation belong in the data model.",
      "Local-first does not mean banning the network. It means connected services can enrich the product without owning its canonical record.",
      "Native extensions fail in platform-specific ways, so simulator compilation is not enough; the share handoff itself needs end-to-end exercise.",
    ],
  },
  whakapapa: {
    slug: "whakapapa",
    title: "Whakapapa",
    subtitle: "Family history software built around source material",
    heroImage: "/projectImages/whakapapa-cover-2.webp",
    timeline: "2025 - Present · in development",
    role: "Solo Designer & Developer",
    tools: ["Next.js 16", "Supabase", "Claude API", "Tesseract.js", "React Flow", "dagre", "Framer Motion"],
    liveUrl: "https://whakapapa.vercel.app",
    overview: "I'm building Whakapapa as a family history app that starts from the source material families actually have, the documents, photos and recorded stories, and turns it into structured records and a tree you can explore.",
    challenge: "Most genealogy tools are expensive, rigid and built around typing everything in by hand. I wanted capturing and reviewing sources to be the easy part, without ever asking anyone to trust raw AI output about their family.",
    constraints: [
      "Trust is fragile with family history data, so AI output must stay reviewable and reversible.",
      "Many source artifacts are low quality scans and handwritten notes.",
      "The product needed to be viable for a solo builder and affordable for families.",
    ],
    decisionLog: [
      {
        problem: "AI extraction can hallucinate relationships.",
        decision: "Added a suggestion queue with explicit human approval before writing to the tree.",
        tradeoff: "Slightly slower ingestion versus fully automatic sync.",
        impact: "Nothing an extraction suggests reaches the tree until someone approves it.",
      },
      {
        problem: "Genealogy tools often bury stories under forms.",
        decision: "Made voice capture and story context first-class alongside people and dates.",
        tradeoff: "More schema complexity and moderation edge cases.",
        impact: "A recorded story sits beside the people and dates it mentions, not in a notes field.",
      },
    ],
    approach: [
      {
        title: "Extract, then review",
        description:
          "Users scan or upload documents, OCR extracts text, and an LLM returns candidate people, dates, places, and relationships for review before anything is written to the tree.",
      },
      {
        title: "Capture stories by voice",
        description:
          "The app includes voice recording and transcription so spoken stories can sit alongside documents and photos.",
      },
      {
        title: "Keep stories on the tree",
        description:
          "React Flow and dagre power the tree view, but the product is broader than a chart. Stories, documents, and media stay attached to the people they relate to.",
      },
      {
        title: "Private by default",
        description:
          "Family records are protected with Supabase row-level security, and AI suggestions require explicit review before they can change the tree.",
      },
    ],
    outcome:
      "In development: a working prototype with document ingestion, a review queue, voice capture and a tree view. It hasn't been released.",
    proofPoints: [
      { label: "Review gate", value: "Human approval" },
      { label: "Source capture", value: "Documents + voice" },
      { label: "Data model", value: "Private family records" },
    ],
    avoidedPatterns: [
      "Auto-trusting AI inserts directly into canonical records.",
      "Forcing users into rigid, spreadsheet-like genealogy workflows.",
      "Locking export/import behind paid plans.",
    ],
    nextIterations: [
      "Confidence scoring and source-level reliability badges per extracted entity.",
      "Guided interview flows optimized for elder story capture sessions.",
    ],
    learnings: [
      "AI extraction needs a human review layer to be usable for family records.",
      "Voice capture changes the value of the product because it preserves more than text alone.",
      "Source material and context matter as much as entity extraction.",
      "Supabase and Next.js made the solo build manageable without a separate backend service.",
    ],
  },
  liner: {
    slug: "liner",
    title: "Liner",
    subtitle: "See the songs. Shape the release.",
    heroImage: "/projectImages/liner-release-demo-editor.jpg",
    timeline: "2025 - Present",
    role: "Solo Designer & Developer",
    team: "Solo",
    tools: [
      "Next.js",
      "TypeScript",
      "Custom HTML canvas",
      "Web Audio API",
      "Zustand",
      "Convex",
      "Clerk",
    ],
    liveUrl: "https://liner.ninetynine.digital",
    overview: "Liner is a visual workspace for the part of making music nobody designs for: the stretch between finishing songs and putting them out. I built it around how a record actually comes together, collecting demos, keeping references and feedback nearby, trying track orders and deciding what belongs on it. This case study covers the web app; the release board pictured is a public demo, and its notes and alternate tracks are illustrative.",
    challenge: "A record takes shape across audio files, playlists, lyric scraps, references and conversations. A folder keeps the files together but can't show how the songs relate or which decisions are still open. I wanted one shared visual space for all of it, with listening and editing close at hand.",
    constraints: [
      "Canvas selection, pan, zoom, text editing, and playback share the same workspace and need clear interaction boundaries.",
      "Local work needs its own save status; a successful metadata write must not hide a failed canvas write.",
      "Cloud sync is optional. Lossless masters stay local; eligible compressed audio can upload when cloud sync is used.",
    ],
    decisionLog: [
      {
        problem: "Songs and notes were scattered across storage and separate planning tools.",
        decision: "Keep songs, notes, references, and grouping frames on one canvas, backed by a custom HTML engine.",
        tradeoff: "Direct spatial editing requires explicit selection, drag, resize, history, and persistence behavior.",
        impact: "Arrangement and annotations can be viewed together without moving to a separate planning document.",
      },
      {
        problem: "Listening and editing have competing keyboard and selection needs.",
        decision: "Pair interactive song cards with waveform playback, a queue, and keyboard controls while retaining clear editing boundaries.",
        tradeoff: "Playback state and text input need coordination across the canvas and song panel.",
        impact: "The track order can be considered alongside notes and references while the music is playable.",
      },
      {
        problem: "A workspace can appear saved even when one browser-storage destination fails.",
        decision: "Track metadata and canvas save states independently, flush pending canvas saves when the page is hidden, and expose an export-backup action when local saving fails.",
        tradeoff: "Browser storage still has limits; an export recovery path is needed rather than a promise of permanent storage.",
        impact: "The interface can tell the person when current edits are not saved.",
      },
    ],
    approach: [
      { title: "Bring the project into view", description: "Import audio or paste references, arrange songs into frames, and keep the note that explains a decision beside the material. The custom HTML canvas supports pan, zoom, selection, and direct editing." },
      { title: "Hear the sequence while you work", description: "Song cards connect waveform extraction and playback with the working board. A playback queue and timeline view support trying an order without reducing the project to a list of filenames." },
      { title: "Keep the work recoverable", description: "Board metadata and canvas layout persist locally; audio is cached in IndexedDB. Saving is reported by destination, with an export path for failures. Optional cloud sync extends that local workflow rather than being required to start." },
    ],
    outcome:
      "A web workspace that brings song arrangement, annotation, sequencing, and playback into one interface, with explicit local-save states and an export recovery path.",
    proofPoints: [
      { label: "Platform", value: "Web app" },
      { label: "Canvas", value: "Custom HTML engine" },
      { label: "Persistence", value: "Local-first" },
    ],
    avoidedPatterns: [
      "Making an account a prerequisite for organizing a local project.",
      "Forcing every musical decision into a single linear playlist.",
      "Hiding failed canvas saves behind a successful metadata write.",
    ],
    nextIterations: [
      "A short walkthrough of a public release board, showing arrangement, annotation, and listening together.",
      "Clearer collaboration and sync states for shared music workspaces.",
    ],
    learnings: [
      "Spatial editing needs explicit boundaries between selection, text input, and playback.",
      "Local-first work needs honest failure states as well as a happy-path save indicator.",
      "The strongest demonstration is a real musical decision, with the songs and context visible.",
    ],
  },
  "vape-quit-coach": {
    slug: "vape-quit-coach",
    title: "Vape Quit Coach",
    subtitle: "An iOS app for quitting vaping",
    heroImage: "/projectImages/vqc-cover-2.webp",
    timeline: "2024 - Present",
    role: "Solo Designer & Developer",
    tools: ["React Native", "Expo", "TypeScript"],
    liveUrl: "https://apps.apple.com/nz/app/vape-quit-coach/id6754863295",
    liveLabel: "App Store",
    overview: "Vape Quit Coach is an iOS app I designed and built to help people quit vaping, built around tracking, coaching and support for the moments that matter most: cravings and setbacks.",
    challenge: "A lot of quitting apps lean on brittle streaks and punishing framing, which feels worst exactly when someone slips. I wanted something calmer that's still easy to use in a hard moment.",
    constraints: [
      "Behavior change support had to avoid shame mechanics and relapse punishment loops.",
      "Support screens needed short, readable actions for high-stress, low-attention moments.",
      "Solo development required disciplined scope and clear UX priorities.",
    ],
    decisionLog: [
      {
        problem: "Streak systems create brittle motivation and anxiety.",
        decision: "Shifted progress framing from perfect streaks to identity and trend signals.",
        tradeoff: "Less instantly gamified feedback.",
        impact: "The interface keeps reflection and support reachable after setbacks; engagement effects have not been measured.",
      },
      {
        problem: "Craving moments are noisy and emotionally charged.",
        decision: "Used calm, low-stimulus intervention screens with short actions.",
        tradeoff: "Less visual spectacle during key moments.",
        impact: "Short actions and restrained visual density are the design choice; no clinical efficacy is claimed.",
      },
    ],
    approach: [
      {
        title: "Work with triggers, not just streaks",
        description:
          "The product focuses on triggers, replacement habits, and support patterns rather than only on streak counting.",
      },
      {
        title: "Keep progress after a setback",
        description:
          "Progress is tracked in a way that still reflects forward movement after setbacks instead of resetting everything to zero.",
      },
      {
        title: "Calm screens for hard moments",
        description:
          "Intervention screens are intentionally low-stimulus so they stay usable during cravings and stress.",
      },
    ],
    outcome:
      "The app is available on the iPhone App Store with quit tracking, reflection, breathing, and online AI coaching. These tools provide practical support; they do not establish clinical efficacy or a biological recovery schedule.",
    proofPoints: [
      { label: "Availability", value: "Live on iOS" },
      { label: "Product scope", value: "Solo shipped" },
    ],
    avoidedPatterns: [
      "Punitive streak resets and public shame nudges.",
      "Engagement loops optimized for app opens rather than quit outcomes.",
      "Clinical fear-based copy during relapse-adjacent moments.",
    ],
    nextIterations: [
      "Adaptive intervention timing based on user-identified trigger windows.",
      "Deeper longitudinal insights that preserve privacy and dignity.",
    ],
    learnings: [
      "Health products need a different interaction model than productivity tools.",
      "Low-stimulus support flows matter more than high-energy motivation during cravings.",
      "Working solo meant carrying the product from interaction design through implementation.",
    ],
  },
  chlita: {
    slug: "chlita",
    title: "Ch'lita",
    subtitle: "A portfolio for i-D's Fashion Editor-at-Large",
    heroImage: "/projectImages/chlita-3.webp",
    timeline: "2024",
    role: "Designer & Developer",
    team: "Solo",
    tools: ["Next.js", "Sanity CMS", "Tailwind CSS", "Framer Motion"],
    liveUrl: "https://chlita.com",
    // githubUrl intentionally omitted
    overview: "I designed and built the portfolio for Ch'lita Collins, Fashion Editor-at-Large at i-D and a stylist whose work spans Rosalía, The Dare, Tom Guinness and Oliver Hadlee Pearch. Everything about it is in service of keeping her work in front: editorial image presentation, and a simple CMS so she can update it herself.",
    challenge: "Her images needed to be shown with real presence, without visual clutter and without layouts jumping around while they load.",
    constraints: [
      "The styling work needed to lead; the interface could not compete with image rhythm or art direction.",
      "The client needed a CMS workflow that did not require developer support for routine updates.",
      "Image-heavy pages had to stay fast enough that the portfolio still felt editorial, not sluggish.",
    ],
    decisionLog: [
      {
        problem: "Portfolio sites often over-design the frame around the work.",
        decision: "Kept the interface sparse and made image sequencing the primary design material.",
        tradeoff: "Fewer decorative brand moments in the surrounding UI.",
        impact: "The interface stays at the edges, and the image sequence carries each page.",
      },
      {
        problem: "Manual portfolio updates create a maintenance bottleneck.",
        decision: "Modeled the work in Sanity so image sets and project details can be managed independently.",
        tradeoff: "More setup work up front than hardcoded pages.",
        impact: "Image sets and project details are updated in Sanity, without a code change.",
      },
    ],
    approach: [
      {
        title: "Keep the frame quiet",
        description:
          "The interface was kept deliberately spare so the styling work remained the focus.",
      },
      {
        title: "Build around the images",
        description:
          "The image system was tuned for stable layout, responsive cropping, and good performance.",
      },
      {
        title: "Let her run it",
        description:
          "Sanity was set up so the client could manage portfolio content without developer involvement.",
      },
    ],
    outcome:
      "A stable, image-led portfolio that the client can update independently.",
    proofPoints: [
      { label: "Delivery", value: "Client shipped" },
      { label: "Content model", value: "CMS managed" },
    ],
    avoidedPatterns: [
      "Decorative transitions that make the portfolio feel slower than the work deserves.",
      "Hardcoded project pages that make every update a developer task.",
      "Over-cropped responsive images that undermine the styling context.",
    ],
    nextIterations: [
      "Richer editorial grouping for campaigns and press features.",
      "A lighter upload review flow for checking crops before publishing.",
    ],
    learnings: [
      "Most of the design work was deciding what to leave out.",
      "Understanding how she works mattered more than a list of requirements.",
      "A slow portfolio undermines the work it shows, so image performance was part of the design.",
    ],
  },
  skillscan: {
    slug: "skillscan",
    title: "SkillScan",
    subtitle: "Inspect the agent tools before they inspect your machine",
    heroImage: "/projectImages/skillscan-cover.webp",
    timeline: "2026 - Present",
    role: "Solo Designer & Developer",
    team: "Independent",
    tools: ["Next.js", "TypeScript", "Node.js", "Static Analysis", "Vercel"],
    liveUrl: "https://skillscan.ninetynine.digital",
    githubUrl: "https://github.com/maxwellyoung/skillscan",
    secondaryLinks: [
      {
        label: "npm (@maxwellyoung/skillscan)",
        href: "https://www.npmjs.com/package/@maxwellyoung/skillscan",
      },
      {
        label: "Reproducible benchmark",
        href: "https://skillscan.ninetynine.digital/benchmark",
      },
    ],
    overview: "SkillScan answers the question every agent tool should raise before you install it: what can this actually do on my machine? It's a static scanner I designed and built for agent skills, MCP servers, npm packages, VS Code extensions, repositories and pasted code. One TypeScript engine powers a public web app, a published npm CLI and a GitHub Action, and every finding comes with a severity, its location in the source, a snippet and a fix. JSON and SARIF exports let the same evidence travel into CI and code review.",
    challenge: "Agent tools sit across unusually powerful trust boundaries. A genuinely useful skill might ask for shell, filesystem, network and credential access, which is exactly what a malicious package wants too. Keyword matching drowns you in noise, and a reassuring score claims more certainty than static analysis can earn. It had to surface the dangerous combinations fast, without turning a first-pass scan into a safety badge.",
    constraints: [
      "Every public claim must be reproducible from code, tests, fixtures, or the returned scan evidence.",
      "The scanner cannot execute untrusted artifacts as part of analysis.",
      "A clear result must still communicate static analysis limits and preserve the manual-review gate.",
      "Submitted source should not become a retained application dataset; sensitive work needs a local path.",
    ],
    decisionLog: [
      {
        problem: "A model-generated verdict would be flexible but difficult to reproduce or audit.",
        decision: "Built a deterministic rule engine whose findings retain category, severity, file, line, snippet, and remediation.",
        tradeoff: "Novel attacks require new rules, and intent cannot be inferred as freely as it could be with a model.",
        impact: "A developer can inspect why a score changed and test the exact behavior locally.",
      },
      {
        problem: "Package and extension metadata alone can look benign while executable artifacts contain the actual risk.",
        decision: "Validate each fetch destination and redirect, bound downloads and decompression, and prioritize manifests and executable entrypoints before file caps. Inspect text by content rather than extension.",
        tradeoff: "Artifact limits and provider availability can make a scan partial.",
        impact: "Archive padding, disguised scripts, unsafe redirects, and decompression limits have regression coverage. Missing evidence forces review instead of a clean result.",
      },
      {
        problem: "A numeric score can accidentally read as permission to install.",
        decision: "Pair the score with Block install, Manual review, or Looks clear, plus an explicit explanation of what a clear result cannot prove.",
        tradeoff: "The interface is more cautious than scanners that optimize for a simple green badge.",
        impact: "The product keeps the human decision visible at the moment of highest confidence.",
      },
    ],
    approach: [
      {
        title: "Model capabilities, not product labels",
        description:
          "Rules focus on consequential behavior: secret access, outbound requests, shell execution, destructive commands, persistence, filesystem reach, unsafe package hooks, and CI permissions, so the same engine can inspect several artifact types.",
      },
      {
        title: "Preserve evidence through the pipeline",
        image: "/projectImages/skillscan-result.webp",
        description:
          "Repository and registry adapters normalize files into one scanner input. Findings keep their origin and the API reports partial fetches rather than silently treating missing files as clean.",
      },
      {
        title: "Tune both sides of the error",
        description:
          "Hosted CI on main passes 85 regression tests, and the committed 17-fixture benchmark blocks all 13 malicious fixtures. Benign controls check ordinary runtime names, lockfiles, and documentation; these are regression results, not a real-world detection rate.",
      },
      {
        title: "Make the cautious path the usable path",
        description:
          "The web interface accepts a URL or pasted source. The published npm CLI scans local files without uploading them, and the GitHub Action shares its exit codes and reports. Explicit exclusions are disclosed; incomplete scans exit with a distinct status even when no finding threshold is selected.",
      },
    ],
    outcome:
      "SkillScan is live at skillscan.ninetynine.digital, with @maxwellyoung/skillscan 0.2.0 published to npm and a GitHub Action tested against the public package. Hosted CI passes the regression suite, CLI packaging checks, and web build. The same deterministic engine powers each entry point, and a partial scan cannot produce a clean verdict. Static rules still miss unfamiliar patterns and do not certify an artifact as safe.",
    proofPoints: [
      { label: "Deterministic checks", value: "29" },
      { label: "Malicious fixtures", value: "13 / 13" },
      { label: "Regression tests", value: "85 / 85 on main CI" },
    ],
    avoidedPatterns: [
      "Calling a clean static result proof that an artifact is safe.",
      "Hiding evidence behind a single proprietary risk score.",
      "Executing untrusted packages in order to decide whether they are trustworthy.",
      "Sending local source to a model when deterministic analysis can run first.",
    ],
    nextIterations: [
      "Expand the real-incident corpus and measure precision beyond synthetic fixtures.",
      "Improve minified-code and transitive-dependency coverage.",
      "Evaluate shared rate limits for larger public deployments.",
    ],
    learnings: [
      "The most useful scanner output is not a score; it is a short path from suspicion to source evidence.",
      "False-positive work is part of the security model because noisy tools teach people to ignore them.",
      "Partial evidence must be a first-class result state, not a footnote.",
      "A product can be decisive about dangerous behavior while staying honest about what it cannot prove.",
    ],
  },
  "default-index": {
    slug: "default-index",
    title: "Default Index",
    subtitle: "Turn frontend taste arguments into an inspectable benchmark",
    heroImage: "/projectImages/default-index-cover.webp",
    timeline: "2026 - Present",
    role: "Solo Designer & Researcher",
    team: "Independent",
    tools: ["React", "TypeScript", "Vite", "Playwright", "Vitest"],
    liveUrl: "https://default-index.vercel.app",
    overview: "Default Index tests a claim that's everywhere right now: that AI-generated frontends all look the same. It's a technical investigation into recurring design patterns in model-generated interfaces, and into the instructions that might reduce them, built on a registered protocol, captured artifacts, rule-based detectors, stated uncertainty and blind review. The current public release is a deterministic calibration corpus: 108 artifacts that prove the measurement works end to end, deliberately not presented as findings about frontier models.",
    challenge: "\"Everything looks the same\" is easy to say and hard to prove. Without fixed briefs, preserved source, comparable rendering, explicit detectors and human review, you can't tell a model's default from the prompt, a framework convention or the reviewer's own taste. I needed design-pattern evidence people could inspect before spending money on comparing providers.",
    constraints: [
      "Fixture calibration must remain visibly separate from claims about real models or providers.",
      "Every aggregate needs a path back to source, desktop and mobile renders, detector evidence, and review state.",
      "Design-pattern detectors are proxies with uncertainty, not objective measurements of interface quality.",
      "Provider runs and their cost remain gated until the protocol and smoke tests justify them.",
    ],
    decisionLog: [
      {
        problem: "Starting with live model runs would spend compute before the analysis pipeline had been calibrated.",
        decision: "Created deterministic fixture profiles and ran every condition through the complete generation-to-analysis system first.",
        tradeoff: "The first release validates the apparatus rather than answering the headline model question.",
        impact: "Pipeline failures and misleading detectors can be corrected before expensive evidence is collected.",
      },
      {
        problem: "A pattern count without retained artifacts is impossible to challenge.",
        decision: "Keep source, responsive renders, detector evidence, uncertainty, and blind-review state behind every aggregate.",
        tradeoff: "The corpus is heavier and the interface must support drill-down as well as summary.",
        impact: "A reader can move from a chart to the exact artifact that produced it.",
      },
      {
        problem: "One interface could not serve overview, detector debugging, and artifact comparison equally well.",
        decision: "Built three complementary surfaces: Observatory for the release view, Lab for pattern analysis, and Corpus for artifact inspection.",
        tradeoff: "The product has a steeper information architecture than a single dashboard.",
        impact: "Each mode answers a distinct question without discarding the shared evidence model.",
      },
    ],
    approach: [
      {
        title: "Register the comparison",
        description:
          "Six briefs, three fixture profiles, and three instruction conditions define the calibration matrix. Stable identifiers and manifests keep conditions comparable instead of relying on hand-picked screenshots.",
      },
      {
        title: "Capture the full artifact",
        image: "/projectImages/default-index-lab.webp",
        description:
          "Each run retains source plus desktop and mobile renders. Playwright standardizes capture so responsive behavior can be inspected alongside the code that produced it.",
      },
      {
        title: "Detect patterns with uncertainty",
        description:
          "Static and visual detectors record their evidence rather than emitting unexplained labels. Ambiguous cases can enter a blind-review queue instead of being forced into a confident aggregate.",
      },
      {
        title: "Separate calibration from claims",
        description:
          "The product labels the current corpus as synthetic fixture evidence throughout the method and interface. Real provider findings remain a future, separately gated phase.",
      },
    ],
    outcome:
      "The calibration release contains 108 deterministic artifacts across six briefs, three fixture profiles, and three instruction conditions. It demonstrates the complete measurement, rendering, detection, aggregation, and review pipeline while keeping the central frontier-model question explicitly unanswered.",
    proofPoints: [
      { label: "Calibration artifacts", value: "108" },
      { label: "Registered briefs", value: "6" },
      { label: "Evidence surfaces", value: "3" },
    ],
    avoidedPatterns: [
      "Treating synthetic fixtures as evidence about current frontier models.",
      "Publishing pattern percentages without the artifacts and detector evidence behind them.",
      "Using visual taste as if it were a context-free quality metric.",
      "Spending provider compute before validating the protocol and failure modes.",
    ],
    nextIterations: [
      "Run a minimal provider smoke test only after compute and credentials are explicitly approved.",
      "Calibrate detector thresholds against blinded human review.",
      "Publish real-model comparisons as a new evidence layer, not a rewrite of the fixture release.",
    ],
    learnings: [
      "A benchmark is a product: its state labels, drill-down paths, and uncertainty language shape what readers believe.",
      "Calibration can be a meaningful release when it proves the method and refuses the headline claim.",
      "Design-pattern criticism becomes more useful when every disagreement has an artifact to inspect.",
      "Security and design research share a discipline: preserve evidence, expose limits, and keep the human judgment visible.",
    ],
  },
  dayle: {
    slug: "dayle",
    title: "Dayle Palfreyman",
    subtitle: "An artist portfolio with a full-screen gallery",
    timeline: "2025 - Present",
    role: "Solo Designer & Developer",
    tools: [
      "Next.js 15",
      "Sanity CMS",
      "Framer Motion",
      "Tailwind CSS",
      "TypeScript",
    ],
    heroImage: "/projectImages/dayle-1.webp",
    liveUrl: "https://dayle.vercel.app",
    // githubUrl intentionally omitted
    overview: "I designed and built the portfolio for installation artist Dayle Palfreyman: a full-screen gallery, simple navigation, and Sanity CMS so the site stays easy for her to run.",
    challenge: "The work needed to be shown clearly with as little interface in the way as possible, while staying simple enough for Dayle to manage herself.",
    constraints: [
      "Visual restraint was non-negotiable: the site could not compete with artworks.",
      "Client autonomy required robust CMS patterns over one-off hardcoded pages.",
      "Accessibility and performance had to hold on media-heavy routes.",
    ],
    decisionLog: [
      {
        problem: "Portfolio templates encourage UI chrome over artwork presence.",
        decision: "Adopted full-screen, vertically snapping gallery with minimal persistent chrome.",
        tradeoff: "Less conventional page structure for some users.",
        impact: "Each artwork fills the screen, and navigation stays at the edges.",
      },
      {
        problem: "Rich motion can quickly become distracting in art contexts.",
        decision: "Constrained motion vocabulary to subtle spring-driven transitions.",
        tradeoff: "Lower novelty and fewer visual flourishes.",
        impact: "Motion is limited to the move between gallery and detail.",
      },
    ],
    approach: [
      {
        title: "A full-screen gallery",
        description:
          "The homepage uses a vertically snapping gallery where each artwork fills the viewport and opens into a detail view with supporting media and metadata.",
      },
      {
        title: "Restrained motion",
        description:
          "Motion is limited to a small set of transitions between gallery and detail views, with reduced-motion support included from the start.",
      },
      {
        title: "Accessibility from the start",
        description:
          "The site includes keyboard navigation, focus management, accessible artwork metadata, and screen-reader support across the gallery flow.",
      },
      {
        title: "A CMS she can run",
        description:
          "Sanity handles artworks, exhibitions, writing, and site settings so the client can manage the site without code changes.",
      },
    ],
    outcome:
      "A media-heavy portfolio that Dayle updates herself through Sanity.",
    proofPoints: [
      { label: "Delivery", value: "Client shipped" },
      { label: "Content model", value: "Sanity CMS" },
      { label: "Access", value: "Keyboard + screen reader" },
    ],
    avoidedPatterns: [
      "Autoplay-heavy transitions that distract from images.",
      "CMS models that require developer intervention for routine updates.",
      "Accessibility retrofits after visual design lock-in.",
    ],
    nextIterations: [
      "Collection-level storytelling templates for exhibition narratives.",
      "Media compression pipeline tuning for even faster cold loads.",
    ],
    learnings: [
      "Art portfolios are mostly an exercise in restraint.",
      "Motion needs to support navigation, not compete with the work on screen.",
      "Accessibility decisions shape the structure of the product early, not late.",
      "Automated SEO and CMS setup reduce long-term maintenance for the client.",
    ],
  },
};

export function getCaseStudy(slug: string): CaseStudy | undefined {
  return caseStudies[slug];
}

export function getAllCaseStudySlugs(): string[] {
  return Object.keys(caseStudies);
}
