import Link from "next/link";
import type { ReactNode } from "react";

/** Shared frame for a study: what it is, where it comes from, then the live demo. */
export function Study({
  title,
  source,
  relation = "from",
  href,
  note,
  children,
}: {
  title: string;
  /** The project whose problem the study is drawn from. */
  source: string;
  /** How the study relates to that project. */
  relation?: string;
  /** Where the project can be seen: a case study on this site, or the shipped app. */
  href: string;
  note: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-3">
      <div>
        <h3 className="w-fit bg-background text-sm font-medium text-foreground">
          {title}
          <span className="ml-2 font-normal text-muted-foreground">
            {relation}{" "}
            {href.startsWith("/") ? (
              <Link href={href} className={sourceLinkClass}>
                {source}
              </Link>
            ) : (
              <a href={href} target="_blank" rel="noreferrer" className={sourceLinkClass}>
                {source}
              </a>
            )}
          </span>
        </h3>
        <p className="mt-1 max-w-prose bg-background text-sm leading-relaxed text-muted-foreground">{note}</p>
      </div>
      <div className="border-t border-[hsl(var(--border))]/50 pt-6 pb-2">{children}</div>
    </div>
  );
}

const sourceLinkClass =
  "rounded-sm underline decoration-muted-foreground/40 underline-offset-4 transition-colors duration-150 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2";

/** One quiet line of live values, so the mechanic is visible while it runs. */
export function Readout({ children }: { children: ReactNode }) {
  return (
    // One line always: a readout that wraps mid-gesture would move the page under the pointer.
    <p aria-hidden="true" className="h-5 w-fit max-w-full overflow-hidden whitespace-nowrap bg-background font-mono text-xs leading-5 text-muted-foreground">
      {children}
    </p>
  );
}

export const studyButtonClass =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-[hsl(var(--border))] px-3 text-sm font-medium text-foreground transition-colors duration-150 hover:border-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 aria-disabled:cursor-default aria-disabled:text-muted-foreground aria-disabled:opacity-50 aria-disabled:hover:border-[hsl(var(--border))]";
