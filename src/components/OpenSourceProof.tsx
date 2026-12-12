"use client";

import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { openSourceContributions } from "@/lib/openSource";
import { item } from "@/lib/motion";

// Mirrors the ProjectsShowcase section and row rhythm so upstream work reads
// as part of the same list rather than a separate card.
export function OpenSourceProof() {
  return (
    <section
      id="open-source"
      aria-labelledby="open-source-heading"
      className="space-y-3 scroll-mt-6"
    >
      <motion.div
        variants={item.fadeUp}
        initial={false}
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
        className="px-2 md:px-3"
      >
        <h2
          id="open-source-heading"
          className="text-sm font-medium text-muted-foreground"
        >
          Open source
        </h2>
      </motion.div>

      <ul className="divide-y divide-[hsl(var(--border))]/50">
        {openSourceContributions.map((contribution) => (
          <li key={contribution.repository} className="rounded-md px-2 py-3.5 md:px-3">
            <a
              href={contribution.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative flex items-start gap-3 rounded-sm transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
            >
              <div className="min-w-0 flex-1">
                <h3 className="text-base font-medium leading-tight text-foreground group-hover:underline sm:text-lg">
                  {contribution.project}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {contribution.title}
                </p>
                <p className="mt-2 text-xs text-muted-foreground">
                  {[contribution.proof[0], contribution.date, contribution.proof[2], ...contribution.stack.slice(0, 3)].map((segment, i) => (
                    <span key={segment}>
                      {i > 0 && " · "}
                      <span className="whitespace-nowrap">{segment}</span>
                    </span>
                  ))}
                </p>
              </div>
              <ArrowUpRight
                aria-hidden="true"
                className="mt-1 h-4 w-4 flex-shrink-0 text-muted-foreground/70 dark:text-muted-foreground/50 transition-[color,transform] duration-150 motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5 group-hover:text-muted-foreground"
              />
              <span className="sr-only">View merged contributions (opens in a new tab)</span>
            </a>

            {contribution.highlightedPrs && contribution.highlightedPrs.length > 0 && (
              <div className="mt-1 flex flex-wrap gap-x-4 gap-y-0 text-xs">
                {contribution.highlightedPrs.map((pr) => (
                  <a
                    key={pr.number}
                    href={pr.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center text-muted-foreground underline decoration-muted-foreground/30 underline-offset-4 transition-colors hover:text-foreground hover:decoration-foreground/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
                  >
                    {pr.label}
                    <span aria-hidden="true" className="ml-0.5">
                      ↗
                    </span>
                  </a>
                ))}
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
