import { type CaseStudy, caseStudies } from "./caseStudies";
import { rankedProjects, selectedWorkProjects } from "./projects";

/**
 * Case studies ordered with flagship selected work first (Silk -> Margin ->
 * Liner -> SkillScan), followed by the rest of the owner's public ranked
 * projects so "Next project" leads a reader through the strongest work in
 * sequence.
 */
const prioritizedProjects = [
  ...selectedWorkProjects,
  ...rankedProjects.filter(
    (project) => !selectedWorkProjects.some((selected) => selected.slug === project.slug)
  ),
];

export const orderedCaseStudies: CaseStudy[] = prioritizedProjects
  .map((project) => (project.caseStudySlug ? caseStudies[project.caseStudySlug] : undefined))
  .filter((study): study is CaseStudy => Boolean(study));

/** The next study in that order, wrapping around, so the chain reaches every study. */
export function nextCaseStudy(slug: string): CaseStudy | undefined {
  if (orderedCaseStudies.length < 2) return undefined;
  const index = orderedCaseStudies.findIndex((study) => study.slug === slug);
  return orderedCaseStudies[(index + 1) % orderedCaseStudies.length];
}

/** Other studies to suggest, skipping this one and the "next" one already linked above them. */
export function relatedCaseStudies(slug: string, count = 4): CaseStudy[] {
  const next = nextCaseStudy(slug)?.slug;
  return orderedCaseStudies.filter((study) => study.slug !== slug && study.slug !== next).slice(0, count);
}
