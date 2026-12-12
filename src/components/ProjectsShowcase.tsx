"use client";

import Link from "next/link";
import React, { useRef, useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import * as VisuallyHidden from "@radix-ui/react-visually-hidden";
import { AnimatePresence, motion, useReducedMotion, type AnimationDefinition } from "framer-motion";
import Carousel from "@/components/Carousel";
import {
  Project,
  homepageApps,
  selectedWorkProjects,
  rankedProjects,
  supportingProjects,
} from "@/lib/projects";
import { OpenSourceProof } from "@/components/OpenSourceProof";
import { appStoreRecordLine } from "@/lib/appStoreRecord";
import { ProjectDetails } from "@/components/ProjectDetails";
import { ChevronDown } from "lucide-react";
import { container, item, spring } from "@/lib/motion";
import { ProjectHoverPreview } from "@/components/ProjectHoverPreview";
import { SiteFooter } from "@/components/SiteFooter";
import { ProjectMedia } from "@/components/ProjectMedia";

// Open settles like a drawer; close is quicker — the user has already decided.
const workRevealTransition = {
  height: { duration: 0.3, ease: [0.32, 0.72, 0, 1] as const },
  opacity: { duration: 0.2, ease: [0, 0, 0.2, 1] as const },
};

const workCollapseTransition = {
  height: { duration: 0.22, ease: [0.32, 0.72, 0, 1] as const },
  opacity: { duration: 0.12, ease: [0.4, 0, 1, 1] as const },
};

function ProjectRow({
  p,
  expandedProject,
  onToggleExpand,
  onCarouselOpen,
  shouldReduceMotion,
  emphasis = "supporting",
}: {
  p: Project;
  expandedProject: string | null;
  onToggleExpand: (name: string | null) => void;
  onCarouselOpen: () => void;
  shouldReduceMotion: boolean;
  emphasis?: "flagship" | "supporting";
}) {
  const isExpanded = expandedProject === p.name;
  const isFlagship = emphasis === "flagship";
  const rowRef = React.useRef<HTMLLIElement>(null);
  // One metadata grammar for every row. Flagship rows surface up to 4 stack
  // items so a skimming engineer sees full-stack depth without opening a drawer.
  const stackSummary = isFlagship
    ? (p.stack?.slice(0, 4) ?? p.tags?.slice(0, 3) ?? [])
    : [p.stack?.[0] ?? p.tags?.[0]].filter((v): v is string => Boolean(v));
  const meta = [
    p.role === "Solo" ? undefined : p.role,
    p.launchStage,
    ...stackSummary,
  ]
    .filter((value): value is string => Boolean(value));

  const hasFlagshipActions =
    isFlagship &&
    Boolean(
      p.caseStudySlug ||
        p.codeLink ||
        p.links?.ios ||
        p.links?.android ||
        (p.proof?.href && p.proof.href.startsWith("http")),
    );

  return (
    <motion.li
      ref={rowRef}
      variants={item.slide}
      className="w-full max-w-full group/row"
    >
      <button
        onClick={() => onToggleExpand(isExpanded ? null : p.name)}
        aria-expanded={isExpanded}
        className={`
          relative w-full max-w-full rounded-md text-left px-2 md:px-3 ${isFlagship ? "py-3.5" : "py-2.5"}
          transition-[background-color,transform] duration-150 ease-out
          hover:bg-[hsl(var(--muted))]/40 motion-safe:active:scale-[0.99]
          focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent
        `}
      >
        {isFlagship ? (
          <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-start sm:gap-4">
            <div className={`relative aspect-[16/9] w-full flex-shrink-0 overflow-hidden rounded-md bg-muted ring-1 ring-inset ring-[hsl(var(--border))] dark:ring-white/15 sm:aspect-auto sm:h-28 sm:w-44 ${isExpanded ? "max-sm:hidden" : ""}`}>
              <ProjectMedia
                project={p}
                variant="row"
                sizes="(max-width: 640px) 100vw, 176px"
              />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-3">
                <ProjectHoverPreview project={p}>
                  <div className="cursor-pointer">
                    <h3 className="break-words text-base font-medium leading-tight text-foreground sm:text-lg">
                      {p.name}
                    </h3>
                  </div>
                </ProjectHoverPreview>
                <motion.div
                  animate={{ rotate: isExpanded ? 180 : 0 }}
                  transition={shouldReduceMotion ? { duration: 0 } : spring.snappy}
                  className="mt-0.5 flex-shrink-0 text-muted-foreground/70 transition-colors group-hover/row:text-muted-foreground dark:text-muted-foreground/50"
                >
                  <ChevronDown className="h-4 w-4" />
                </motion.div>
              </div>
              <p className="mt-1.5 break-words text-sm leading-relaxed text-muted-foreground">
                {p.description}
              </p>
              {meta.length > 0 && (
                <p className="mt-2 break-words text-xs leading-relaxed text-muted-foreground">
                  {meta.map((segment, i) => (
                    <React.Fragment key={segment}>
                      {i > 0 && " · "}
                      <span className="sm:whitespace-nowrap">{segment}</span>
                    </React.Fragment>
                  ))}
                </p>
              )}
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3 w-full">
            <div
              aria-hidden="true"
              className="relative h-11 w-14 flex-shrink-0 overflow-hidden rounded-md bg-muted ring-1 ring-inset ring-[hsl(var(--border))] dark:ring-white/15"
            >
              <ProjectMedia project={p} variant="row" sizes="56px" />
            </div>

            <div className="min-w-0 flex-1">
              <ProjectHoverPreview project={p}>
                <div className="flex min-w-0 cursor-pointer flex-wrap items-baseline gap-x-3 gap-y-0.5">
                  <h3 className="min-w-0 break-words text-sm font-medium leading-tight text-foreground">
                    {p.name}
                  </h3>
                  <span className="text-xs text-muted-foreground sm:hidden">{p.launchStage}</span>
                </div>
              </ProjectHoverPreview>
              {/* The description gets its own line at every width, so it is never cut off mid-word. */}
              <p className="mt-0.5 text-xs leading-snug text-muted-foreground">{p.description}</p>
            </div>

            <span className="hidden flex-shrink-0 text-xs text-muted-foreground sm:inline">
              {p.launchStage}
            </span>

            <motion.div
              animate={{ rotate: isExpanded ? 180 : 0 }}
              transition={shouldReduceMotion ? { duration: 0 } : spring.snappy}
              className="flex-shrink-0 text-muted-foreground/70 transition-colors group-hover/row:text-muted-foreground dark:text-muted-foreground/50"
            >
              <ChevronDown className="h-4 w-4" />
            </motion.div>
          </div>
        )}
      </button>

      {hasFlagshipActions && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-0 px-2 pb-1 text-xs md:px-3 sm:pl-[12.5rem] md:pl-[12.75rem]">
          {p.caseStudySlug && (
            <Link
              href={`/case-study/${p.caseStudySlug}`}
              className="inline-flex min-h-11 items-center text-muted-foreground underline decoration-muted-foreground/30 underline-offset-4 transition-colors hover:text-foreground hover:decoration-foreground/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
            >
              Read case study
            </Link>
          )}
          {p.codeLink && (
            <a
              href={p.codeLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center text-muted-foreground underline decoration-muted-foreground/30 underline-offset-4 transition-colors hover:text-foreground hover:decoration-foreground/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
            >
              GitHub ↗
            </a>
          )}
          {p.links?.ios && (
            <a
              href={p.links.ios}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center text-muted-foreground underline decoration-muted-foreground/30 underline-offset-4 transition-colors hover:text-foreground hover:decoration-foreground/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
            >
              App Store ↗
            </a>
          )}
          {p.links?.android && (
            <a
              href={p.links.android}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center text-muted-foreground underline decoration-muted-foreground/30 underline-offset-4 transition-colors hover:text-foreground hover:decoration-foreground/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
            >
              Google Play ↗
            </a>
          )}
          {!p.caseStudySlug && !p.links?.ios && !p.links?.android && p.proof?.href && p.proof.href.startsWith("http") && (
            <a
              href={p.proof.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center text-muted-foreground underline decoration-muted-foreground/30 underline-offset-4 transition-colors hover:text-foreground hover:decoration-foreground/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
            >
              {proofLinkLabel(p.proof.href)} ↗
            </a>
          )}
        </div>
      )}

      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{
              opacity: 0,
              height: 0,
              transition: shouldReduceMotion
                ? { duration: 0 }
                : workCollapseTransition,
            }}
            transition={shouldReduceMotion ? { duration: 0 } : workRevealTransition}
            onAnimationComplete={(definition: AnimationDefinition) => {
              // Once open, nudge into view only if the panel isn't fully
              // visible — scrollIntoView with "nearest" is a no-op otherwise.
              if (
                typeof definition === "object" &&
                definition !== null &&
                "height" in definition &&
                definition.height === "auto"
              ) {
                rowRef.current?.scrollIntoView({
                  block: "nearest",
                  behavior: shouldReduceMotion ? "auto" : "smooth",
                });
              }
            }}
            className="px-2 md:px-3 pt-1 pb-5 overflow-hidden"
          >
            <ProjectDetails
              project={p}
              onCarouselOpen={onCarouselOpen}
              embeddedInRow
              hasRowActionLinks={hasFlagshipActions}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.li>
  );
}

const proofLinkClass =
  "mt-1 inline-flex min-h-11 items-center text-xs underline decoration-border underline-offset-4 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent";

function proofLinkLabel(href: string): string {
  if (href.startsWith("/case-study/")) return "View the case study";
  if (!href.startsWith("http")) return "View details";
  const host = new URL(href).hostname;
  if (host === "play.google.com") return "See the native app on Google Play";
  if (host === "apps.apple.com") return "See the app on the App Store";
  return `Visit ${host.replace(/^www\./, "")}`;
}

interface ProjectsShowcaseProps {
  embedded?: boolean;
}

function ProjectSection({
  id,
  title,
  projects,
  expandedProject,
  onToggleExpand,
  onCarouselOpen,
  shouldReduceMotion,
  emphasis = "supporting",
}: {
  id?: string;
  title: string;
  projects: Project[];
  expandedProject: string | null;
  onToggleExpand: (name: string | null) => void;
  onCarouselOpen: () => void;
  shouldReduceMotion: boolean;
  emphasis?: "flagship" | "supporting";
}) {
  return (
    <section id={id} className="space-y-3 scroll-mt-6">
      <motion.div
        variants={item.fadeUp}
        initial={false}
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
        className="px-2 md:px-3"
      >
        <h2 className="text-sm font-medium text-muted-foreground">
          {title}
        </h2>
      </motion.div>

      <motion.ul
        variants={container.list}
        initial={false}
        animate="visible"
        className="divide-y divide-[hsl(var(--border))]/50 overflow-x-hidden w-full max-w-full"
      >
        {projects.map((p) => (
          <ProjectRow
            key={p.name}
            p={p}
            expandedProject={expandedProject}
            onToggleExpand={onToggleExpand}
            onCarouselOpen={onCarouselOpen}
            shouldReduceMotion={shouldReduceMotion}
            emphasis={emphasis}
          />
        ))}
      </motion.ul>
    </section>
  );
}

export function ProjectsShowcase({ embedded = false }: ProjectsShowcaseProps) {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const [expandedProject, setExpandedProject] = useState<string | null>(null);
  const [isCarouselOpen, setIsCarouselOpen] = useState(false);

  const selectedProject: Project | null = expandedProject
    ? rankedProjects.find((p) => p.name === expandedProject) || null
    : null;

  // The gallery opens from a plain button, not a DialogTrigger, so remember it to hand focus back on close.
  const galleryOpener = useRef<HTMLElement | null>(null);
  const handleCarouselOpen = () => {
    galleryOpener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setIsCarouselOpen(true);
  };

  const content = (
    <div className={embedded ? "" : "min-h-screen text-foreground font-sans"}>
      <div className="max-w-2xl mx-auto px-2 md:px-5 py-8 overflow-x-hidden">
        {!embedded && (
          <div className="mb-8">
            <h1 className="text-xl font-medium text-foreground">Work</h1>
          </div>
        )}

        <div className="space-y-10">
          <ProjectSection
            title="Selected work"
            projects={selectedWorkProjects}
            expandedProject={expandedProject}
            onToggleExpand={setExpandedProject}
            onCarouselOpen={handleCarouselOpen}
            shouldReduceMotion={shouldReduceMotion}
            emphasis="flagship"
          />

          <OpenSourceProof />

          <div className="space-y-3">
            <ProjectSection
              title="Independent apps"
              projects={homepageApps}
              expandedProject={expandedProject}
              onToggleExpand={setExpandedProject}
              onCarouselOpen={handleCarouselOpen}
              shouldReduceMotion={shouldReduceMotion}
              emphasis="supporting"
            />
            <div className="px-2 md:px-3">
              <p className="text-xs leading-relaxed text-muted-foreground">
                {appStoreRecordLine()}
              </p>
              <Link href="/apps" className={proofLinkClass}>
                View all independent apps
              </Link>
            </div>
          </div>

          {supportingProjects.length > 0 && (
            <ProjectSection
              id="other-work"
              title="Other work"
              projects={supportingProjects}
              expandedProject={expandedProject}
              onToggleExpand={setExpandedProject}
              onCarouselOpen={handleCarouselOpen}
              shouldReduceMotion={shouldReduceMotion}
            />
          )}
        </div>
      </div>

      <Dialog open={isCarouselOpen} onOpenChange={setIsCarouselOpen}>
        <DialogContent
          hideCloseButton
          className="max-w-none w-screen h-screen p-0"
          onCloseAutoFocus={(event) => {
            if (!galleryOpener.current?.isConnected) return;
            event.preventDefault();
            galleryOpener.current.focus();
          }}
        >
          <VisuallyHidden.Root>
            <DialogTitle>
              {selectedProject?.name ?? "Project"} Screenshots
            </DialogTitle>
          </VisuallyHidden.Root>
          {selectedProject?.screenshots && (
            <Carousel
              images={selectedProject.screenshots}
              onClose={() => setIsCarouselOpen(false)}
            />
          )}
        </DialogContent>
      </Dialog>

      {!embedded && <SiteFooter />}
    </div>
  );

  if (embedded) {
    return content;
  }

  return <main id="main-content">{content}</main>;
}
