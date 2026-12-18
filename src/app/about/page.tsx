import { Metadata } from "next";
import Image from "next/image";
import { BackLink } from "@/components/BackLink";
import { SiteFooter } from "@/components/SiteFooter";
import { AnimatedLink } from "@/components/ui/animated-link";
import { resumeData } from "@/lib/resumeData";

export const metadata: Metadata = {
  title: "About",
  description:
    "Software and design engineer moving to New York (J-1 eligible), working across mobile, web, APIs, background workers, and clinical research software.",
  openGraph: {
    title: "About | Maxwell Young",
    description:
      "Software and design engineer moving to New York (J-1 eligible), working across mobile, web, APIs, background workers, and clinical research software.",
    images: [
      {
        url: "/meta.png",
        width: 1200,
        height: 630,
        alt: "Maxwell Young - Software Engineer",
      },
    ],
  },
  alternates: {
    canonical: "https://dev.maxwellyoung.info/about",
  },
};

export default function AboutPage() {
  return (
    <main id="main-content" className="min-h-screen bg-background text-foreground">
      <div className="max-w-2xl mx-auto px-6 py-12 sm:py-16 space-y-12">
        <header>
          <BackLink href="/" label="Back" />
          <div className="mt-8 flex items-end justify-between gap-6">
            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
                Auckland / New York
              </p>
              <h1 className="text-3xl font-medium">About</h1>
            </div>
            <Image
              src="/profile_work.webp"
              alt="Maxwell Young"
              width={112}
              height={112}
              sizes="112px"
              priority
              className="h-24 w-24 flex-shrink-0 rounded-sm object-cover ring-1 ring-inset ring-border sm:h-28 sm:w-28"
            />
          </div>
        </header>

        <section className="space-y-4 leading-relaxed text-muted-foreground">
          <p>
            I&apos;m Maxwell Young, a software and design engineer moving from
            Auckland to New York (J-1 Work USA eligible via third-party sponsor,
            no H-1B lottery). At{" "}
            <AnimatedLink href="/case-study/silk">Silk</AnimatedLink>
            , a New York visual-media social platform, I built the React Native
            app from scratch through its iOS App Store and Google Play launches
            and shipped across its React Router web client, Hono/PostgreSQL API,
            Redis rate limiting, BullMQ workers, Docker/Fly.io deploys, and CI
            test infrastructure.
          </p>

          <p>
            Alongside Silk, I build clinical data-provenance and research
            software at the University of Auckland, contribute upstream to{" "}
            <AnimatedLink href="https://github.com/pingdotgg/t3code/pulls?q=is%3Apr+is%3Amerged+author%3Amaxwellyoung" external>T3 Code</AnimatedLink>{" "}
            (15 merged PRs), and build local-first developer tools like{" "}
            <AnimatedLink href="/case-study/margin">Margin</AnimatedLink> and{" "}
            <AnimatedLink href="https://github.com/maxwellyoung/skillscan" external>SkillScan</AnimatedLink>.
            I also ship independent iOS apps through{" "}
            <AnimatedLink href="https://www.ninetynine.digital" external>ninetynine.digital</AnimatedLink>{" "}
            and release music as{" "}
            <AnimatedLink href="https://www.maxwellyoung.info" external>Maxwell Young</AnimatedLink>.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-medium">How I work</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            I build in small, verifiable steps: clear invariants, explicit
            failure modes, and boundary tests against real databases and real
            devices so we know a change held up. I&apos;d rather ship a narrow
            system whose behavior is proven than a broad demo that guesses.
          </p>
          <p className="text-sm leading-relaxed text-muted-foreground">
            I also wrote up how I run coding agents with blind multi-model
            review, real-device verification, and structural CI guards in{" "}
            <AnimatedLink href="https://agent-notes-nine.vercel.app" external>
              building with agents
            </AnimatedLink>
            . The strongest product examples are in{" "}
            <AnimatedLink href="/#projects">selected work</AnimatedLink>,{" "}
            <AnimatedLink href="/craft">craft</AnimatedLink>, and the{" "}
            <AnimatedLink href="/resume">resume</AnimatedLink>.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-medium">Experience</h2>
          <ul className="space-y-3 text-sm text-muted-foreground">
            <li>
              <span className="text-foreground font-medium">
                Software Engineer (Mobile, Web &amp; API)
              </span>{" "}
              at Silk (Sep 2025 - Dec 2026; contract across iOS App Store and
              Google Play app, React Router web, Hono/PostgreSQL API, Redis,
              BullMQ workers, and CI)
            </li>
            <li>
              <span className="text-foreground font-medium">
                Software Research Assistant (Part-Time)
              </span>{" "}
              at University of Auckland (Apr 2026 - Present; clinical research
              software including Rx-Opt and MRB-QoL 2.0)
            </li>
            <li>
              <span className="text-foreground font-medium">
                Software Research Assistant (Part-Time)
              </span>{" "}
              at Auckland University of Technology (Nov 2025 - Jan 2026;
              sleep-session mobile research tooling)
            </li>
            <li>
              <span className="text-foreground font-medium">
                Data Intelligence UI Developer
              </span>{" "}
              at Spark New Zealand (Nov 2022 - Apr 2023; React and Next.js
              internal analytics dashboards)
            </li>
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-medium">Education</h2>
          <ul className="space-y-3 text-sm text-muted-foreground">
            {resumeData.education.map((item) => (
              <li key={`${item.institution}-${item.degree}`}>
                <span className="text-foreground font-medium">
                  {item.degree}
                </span>{" "}
                - {item.institution} ({item.date})
              </li>
            ))}
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-medium">Contact</h2>
          <p className="text-sm">
            <AnimatedLink href="mailto:maxwell@ninetynine.digital" external className="inline-flex min-h-11 items-center">
              maxwell@ninetynine.digital
            </AnimatedLink>
          </p>
          <div className="flex gap-4 text-sm">
            <AnimatedLink href="https://github.com/maxwellyoung" external className="inline-flex min-h-11 items-center">
              GitHub
            </AnimatedLink>
            <AnimatedLink href="https://www.linkedin.com/in/maxwell-young-a55032125/" external className="inline-flex min-h-11 items-center">
              LinkedIn
            </AnimatedLink>
            <AnimatedLink href="https://maxwell.silk.cx/" external className="hit-x inline-flex min-h-11 items-center">
              Silk
            </AnimatedLink>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-medium">Explore</h2>
          <div className="flex flex-wrap gap-4 text-sm">
            <AnimatedLink href="/#projects" className="inline-flex min-h-11 items-center">Projects</AnimatedLink>
            <AnimatedLink href="/resume" className="inline-flex min-h-11 items-center">Resume</AnimatedLink>
            <AnimatedLink href="/apps" className="hit-x inline-flex min-h-11 items-center">Apps</AnimatedLink>
          </div>
        </section>

        <SiteFooter />
      </div>
    </main>
  );
}
