"use client";

import { ProjectsShowcase } from "@/components/ProjectsShowcase";
import { motion } from "framer-motion";
import { AnimatedLink } from "@/components/ui/animated-link";
import { container, item } from "@/lib/motion";
import { TrackedActionLink } from "@/components/TrackedActionLink";
import { CompanyLogoStudy } from "@/components/CompanyLogoStudy";
import { BossKeyTrigger } from "@/components/boss-key/BossKeyTrigger";

export default function Home() {
  return (
    <div className="min-h-screen text-foreground p-4 md:p-8 overflow-x-hidden">
      <main id="main-content" className="w-full max-w-2xl mx-auto">
        <motion.section
          className="flex flex-col items-start justify-center space-y-5 px-4 pt-6 pb-4 md:space-y-6 md:px-8 md:pt-10 md:pb-6"
          variants={container.hero}
          initial={false}
          animate="visible"
        >
          <motion.header className="w-full" variants={item.fadeUp}>
            <h1 className="text-3xl font-medium tracking-tight text-foreground md:text-4xl">
              Maxwell Young
            </h1>
            <p className="mt-1 max-w-xl text-lg font-light leading-snug tracking-tight text-muted-foreground md:text-xl">
              Software and design engineer across mobile, web, and backend systems.
            </p>
          </motion.header>

          <div className="leading-relaxed space-y-4">
            <motion.p
              className="max-w-xl text-foreground"
              variants={item.fadeUp}
            >
              Software and design engineer moving to New York (J-1 eligible).
              Built{" "}
              <AnimatedLink href="/case-study/silk">Silk</AnimatedLink>&apos;s
              iOS and Android apps from scratch alongside web, API, and
              PostgreSQL performance work, and build clinical research software
              at the University of Auckland. Upstream contributor to{" "}
              <AnimatedLink href="#open-source">T3 Code</AnimatedLink> (15
              merged PRs), builder of{" "}
              <AnimatedLink href="/case-study/margin">Margin</AnimatedLink> and{" "}
              <AnimatedLink href="/case-study/skillscan">SkillScan</AnimatedLink>
              , and writer on{" "}
              <AnimatedLink
                href="https://agent-notes-nine.vercel.app"
                external
              >
                building with agents
              </AnimatedLink>
              .
            </motion.p>

            <motion.nav
              className="flex flex-wrap items-center gap-x-5 gap-y-0 text-sm text-muted-foreground"
              variants={item.fadeUp}
              aria-label="Primary navigation"
            >
              <AnimatedLink href="/case-study/silk" className="inline-flex min-h-11 items-center text-foreground underline decoration-muted-foreground/40 underline-offset-4 hover:decoration-foreground">Silk case study</AnimatedLink>
              <AnimatedLink href="/resume" className="inline-flex min-h-11 items-center text-muted-foreground hover:text-foreground">Resume</AnimatedLink>
              <AnimatedLink href="/craft" className="hit-x inline-flex min-h-11 items-center text-muted-foreground hover:text-foreground">Craft</AnimatedLink>
              <AnimatedLink href="#projects" className="hit-x inline-flex min-h-11 items-center text-muted-foreground hover:text-foreground">Work</AnimatedLink>
              <AnimatedLink href="#open-source" className="inline-flex min-h-11 items-center text-muted-foreground hover:text-foreground">Open source</AnimatedLink>
              <AnimatedLink href="https://github.com/maxwellyoung" external className="inline-flex min-h-11 items-center text-muted-foreground hover:text-foreground">GitHub</AnimatedLink>
              <AnimatedLink href="/contact" className="inline-flex min-h-11 items-center text-muted-foreground hover:text-foreground">Contact</AnimatedLink>
            </motion.nav>
          </div>
        </motion.section>

        <section id="projects">
          <ProjectsShowcase embedded />
        </section>

        <CompanyLogoStudy className="mt-6 mb-4 border-b-0 pb-2 px-4 md:px-8" />

        <footer className="mt-6 border-t border-[hsl(var(--border))] pt-6 pb-4">
          <div className="flex flex-col gap-1 px-4 md:px-8">
            <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-5 gap-y-0">
              <AnimatedLink href="/about" className="hit-x inline-flex min-h-11 items-center text-sm text-muted-foreground hover:text-foreground">
                About
              </AnimatedLink>
              <AnimatedLink href="/craft" className="hit-x inline-flex min-h-11 items-center text-sm text-muted-foreground hover:text-foreground">
                Craft
              </AnimatedLink>
              <AnimatedLink href="/apps" className="hit-x inline-flex min-h-11 items-center text-sm text-muted-foreground hover:text-foreground">
                Apps
              </AnimatedLink>
              <AnimatedLink href="/os" className="inline-flex min-h-11 items-center text-sm text-muted-foreground hover:text-foreground">
                Maxwell OS
              </AnimatedLink>
              <AnimatedLink href="https://maxwell.silk.cx/" external className="hit-x inline-flex min-h-11 items-center text-sm text-muted-foreground hover:text-foreground">
                Silk
              </AnimatedLink>
              <AnimatedLink href="https://2026.maxwellyoung.info" external className="inline-flex min-h-11 items-center text-sm text-muted-foreground hover:text-foreground">
                2026 Ledger
              </AnimatedLink>
              <AnimatedLink href="/contact" className="inline-flex min-h-11 items-center text-sm text-muted-foreground hover:text-foreground">
                Contact
              </AnimatedLink>
              <AnimatedLink href="/privacy" className="inline-flex min-h-11 items-center text-sm text-muted-foreground hover:text-foreground">
                Privacy
              </AnimatedLink>
              <AnimatedLink href="https://x.com/ninetyninedigi" external className="inline-flex min-h-11 min-w-11 items-center text-sm text-muted-foreground hover:text-foreground">
                X
              </AnimatedLink>
            </nav>
            <div className="flex items-center justify-between gap-4">
              <p className="whitespace-nowrap text-sm text-muted-foreground">
                <TrackedActionLink
                  href="https://www.ninetynine.digital?utm_source=dev.maxwellyoung.info&utm_medium=referral&utm_campaign=ecosystem_footer"
                  external
                  eventName="ninetynine_outbound_clicked"
                  eventProps={{ placement: "home_footer", source: "devfolio" }}
                  className="relative inline-flex min-h-11 items-center text-muted-foreground transition-colors duration-150 underline decoration-muted-foreground/30 underline-offset-4 hover:text-foreground hover:decoration-accent/60"
                >
                  ninetynine.digital
                </TrackedActionLink>
                {" - "}independent studio
              </p>
              <div className="hidden sm:block">
                <BossKeyTrigger />
              </div>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
