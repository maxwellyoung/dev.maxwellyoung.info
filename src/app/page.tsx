"use client";

import { ProjectsShowcase } from "@/components/ProjectsShowcase";
import { motion } from "framer-motion";
import { AnimatedLink } from "@/components/ui/animated-link";
import { CurrentlyInto } from "@/components/CurrentlyInto";
import { container, item } from "@/lib/motion";
import { TrackedActionLink } from "@/components/TrackedActionLink";
import { CompanyLogoStudy } from "@/components/CompanyLogoStudy";
import { BossKeyTrigger } from "@/components/boss-key/BossKeyTrigger";

export default function Home() {
  return (
    <div className="min-h-screen text-foreground p-4 md:p-8 overflow-x-hidden">
      <main id="main-content" className="w-full max-w-2xl mx-auto overflow-x-hidden">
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
              Software engineer across mobile, web, and backend systems.
            </p>
          </motion.header>

          <div className="leading-relaxed space-y-4">
            <motion.p
              className="max-w-xl text-foreground"
              variants={item.fadeUp}
            >
              I build production software across mobile, web, APIs, and
              background workers, focused on reliability and data correctness. At{" "}
              <AnimatedLink href="https://www.silk.cx" external>Silk</AnimatedLink>{" "}
              I built the React Native app through iOS App Store and Google Play
              launches, and ship across its React Router web client,
              Next.js/PostgreSQL API (Redis rate limiting, idempotent chat sends,
              query embedding coalescing), BullMQ workers, and Docker/Fly.io
              deploys. I also build clinical provenance tools at the University
              of Auckland, contribute upstream to{" "}
              <AnimatedLink href="#open-source">T3 Code</AnimatedLink>{" "}
              (15 merged PRs), and build local-first tools like Margin and
              SkillScan.
            </motion.p>

            <motion.nav
              className="flex flex-wrap items-center gap-x-5 gap-y-0 text-sm text-muted-foreground"
              variants={item.fadeUp}
              aria-label="Primary navigation"
            >
              <AnimatedLink href="#projects" className="inline-flex min-h-11 items-center text-muted-foreground hover:text-foreground">Work</AnimatedLink>
              <AnimatedLink href="#open-source" className="inline-flex min-h-11 items-center text-muted-foreground hover:text-foreground">Open source</AnimatedLink>
              <AnimatedLink href="/resume" className="inline-flex min-h-11 items-center text-muted-foreground hover:text-foreground">Resume</AnimatedLink>
              <AnimatedLink href="https://github.com/maxwellyoung" external className="inline-flex min-h-11 items-center text-muted-foreground hover:text-foreground">GitHub</AnimatedLink>
              <AnimatedLink href="/contact" className="inline-flex min-h-11 items-center text-muted-foreground hover:text-foreground">Contact</AnimatedLink>
            </motion.nav>
          </div>
        </motion.section>

        <section id="projects">
          <ProjectsShowcase embedded />
        </section>

        <CompanyLogoStudy className="mt-6 mb-10 px-4 md:px-8" />

        <footer className="mt-12 border-t border-[hsl(var(--border))] pt-8">
          <div className="mb-8">
            <CurrentlyInto />
          </div>

          <div className="flex flex-col gap-4 border-t border-border/50 px-4 pt-5 sm:flex-row sm:items-center sm:justify-between md:px-8">
            <p className="text-sm text-muted-foreground">
              <TrackedActionLink
                href="https://www.ninetynine.digital?utm_source=dev.maxwellyoung.info&utm_medium=referral&utm_campaign=ecosystem_footer"
                external
                eventName="ninetynine_outbound_clicked"
                eventProps={{ placement: "home_footer", source: "devfolio" }}
                className="relative inline-block text-muted-foreground transition-colors duration-150 underline decoration-muted-foreground/30 underline-offset-2 hover:text-foreground hover:decoration-accent/60"
              >
                ninetynine.digital
              </TrackedActionLink>
              {" - "}independent studio
            </p>
            {/* -mx-2 cancels the links' own padding so their text sits on the page's text edge. */}
            <div className="-mx-2 flex flex-wrap items-center gap-1">
              <BossKeyTrigger />
              <AnimatedLink href="/apps" className="inline-flex min-h-11 items-center rounded-sm px-2 text-sm text-muted-foreground hover:bg-muted/30 hover:text-foreground">
                Apps
              </AnimatedLink>
              <AnimatedLink href="/os" className="inline-flex min-h-11 items-center rounded-sm px-2 text-sm text-muted-foreground hover:bg-muted/30 hover:text-foreground">
                Maxwell OS
              </AnimatedLink>
              <AnimatedLink href="https://maxwell.silk.cx/" external className="inline-flex min-h-11 items-center rounded-sm px-2 text-sm text-muted-foreground hover:bg-muted/30 hover:text-foreground">
                Silk
              </AnimatedLink>
              <AnimatedLink href="https://x.com/ninetyninedigi" external className="inline-flex min-h-11 items-center rounded-sm px-2 text-sm text-muted-foreground hover:bg-muted/30 hover:text-foreground">
                X
              </AnimatedLink>
              <AnimatedLink href="/contact" className="inline-flex min-h-11 items-center rounded-sm px-2 text-sm text-muted-foreground hover:bg-muted/30 hover:text-foreground">
                Contact
              </AnimatedLink>
              <AnimatedLink href="/privacy" className="inline-flex min-h-11 items-center rounded-sm px-2 text-sm text-muted-foreground hover:bg-muted/30 hover:text-foreground">
                Privacy
              </AnimatedLink>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
