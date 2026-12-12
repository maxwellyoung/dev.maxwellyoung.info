"use client";

import Link from "next/link";
import { ArrowUpRight, Github, FileText, Play, Maximize2 } from "lucide-react";
import {
  Project,
  getProjectContextLabel,
  getProjectStatusLabel,
  isActiveStatus,
} from "@/lib/projects";
import { ProjectMedia } from "@/components/ProjectMedia";

interface ProjectDetailsProps {
  project: Project | null;
  onCarouselOpen: () => void;
  embeddedInRow?: boolean;
  hasRowActionLinks?: boolean;
}

// The primary link can be a store page, a release download or a live site; the label says which.
function linkLabel(link: string, launchStage?: string) {
  if (link.includes("apps.apple.com")) return "View on the App Store";
  if (/github\.com\/.+\/releases/.test(link)) return "Download release";
  if (launchStage === "In development") return "View preview";
  try {
    const host = new URL(link).hostname.replace(/^www\./, "");
    if (host) return `Visit ${host}`;
  } catch {
    // Fall back for relative paths
  }
  return "View Live";
}

export function ProjectDetails({
  project,
  onCarouselOpen,
  embeddedInRow = false,
  hasRowActionLinks = false,
}: ProjectDetailsProps) {
  const hasMedia = Boolean(
    project?.cover || project?.thumb || project?.screenshots?.length,
  );
  const screenshotCount = project?.screenshots?.length ?? 0;
  const canOpenCarousel = screenshotCount > 0;
  const visibleTags = project?.tags?.slice(0, 6) ?? [];
  const secondaryImpact = project?.impact?.slice(1, 3) ?? [];

  if (!project) return null;

  const showCaseStudyButton = Boolean(project.caseStudySlug) && !hasRowActionLinks;
  const showCodeButton = Boolean(project.codeLink) && !hasRowActionLinks;
  const showIosButton = Boolean(project.links?.ios) && !hasRowActionLinks;
  const showAndroidButton = Boolean(project.links?.android) && !hasRowActionLinks;
  const showPrimaryLink =
    Boolean(project.link) &&
    !(hasRowActionLinks && project.link === project.links?.ios) &&
    !(hasRowActionLinks && project.link === project.links?.android) &&
    !(hasRowActionLinks && project.link === project.codeLink);
  const hasFooterActions = Boolean(
    project.links?.video ||
      showCaseStudyButton ||
      showPrimaryLink ||
      showIosButton ||
      showAndroidButton ||
      showCodeButton ||
      (!project.link && (project.status === "WIP" || project.status === "Planned")),
  );

  return (
    <div className="overflow-x-clip rounded-md border border-[hsl(var(--border))] bg-[hsl(var(--card))]">
      <div className="p-4 sm:p-5">
          {hasMedia && (
            <div className="mb-4">
              {canOpenCarousel ? (
                <button
                  type="button"
                  className="group/media relative block w-full cursor-pointer rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
                  onClick={onCarouselOpen}
                  aria-label={`Open ${project.name} screenshots`}
                >
                  <div className="relative aspect-[16/9] w-full overflow-hidden rounded-sm bg-[hsl(var(--muted))] ring-1 ring-[hsl(var(--border))] transition-[box-shadow,--tw-ring-color] [transition-duration:180ms] [transition-timing-function:cubic-bezier(0.23,1,0.32,1)] group-hover/media:ring-[hsl(var(--accent))]/45 group-hover/media:shadow-md dark:ring-white/15 motion-reduce:transition-none">
                    <ProjectMedia
                      project={project}
                      variant="detail"
                      sizes="(max-width: 1024px) 100vw, 66vw"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-sm border border-white/15 bg-black/70 px-2 py-1 text-xs font-medium text-white backdrop-blur-sm"
                    >
                      <Maximize2 className="h-3 w-3" />
                    </span>
                  </div>
                </button>
              ) : (
                <div className="relative aspect-[16/9] w-full overflow-hidden rounded-sm bg-[hsl(var(--muted))] ring-1 ring-[hsl(var(--border))] dark:ring-white/15">
                  <ProjectMedia
                    project={project}
                    variant="detail"
                    sizes="(max-width: 1024px) 100vw, 66vw"
                  />
                </div>
              )}
              {project.mediaCaption && (
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{project.mediaCaption}</p>
              )}
            </div>
          )}
          {!embeddedInRow && (
            <div className="mb-3 flex items-start justify-between gap-2">
              <div>
                <p className="mb-1 text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
                  {getProjectContextLabel(project)}
                </p>
                <h4 className="text-lg font-medium leading-tight text-foreground md:text-xl">
                  {project.name}
                </h4>
              </div>
              {getProjectStatusLabel(project) && (
                <span
                  className={`shrink-0 rounded-sm border px-2 py-0.5 text-xs ${
                    isActiveStatus(project)
                      ? "border-accent/25 bg-accent/10 text-foreground"
                      : "border-border/70 bg-[hsl(var(--muted))]/60 text-muted-foreground"
                  }`}
                >
                  {getProjectStatusLabel(project)}
                </span>
              )}
            </div>
          )}
          <p className="text-sm leading-relaxed text-muted-foreground">
            {project.longDescription || project.description}
          </p>
          {project.attribution && (
            <div className="mt-3 border-l border-border/60 pl-3 text-xs leading-relaxed text-muted-foreground">
              <p>{project.attribution.text}</p>
              <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
                {project.attribution.links.map(link => (
                  <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">{link.label}</a>
                ))}
              </div>
            </div>
          )}

          <div className="mt-4 grid overflow-hidden rounded-sm border border-[hsl(var(--border))] text-xs sm:grid-cols-2">
            <div className="bg-[hsl(var(--muted))]/20 px-3 py-2.5 sm:border-r sm:border-[hsl(var(--border))]">
              <p className="mb-1 text-xs uppercase tracking-[0.12em] text-muted-foreground">
                Role
              </p>
              <p className="text-sm text-foreground">{project.role || "Contributor"}</p>
            </div>
            {project.impact?.[0] && (
              <div className="border-t border-[hsl(var(--border))] bg-[hsl(var(--muted))]/20 px-3 py-2.5 sm:border-t-0">
                <p className="mb-1 text-xs uppercase tracking-[0.12em] text-muted-foreground">
                  Proof point
                </p>
                <p className="text-sm leading-snug text-foreground">{project.impact[0]}</p>
              </div>
            )}
          </div>

          {secondaryImpact.length > 0 && (
            <div className="mt-3 space-y-1.5 text-sm text-muted-foreground">
              {secondaryImpact.map((impact) => (
                <p key={impact} className="flex gap-2 leading-relaxed">
                  <span className="mt-[0.6em] h-1 w-1 shrink-0 rounded-full bg-accent/70" />
                  <span>{impact}</span>
                </p>
              ))}
            </div>
          )}

          {visibleTags.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {visibleTags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-sm border border-border/50 bg-[hsl(var(--muted))]/50 px-2 py-1 text-xs text-muted-foreground"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          {hasFooterActions && (
            <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              {project.links?.video && (
                <a
                  href={project.links.video}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group/cta inline-flex min-h-11 items-center justify-center rounded-sm border border-accent/30 bg-accent/10 px-3 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-accent/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 sm:justify-start"
                >
                  <Play className="mr-1.5 h-3.5 w-3.5" />
                  Watch feature
                  <ArrowUpRight className="ml-1 h-3 w-3 transition-transform duration-150 motion-safe:group-hover/cta:translate-x-0.5 motion-safe:group-hover/cta:-translate-y-0.5" />
                </a>
              )}
              {showCaseStudyButton && project.caseStudySlug && (
                <Link
                  href={`/case-study/${project.caseStudySlug}`}
                  className="inline-flex min-h-11 items-center justify-center rounded-sm border border-accent/30 bg-accent/10 px-3 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-accent/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 sm:justify-start"
                >
                  <FileText className="mr-1.5 h-3.5 w-3.5" />
                  Case study
                </Link>
              )}
              {showIosButton && project.links?.ios && (
                <a
                  href={project.links.ios}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group/cta inline-flex min-h-11 items-center justify-center rounded-sm border border-[hsl(var(--border))] px-3 text-sm font-medium text-foreground transition-colors duration-150 hover:border-accent/30 hover:bg-accent/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 sm:justify-start"
                >
                  App Store
                  <ArrowUpRight className="ml-1 h-3 w-3 transition-transform duration-150 motion-safe:group-hover/cta:translate-x-0.5 motion-safe:group-hover/cta:-translate-y-0.5" />
                </a>
              )}
              {showAndroidButton && project.links?.android && (
                <a
                  href={project.links.android}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group/cta inline-flex min-h-11 items-center justify-center rounded-sm border border-[hsl(var(--border))] px-3 text-sm font-medium text-foreground transition-colors duration-150 hover:border-accent/30 hover:bg-accent/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 sm:justify-start"
                >
                  Google Play
                  <ArrowUpRight className="ml-1 h-3 w-3 transition-transform duration-150 motion-safe:group-hover/cta:translate-x-0.5 motion-safe:group-hover/cta:-translate-y-0.5" />
                </a>
              )}
              {showPrimaryLink && project.link &&
                (project.link.startsWith("/") ? (
                  <Link
                    href={project.link}
                    className="group/cta inline-flex min-h-11 items-center justify-center rounded-sm border border-[hsl(var(--border))] px-3 text-sm font-medium text-foreground transition-colors duration-150 hover:border-accent/30 hover:bg-accent/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 sm:justify-start"
                  >
                    {linkLabel(project.link, project.launchStage)}
                    <ArrowUpRight className="ml-1 h-3 w-3 transition-transform duration-150 motion-safe:group-hover/cta:translate-x-0.5 motion-safe:group-hover/cta:-translate-y-0.5" />
                  </Link>
                ) : (
                  <a
                    href={project.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group/cta inline-flex min-h-11 items-center justify-center rounded-sm border border-[hsl(var(--border))] px-3 text-sm font-medium text-foreground transition-colors duration-150 hover:border-accent/30 hover:bg-accent/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 sm:justify-start"
                  >
                    {linkLabel(project.link, project.launchStage)}
                    <ArrowUpRight className="ml-1 h-3 w-3 transition-transform duration-150 motion-safe:group-hover/cta:translate-x-0.5 motion-safe:group-hover/cta:-translate-y-0.5" />
                  </a>
                ))}
              {showCodeButton && project.codeLink && (
                <a
                  href={project.codeLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group/cta inline-flex min-h-11 items-center justify-center rounded-sm border border-[hsl(var(--border))] px-3 text-sm text-muted-foreground transition-colors duration-150 hover:border-accent/30 hover:bg-accent/5 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 sm:justify-start"
                >
                  Source
                  <Github className="ml-1 h-3 w-3 transition-transform duration-150 motion-safe:group-hover/cta:translate-x-0.5" />
                </a>
              )}
              {!project.link && (project.status === "WIP" || project.status === "Planned") && (
                <span className="inline-flex min-h-11 items-center text-sm text-muted-foreground">
                  Launch pending
                </span>
              )}
            </div>
          )}
      </div>
    </div>
  );
}
