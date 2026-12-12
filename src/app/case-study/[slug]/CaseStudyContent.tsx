"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ExternalLink, Github, Calendar } from "lucide-react";
import { AnimatedLink } from "@/components/ui/animated-link";
import { BackLink } from "@/components/BackLink";
import { ProjectMedia } from "@/components/ProjectMedia";
import { type CaseStudy } from "@/lib/caseStudies";
import { nextCaseStudy, relatedCaseStudies } from "@/lib/caseStudyOrder";
import { rankedProjects } from "@/lib/projects";
import { spring } from "@/lib/motion";
import { SiteFooter } from "@/components/SiteFooter";
import { useEffect } from "react";
import { capture } from "@/lib/analytics";
import { TrackedActionLink } from "@/components/TrackedActionLink";

interface CaseStudyContentProps {
  slug: string;
  study: CaseStudy | undefined;
}

export function CaseStudyContent({ slug, study }: CaseStudyContentProps) {
  useEffect(() => {
    if (!study) return;
    capture("case_study_viewed", {
      slug: study.slug,
      title: study.title,
      role: study.role,
    });
  }, [study]);

  if (!study) {
    // Return a placeholder for projects without full case studies
    return (
      <main id="main-content" className="min-h-screen px-6 py-24 max-w-3xl mx-auto">
        <Link
          href="/#projects"
          className="mb-12 inline-flex min-h-11 items-center gap-2 rounded-sm text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to projects
        </Link>

        <div className="text-center py-24">
          <h1 className="text-2xl font-medium mb-4">Case Study Coming Soon</h1>
          <p className="text-muted-foreground mb-8">
            This project&apos;s detailed case study is being written.
          </p>
          <AnimatedLink href="/#projects">View all projects</AnimatedLink>
        </div>
      </main>
    );
  }

  const hasHeroImage = Boolean(study.heroImage);
  const matchingProject = rankedProjects.find(
    (project) => project.caseStudySlug === study.slug || project.slug === study.slug,
  );
  const useDeviceHeroStage = matchingProject?.cover?.variant === "device";
  const next = nextCaseStudy(slug);

  return (
    <main id="main-content" className="min-h-screen">
      {/* Hero */}
      <section className="relative pt-12 pb-12 sm:pt-16 md:pb-16">
        {/* CSS entrances, so the hero is visible without JS and honours reduced motion. */}
        <div className="mx-auto max-w-3xl px-6 animate-in fade-in slide-in-from-bottom-5 duration-500 ease-brand">
          <BackLink href="/#projects" label="Back to projects" className="mb-8" />

          <div className="min-w-0">
              <h1 className="text-3xl font-medium tracking-tight sm:text-4xl md:text-5xl">
                {study.title}
              </h1>
              <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground md:text-xl">
                {study.subtitle}
              </p>
              {study.credits && (
                <div className="mt-4 border-l border-border/60 pl-3 text-sm leading-relaxed text-muted-foreground">
                  <p>{study.credits.text}</p>
                  <div className="flex flex-wrap gap-x-4">
                    {study.credits.links.map(link => (
                      <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">{link.label}</a>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-muted-foreground">
                <div className="flex min-h-11 items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  {study.timeline}
                </div>
                {study.liveUrl && (
                  <a
                    href={study.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      capture("case_study_outbound_clicked", {
                        slug: study.slug,
                        target: "live_site",
                      })
                    }
                    className="inline-flex min-h-11 items-center gap-2 rounded-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
                  >
                    <ExternalLink className="w-4 h-4" />
                    {study.liveLabel ?? "Live site"}
                  </a>
                )}
                {study.githubUrl && (
                  <a
                    href={study.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      capture("case_study_outbound_clicked", {
                        slug: study.slug,
                        target: "source_code",
                      })
                    }
                    className="inline-flex min-h-11 items-center gap-2 rounded-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
                  >
                    <Github className="w-4 h-4" />
                    Source
                  </a>
                )}
                {study.secondaryLinks?.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      capture("case_study_outbound_clicked", {
                        slug: study.slug,
                        target: item.label,
                      })
                    }
                    className="inline-flex min-h-11 items-center gap-2 rounded-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
                  >
                    <ExternalLink className="w-4 h-4" />
                    {item.label}
                  </a>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap gap-1.5">
                {study.tools.map((tool) => (
                  <span
                    key={tool}
                    className="rounded-sm border border-border/60 bg-[hsl(var(--muted))]/35 px-2.5 py-1 text-xs text-muted-foreground"
                  >
                    {tool}
                  </span>
                ))}
              </div>

              <div className={`mt-6 grid overflow-hidden rounded-sm border border-[hsl(var(--border))] ${study.team ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
                <div className="bg-[hsl(var(--card))]/40 p-3 sm:border-r sm:border-[hsl(var(--border))]">
                  <p className="mb-1 text-xs uppercase tracking-wider text-muted-foreground">
                    Ownership
                  </p>
                  <p className="text-sm text-foreground">{study.role}</p>
                </div>
                {study.team ? (
                  <div className="border-t border-[hsl(var(--border))] bg-[hsl(var(--card))]/40 p-3 sm:border-t-0 sm:border-r">
                    <p className="mb-1 text-xs uppercase tracking-wider text-muted-foreground">
                      Team
                    </p>
                    <p className="text-sm text-foreground">
                      {study.team}
                    </p>
                  </div>
                ) : null}
                <div className="border-t border-[hsl(var(--border))] bg-[hsl(var(--card))]/40 p-3 sm:border-t-0">
                  <p className="mb-1 text-xs uppercase tracking-wider text-muted-foreground">
                    Key fact
                  </p>
                  {study.proofPoints?.[0] ? (
                    <p className="text-sm text-foreground">
                      <span className="text-muted-foreground">{study.proofPoints[0].label}: </span>
                      {study.proofPoints[0].value}
                    </p>
                  ) : (
                    <p className="line-clamp-2 text-sm text-foreground">{study.outcome}</p>
                  )}
                </div>
              </div>
          </div>

          {hasHeroImage && study.heroImage && (
            <div
              className="animate-in fade-in zoom-in-[0.985] duration-500 ease-brand relative mt-8 aspect-[16/10] sm:aspect-video overflow-hidden rounded-md border border-[hsl(var(--border))] bg-[hsl(var(--muted))] dark:border-white/15"
            >
              {useDeviceHeroStage && matchingProject ? (
                <ProjectMedia
                  project={matchingProject}
                  variant="detail"
                  sizes="(max-width: 768px) 100vw, 720px"
                  priority
                />
              ) : (
                <Image
                  src={study.heroImage}
                  alt={study.title}
                  fill
                  className="object-contain"
                  sizes="(max-width: 768px) 100vw, 720px"
                  quality={80}
                  priority
                />
              )}
            </div>
          )}
        </div>
      </section>

      {/* Content */}
      <section className="px-6 max-w-3xl mx-auto space-y-16 pb-12 sm:pb-16">
        {/* Overview */}
        <motion.div
          initial={false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={spring.gentle}
        >
          <h2 className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-4">
            Overview
          </h2>
          <p className="text-lg leading-relaxed">{study.overview}</p>
        </motion.div>

        {/* Challenge */}
        <motion.div
          initial={false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={spring.gentle}
        >
          <h2 className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-4">
            The Challenge
          </h2>
          <p className="text-lg leading-relaxed">{study.challenge}</p>
        </motion.div>

        {/* Constraints */}
        {study.constraints && study.constraints.length > 0 && (
          <motion.div
            initial={false}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={spring.gentle}
          >
            <h2 className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-4">
              Constraints
            </h2>
            <ul className="space-y-3">
              {study.constraints.map((constraint, i) => (
                <li key={i} className="flex gap-3 text-muted-foreground">
                  <span className="text-accent">•</span>
                  <span>{constraint}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        )}

        {/* Decision log */}
        {study.decisionLog && study.decisionLog.length > 0 && (
          <motion.div
            initial={false}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={spring.gentle}
          >
            <h2 className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-8">
              How it works
            </h2>
            <div className="space-y-6">
              {study.decisionLog.map((entry, i) => (
                <div
                  key={i}
                  data-decision-card
                  className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))]/40 p-4"
                >
                  <p className="text-xs uppercase tracking-wider text-muted-foreground mb-2">
                    Problem
                  </p>
                  <p className="text-foreground mb-4">{entry.problem}</p>
                  <p className="text-xs uppercase tracking-wider text-muted-foreground mb-2">
                    Decision
                  </p>
                  <p className="text-foreground mb-4">{entry.decision}</p>
                  <p className="text-xs uppercase tracking-wider text-muted-foreground mb-2">
                    Tradeoff
                  </p>
                  <p className="text-muted-foreground">{entry.tradeoff}</p>
                  {entry.impact && (
                    <>
                      <p className="text-xs uppercase tracking-wider text-muted-foreground mt-4 mb-2">
                        Impact
                      </p>
                      <p className="text-muted-foreground">{entry.impact}</p>
                    </>
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Approach */}
        <motion.div
          initial={false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={spring.gentle}
        >
          <h2 className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-8">
            Approach
          </h2>
          <div className="space-y-12">
            {study.approach.map((step, i) => (
              // A step with a normal image splits into two columns. Text alone keeps the full measure,
              // and a very wide image (a toolbar, a strip) sits full width under its text.
              <div key={i} className={step.image ? `grid gap-6 ${(step.imageRatio ?? 0) > 2 ? "" : "md:grid-cols-2"}` : ""}>
                <div>
                  <h3 className="text-lg font-medium mb-2">
                    {i + 1}. {step.title}
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {step.description}
                  </p>
                </div>
                {step.image && (
                  // Desktop screenshots shrink a lot in this column, so each opens at full size.
                  // Portrait mobile screenshots render in a dark device stage instead of grey 16:9 letterboxing.
                  (step.imageRatio ?? 1) < 0.75 ? (
                    <a
                      href={step.image}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${step.title}: open full-size image`}
                      className="flex cursor-zoom-in items-center justify-center rounded-md border border-[hsl(var(--border))] bg-slate-950 p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 dark:border-white/15"
                    >
                      <div
                        className="relative h-80 w-auto overflow-hidden rounded-[1.15rem] border border-white/15 bg-black shadow-lg"
                        style={{ aspectRatio: step.imageRatio }}
                      >
                        <Image
                          src={step.image}
                          alt={step.title}
                          fill
                          className="object-cover"
                          sizes="200px"
                        />
                      </div>
                    </a>
                  ) : (
                    <a
                      href={step.image}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${step.title}: open full-size image`}
                      className={`relative block cursor-zoom-in rounded-lg overflow-hidden border border-[hsl(var(--border))] bg-[hsl(var(--muted))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 dark:border-white/15 ${step.imageRatio ? "" : "aspect-video"}`}
                      style={step.imageRatio ? { aspectRatio: step.imageRatio } : undefined}
                    >
                      <Image
                        src={step.image}
                        alt={step.title}
                        fill
                        className="object-contain"
                        sizes={(step.imageRatio ?? 0) > 2 ? "(max-width: 768px) 100vw, 720px" : "(max-width: 768px) 100vw, 50vw"}
                      />
                    </a>
                  )
                )}
              </div>
            ))}
          </div>
        </motion.div>

        {/* Outcome */}
        <motion.div
          initial={false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={spring.gentle}
        >
          <h2 className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-4">
            Outcome
          </h2>
          <p className="text-lg leading-relaxed mb-8">{study.outcome}</p>

          {study.proofPoints && (
            <>
              <h3 className="mb-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                At a glance
              </h3>
              <div className={`grid gap-3 sm:gap-4 ${study.proofPoints.length % 2 === 0 ? "sm:grid-cols-2" : "sm:grid-cols-3"}`}>
                {study.proofPoints.map((point, _, points) => (
                  <div
                    key={point.label}
                    className="p-4 rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))]/50 text-center"
                  >
                    {/* One treatment per set: large figures only when every value is short. */}
                    <p className={points.every((p) => p.value.length <= 8) ? "text-2xl font-medium text-accent" : "text-base font-medium text-foreground"}>
                      {point.value}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {point.label}
                    </p>
                  </div>
                ))}
              </div>
            </>
          )}
        </motion.div>

        {/* Learnings */}
        <motion.div
          initial={false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={spring.gentle}
        >
          <h2 className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-4">
            Learnings
          </h2>
          <ul className="space-y-3">
            {study.learnings.map((learning, i) => (
              <li key={i} className="flex gap-3 text-muted-foreground">
                <span className="text-accent">→</span>
                <span>{learning}</span>
              </li>
            ))}
          </ul>
        </motion.div>

        {/* Anti-patterns avoided */}
        {study.avoidedPatterns && study.avoidedPatterns.length > 0 && (
          <motion.div
            initial={false}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={spring.gentle}
          >
            <h2 className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-4">
              Anti-patterns avoided
            </h2>
            <ul className="space-y-3">
              {study.avoidedPatterns.map((pattern, i) => (
                <li key={i} className="flex gap-3 text-muted-foreground">
                  <span className="text-accent">×</span>
                  <span>{pattern}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        )}

        {/* Next iterations */}
        {study.nextIterations && study.nextIterations.length > 0 && (
          <motion.div
            initial={false}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={spring.gentle}
          >
            <h2 className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-4">
              Next iterations
            </h2>
            <ul className="space-y-3">
              {study.nextIterations.map((item, i) => (
                <li key={i} className="flex gap-3 text-muted-foreground">
                  <span className="text-accent">→</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        )}

        <motion.div
          initial={false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={spring.gentle}
          className="rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))]/40 p-6"
        >
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
            Get in touch
          </p>
          <h2 className="text-xl font-medium mb-5">
            Want to talk about similar work?
          </h2>
          <div className="flex flex-wrap items-center gap-4">
            <TrackedActionLink
              href="/contact"
              eventName="case_study_cta_clicked"
              eventProps={{ slug: study.slug, target: "contact" }}
              className="inline-flex min-h-11 items-center rounded-md bg-foreground px-4 py-2 text-sm text-background transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
            >
              Contact
            </TrackedActionLink>
          </div>
        </motion.div>

        {/* Next project */}
        {next && (
          <motion.div
            initial={false}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={spring.gentle}
            className="pt-12 border-t border-[hsl(var(--border))]"
          >
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">
              Next project
            </p>
            <Link
              href={`/case-study/${next.slug}`}
              className="group inline-flex min-h-11 items-center gap-2 text-lg font-medium hover:text-accent transition-colors rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
            >
              {next.title}
              <ArrowLeft className="w-4 h-4 rotate-180 motion-safe:group-hover:translate-x-1 transition-transform" />
            </Link>
          </motion.div>
        )}

        {/* More case studies */}
        <motion.div
          initial={false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={spring.gentle}
          className="pt-8 border-t border-[hsl(var(--border))]"
        >
          <p className="text-xs text-muted-foreground uppercase tracking-wider mb-4">
            More case studies
          </p>
          <ul className="space-y-2">
            {relatedCaseStudies(slug).map((cs) => (
                <li key={cs.slug}>
                  <Link
                    href={`/case-study/${cs.slug}`}
                    className="group flex min-h-11 items-center justify-between gap-4 text-sm text-muted-foreground hover:text-foreground transition-colors rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
                  >
                    <span>{cs.title}</span>
                    <span className="text-xs text-muted-foreground">{cs.role}</span>
                  </Link>
                </li>
              ))}
          </ul>
          <div className="mt-4">
            <Link
              href="/#projects"
              className="inline-flex min-h-11 items-center text-sm text-muted-foreground hover:text-accent transition-colors rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
            >
              View all projects
            </Link>
          </div>
        </motion.div>

        <SiteFooter />
      </section>
    </main>
  );
}
