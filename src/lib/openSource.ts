export interface OpenSourceContribution {
  project: string;
  repository: string;
  role: string;
  date: string;
  href: string;
  eyebrow: string;
  title: string;
  summary: string;
  resumeSummary: string;
  proof: string[];
  stack: string[];
  highlightedPrs: { label: string; number: number; href: string }[];
}

export const openSourceContributions: OpenSourceContribution[] = [
  {
    project: "T3 Code",
    repository: "pingdotgg/t3code",
    role: "Contributor",
    date: "Jul - Nov 2026",
    href: "https://github.com/pingdotgg/t3code/pulls?q=is%3Apr+is%3Amerged+author%3Amaxwellyoung",
    eyebrow: "T3 Code · coding-agent interface · upstream contributor",
    title:
      "15 merged upstream PRs across server security, provider lifecycle, secret handling, and client reliability.",
    summary:
      "T3 Code is an open-source interface for running Codex, Claude, Cursor, and other coding agents. Merged upstream fixes include Plan mode write gating in Auto and Full access (#17963), preserving inline provider secrets on redacted saves (#10054), disabling executable capabilities in Claude metadata generation (#4169), releasing retired provider scopes (#24777), and retaining PR links across reconnects (#17365). Every change ships with regression tests.",
    resumeSummary:
      "Merged 15 upstream fixes across server, web, and mobile: Plan mode write approvals (#17963), redacted provider secret preservation (#10054), executable capability hardening (#4169), and retired provider scope cleanup (#24777), each with regression tests.",
    proof: ["15 merged PRs", "Server, web, and mobile fixes", "Regression coverage"],
    stack: ["TypeScript", "Effect", "React", "Vitest", "Playwright"],
    highlightedPrs: [
      {
        label: "Plan mode write gate (#17963)",
        number: 17963,
        href: "https://github.com/pingdotgg/t3code/pull/17963",
      },
      {
        label: "Redacted secret saves (#10054)",
        number: 10054,
        href: "https://github.com/pingdotgg/t3code/pull/10054",
      },
      {
        label: "Provider scope cleanup (#24777)",
        number: 24777,
        href: "https://github.com/pingdotgg/t3code/pull/24777",
      },
      {
        label: "Metadata capability hardening (#4169)",
        number: 4169,
        href: "https://github.com/pingdotgg/t3code/pull/4169",
      },
    ],
  },
];
