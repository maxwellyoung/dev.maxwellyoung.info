"use client";

import Image from "next/image";
import React, { useState } from "react";
import { resumeData } from "@/lib/resumeData";
import { ExperienceItem } from "@/components/ExperienceItem";
import { EducationItem } from "@/components/EducationItem";
import { AnimatedLink } from "@/components/ui/animated-link";
import { BackLink } from "@/components/BackLink";
import { SiteFooter } from "@/components/SiteFooter";
import type { ResumePaperFormat } from "@/lib/generateResumePDF";

function renderSummaryWithLinks(
  text: string,
  inlineLinks?: { text: string; href: string }[]
): React.ReactNode {
  if (!inlineLinks || inlineLinks.length === 0) return text;
  const linkMap = new Map(inlineLinks.map((item) => [item.text, item.href]));
  const escaped = inlineLinks
    .map((item) => item.text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("|");
  const pattern = new RegExp(`(${escaped})`, "g");
  return text.split(pattern).map((part, index) => {
    const href = linkMap.get(part);
    if (!href) return <React.Fragment key={index}>{part}</React.Fragment>;
    return (
      <AnimatedLink key={index} href={href} external>
        {part}
      </AnimatedLink>
    );
  });
}

export default function Resume() {
  const [downloadingFormat, setDownloadingFormat] = useState<ResumePaperFormat | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  const handleDownload = async (format: ResumePaperFormat) => {
    setDownloadingFormat(format);
    setDownloadError(null);
    try {
      const { downloadResumePDF } = await import("@/lib/generateResumePDF");
      await downloadResumePDF(format);
    } catch (error) {
      console.error("Failed to generate PDF:", error);
      setDownloadError("Could not generate the PDF right now. Try again or use browser print.");
    } finally {
      setDownloadingFormat(null);
    }
  };

  return (
    <main id="main-content" className="relative mx-auto w-full max-w-2xl px-6 py-12 sm:py-16">
      <div className="hide-print mb-8 flex flex-wrap items-center justify-between gap-4">
        <BackLink href="/" label="Back" />
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleDownload("a4")}
            disabled={downloadingFormat !== null}
            aria-busy={downloadingFormat === "a4"}
            className="inline-flex min-h-11 items-center whitespace-nowrap rounded-sm border border-border px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 disabled:opacity-50"
          >
            {downloadingFormat === "a4" ? "Generating…" : "Download PDF (A4)"}
          </button>
          <button
            type="button"
            onClick={() => handleDownload("letter")}
            disabled={downloadingFormat !== null}
            aria-busy={downloadingFormat === "letter"}
            aria-label="Download PDF (US Letter)"
            className="inline-flex min-h-11 items-center whitespace-nowrap rounded-sm border border-border px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 disabled:opacity-50"
          >
            {downloadingFormat === "letter" ? "Generating…" : "Download PDF (US Letter)"}
          </button>
        </div>
      </div>
      {downloadError && (
        <p role="alert" className="hide-print mb-6 text-xs text-muted-foreground">
          {downloadError}
        </p>
      )}

      <header className="mb-10">
        <div className="flex items-center gap-4">
          <Image
            className="h-14 w-14 flex-shrink-0 rounded-full object-cover ring-1 ring-inset ring-border"
            src="/profile_work.webp"
            alt="Portrait of Maxwell Young"
            width={56}
            height={56}
            sizes="56px"
            priority
          />
          <div className="min-w-0">
            <h1 className="text-2xl font-medium tracking-tight text-foreground sm:text-3xl">
              {resumeData.name}
            </h1>
            <p className="text-sm text-muted-foreground">{resumeData.title}</p>
          </div>
        </div>

        <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground">
          {resumeData.profile}
        </p>

        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-0 text-xs text-muted-foreground [&_a]:inline-flex [&_a]:min-h-11 [&_a]:items-center">
          <span className="inline-flex min-h-11 items-center">{resumeData.contact.location}</span>
          <AnimatedLink
            href={`mailto:${resumeData.contact.email}`}
            external
            className="hit-x"
          >
            Email
          </AnimatedLink>
          <AnimatedLink
            href={`https://${resumeData.contact.github}`}
            external
            className="hit-x"
          >
            GitHub
          </AnimatedLink>
          <AnimatedLink
            href={`https://${resumeData.contact.linkedin}`}
            external
          >
            LinkedIn
          </AnimatedLink>
        </div>
      </header>

      <section className="mb-10" aria-labelledby="experience-heading">
        <h2
          id="experience-heading"
          className="text-xs uppercase tracking-widest text-muted-foreground mb-4"
        >
          Experience
        </h2>
        {resumeData.experience.map((item, index) => (
          <ExperienceItem
            key={`${item.title}-${index}`}
            title={item.title}
            company={item.company}
            companyHref={item.companyHref}
            caseStudyHref={item.caseStudyHref}
            date={item.date}
            responsibilities={item.responsibilities}
            metric={item.metric}
            summary={item.summary}
          />
        ))}
      </section>

      <section className="mb-10" aria-labelledby="selected-work-heading">
        <h2
          id="selected-work-heading"
          className="text-xs uppercase tracking-widest text-muted-foreground mb-4"
        >
          Selected Work
        </h2>
        <div className="divide-y divide-border/60 border-y border-border/60">
          {resumeData.selectedWork.map((work) => (
            <article key={work.href} className="py-4">
              <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline">
                <h3 className="text-sm font-medium text-foreground">
                  <AnimatedLink
                    href={work.href}
                    external
                    className="-my-2.5 inline-flex min-h-11 items-center print:my-0 print:min-h-0"
                  >
                    {work.name}
                  </AnimatedLink>
                  <span className="font-normal text-muted-foreground">
                    {" "}
                    · {work.descriptor}
                  </span>
                </h3>
                <p className="text-xs text-muted-foreground">{work.date}</p>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {renderSummaryWithLinks(work.summary, work.inlineLinks)}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="mb-10">
        <h2 className="text-xs uppercase tracking-widest text-muted-foreground mb-4">
          Education
        </h2>
        {resumeData.education.map((item, index) => (
          <EducationItem
            key={`${item.degree}-${index}`}
            degree={item.degree}
            institution={item.institution}
            institutionHref={item.institutionHref}
            date={item.date}
          />
        ))}
      </section>

      <section className="mb-10">
        <h2 className="text-xs uppercase tracking-widest text-muted-foreground mb-4">
          Skills
        </h2>
        <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
          {resumeData.skills.map((skill) => (
            <article key={skill.category}>
              <h3 className="resume-label">{skill.category}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {skill.items.join(", ")}
              </p>
            </article>
          ))}
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
