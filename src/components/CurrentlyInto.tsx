"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useIsPresent, useReducedMotion } from "framer-motion";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { canonFeed } from "@/lib/canonFeed";
import {
  formatCanonActivityDate,
  formatCanonExportDate,
  formatCanonSyncDate,
} from "@/lib/canonFormatting";
import { canonShelfItems, canonSourceName, canonSyncState, canonMediumName } from "@/lib/canonShelf";
import { GitHubPulse } from "@/components/GitHubPulse";

/**
 * Currently into — the footer's single "now" band. A snapshot of the Canon
 * media catalog, exported at build time (covers included, in /public/canon).
 * Left: four covers on a shared baseline like objects on a shelf, each at
 * its natural aspect. Right rail: the taste line and a quiet GitHub pulse.
 * The shelf expands in place to reveal a little more of the catalog without
 * turning the footer into a second destination. The taste data remains a
 * build-time snapshot; only the quiet GitHub pulse is live.
 */

const SHELF_H = 104; // display height of the tallest cover, px

function destinationLabel(href: string) {
  const host = new URL(href).hostname;
  if (host.endsWith("steampowered.com")) return "Open on Steam";
  if (host.endsWith("themoviedb.org")) return "Open on TMDB";
  if (host.endsWith("openlibrary.org")) return "Find on Open Library";
  if (host.endsWith("music.apple.com")) return "Find on Apple Music";
  return "Open source";
}

function versionedArtSrc(src: string, version: string) {
  return `${src}?v=${encodeURIComponent(version)}`;
}

export function CurrentlyInto() {
  const { regions, totalWorks, generatedAt } = canonFeed;
  const [asOf, setAsOf] = useState<number | undefined>(undefined);
  useEffect(() => {
    const update = () => setAsOf(Date.now());
    update();
    const timer = window.setInterval(update, 60_000);
    return () => window.clearInterval(timer);
  }, []);
  // Static HTML can outlive the snapshot. Current claims wait for the browser
  // clock; dated history and neutral catalog material remain useful without JS.
  const now = canonShelfItems(canonFeed.now, asOf ?? Date.parse(`${generatedAt}T00:00:00Z`), asOf !== undefined);
  const [expanded, setExpanded] = useState(false);
  const [instant, setInstant] = useState(false);
  const [selectedNowIndex, setSelectedNowIndex] = useState(0);
  const detailsId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion() ?? false;
  const effectiveSelectedIndex = Math.min(selectedNowIndex, Math.max(0, now.length - 1));
  const selectedItem = now[effectiveSelectedIndex];
  const selectedSource = canonSourceName(selectedItem);
  const selectedMedium = canonMediumName(selectedItem);
  const selectedPosition = `${String(effectiveSelectedIndex + 1).padStart(2, "0")} / ${String(now.length).padStart(2, "0")}`;
  const exportDate = formatCanonExportDate(generatedAt);
  const activityDate = selectedItem?.activityAt ? formatCanonActivityDate(selectedItem.activityAt) : "Unknown";
  const importTimestamp = selectedItem?.syncedAt ?? selectedItem?.importAttemptAt;
  const importDate = importTimestamp ? formatCanonSyncDate(importTimestamp) : "Unknown";
  const importState = selectedItem ? canonSyncState(selectedItem, asOf) : "Import date unknown";
  const artVersion = generatedAt;

  // Keyboard selection always moves focus with it, so the next key starts from the cover just selected.
  const selectAndFocus = (next: number, target: HTMLElement) => {
    setInstant(true);
    setSelectedNowIndex(next);
    setExpanded(true);
    target.closest("[aria-label='Canon media shelf']")
      ?.querySelectorAll<HTMLButtonElement>("figure button")[next]?.focus();
  };

  useEffect(() => {
    if (!expanded) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || !cardRef.current?.contains(document.activeElement)) return;
      const focusWasInDetails = document.getElementById(detailsId)?.contains(document.activeElement);
      setInstant(true);
      setExpanded(false);
      if (focusWasInDetails) toggleRef.current?.focus();
    };

    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [expanded, detailsId]);

  if (!now.length) return null;

  return (
    <div
      ref={cardRef}
      className="relative py-4"
    >

      <h2 className="text-base font-normal">
      <button
        ref={toggleRef}
        type="button"
        aria-expanded={expanded}
        aria-controls={expanded ? detailsId : undefined}
        onClick={(event) => {
          setInstant(event.detail === 0);
          setExpanded((current) => !current);
        }}
        className="-mx-2 flex min-h-11 w-[calc(100%+1rem)] items-center justify-between gap-3 rounded-sm px-2 py-2 text-left outline-none transition-transform motion-safe:active:scale-[0.985] focus-visible:ring-2 focus-visible:ring-[hsl(var(--ring))] focus-visible:ring-offset-2 focus-visible:ring-offset-[hsl(var(--background))] motion-reduce:transition-none"
        style={{
          transitionDuration: instant ? "0ms" : "150ms",
          transitionTimingFunction: "cubic-bezier(0.23, 1, 0.32, 1)",
        }}
      >
        <span className="text-sm font-medium text-muted-foreground">
          {now.some((item) => ["watching", "playing", "reading", "in rotation"].includes(item.verb)) ? "Currently into" : "From the catalog"}
        </span>
        <span className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground">
          <span className="truncate">Exported {exportDate}</span>
          <span className="hidden text-muted-foreground sm:inline">
            {expanded ? "Close shelf" : "Open shelf"}
          </span>
          <ChevronDown
            aria-hidden="true"
            className={`h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform motion-reduce:transition-none ${expanded ? "rotate-180" : "rotate-0"}`}
            style={{
              transitionDuration: instant ? "0ms" : "250ms",
              transitionTimingFunction: "cubic-bezier(0.23, 1, 0.32, 1)",
            }}
          />
        </span>
      </button>
      </h2>

      <div className="mt-4 flex flex-col gap-5 sm:flex-row sm:items-stretch">
        {/* the shelf — 2x2 grid on phone for full captions, shared baseline on desktop */}
        <div className="grid grid-cols-2 gap-4 sm:flex sm:items-end sm:gap-2.5" aria-label="Canon media shelf">
          {now.map((item, index) => {
            const coverW = item.art ? Math.round((SHELF_H * item.art.w) / item.art.h) : 88;
            const colW = Math.max(coverW, 76);
            const selected = expanded && effectiveSelectedIndex === index;
            return (
              <figure
                key={`${item.verb}-${item.title}`}
                className="min-w-0 sm:w-[var(--col-w)]"
                style={{ ["--col-w" as string]: `${colW}px` }}
              >
                <div className="flex items-end" style={{ height: SHELF_H }}>
                  <button
                    type="button"
                    aria-label={`Show details for ${item.title}`}
                    aria-pressed={selected}
                    aria-controls={expanded ? detailsId : undefined}
                    onClick={(event) => {
                      setInstant(event.detail === 0);
                      setSelectedNowIndex(index);
                      setExpanded(true);
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "ArrowRight") {
                        event.preventDefault();
                        selectAndFocus((index + 1) % now.length, event.currentTarget);
                      } else if (event.key === "ArrowLeft") {
                        event.preventDefault();
                        selectAndFocus((index - 1 + now.length) % now.length, event.currentTarget);
                      } else if (event.key === "Home") {
                        event.preventDefault();
                        selectAndFocus(0, event.currentTarget);
                      } else if (event.key === "End") {
                        event.preventDefault();
                        selectAndFocus(now.length - 1, event.currentTarget);
                      }
                    }}
                    className={`relative rounded-[4px] outline-none transition-transform motion-safe:active:scale-[0.975] focus-visible:ring-2 focus-visible:ring-[hsl(var(--ring))] focus-visible:ring-offset-2 focus-visible:ring-offset-[hsl(var(--background))] motion-reduce:transform-none motion-reduce:transition-none ${
                      selected ? "-translate-y-1 shadow-[0_7px_18px_-9px_hsl(var(--foreground)/0.5)] ring-1 ring-[hsl(var(--accent))]/60 motion-reduce:translate-y-0" : ""
                    }`}
                    style={{
                      aspectRatio: `${coverW} / ${SHELF_H}`,
                      width: coverW,
                      maxWidth: "100%",
                      transitionDuration: instant ? "0ms" : "150ms",
                      transitionTimingFunction: "cubic-bezier(0.23, 1, 0.32, 1)",
                    }}
                  >
                    {item.art ? (
                      <Image
                        src={versionedArtSrc(item.art.src, artVersion)}
                        alt={`${item.title} cover`}
                        fill
                        sizes={`${coverW}px`}
                        className="rounded-[3px] border border-border/60 object-cover"
                      />
                    ) : (
                      <span className="flex h-full items-center justify-center rounded-[3px] border border-border/60 bg-[hsl(var(--muted))] p-2 text-center text-xs leading-tight text-muted-foreground">
                        <span className="line-clamp-4">{item.title}</span>
                      </span>
                    )}
                    {selected ? (
                      <span className="absolute inset-x-2 -bottom-2 h-0.5 rounded-full bg-[hsl(var(--accent))]" />
                    ) : null}
                  </button>
                </div>
                <figcaption className="mt-2 sm:h-20 sm:overflow-hidden">
                  <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
                    {item.verb}
                  </p>
                  <p className="text-xs font-medium leading-snug text-foreground sm:line-clamp-2" title={item.title}>
                    {item.title}
                  </p>
                  {item.creator ? (
                    <p className="text-xs text-muted-foreground sm:line-clamp-2">{item.creator}</p>
                  ) : null}
                </figcaption>
              </figure>
            );
          })}
        </div>

        {/* right rail — the taste line up top, the code pulse at the bottom */}
        <div className="flex min-w-0 flex-1 flex-col justify-between gap-4 sm:min-w-[210px] sm:border-l sm:border-border/50 sm:pl-4">
          {regions.length >= 2 ? (
            <p className="max-w-[26rem] text-[13px] leading-relaxed text-muted-foreground">
              <span className="text-foreground">{totalWorks.toLocaleString()} works cataloged</span>{" "}
              across film, games, books and music, somewhere between{" "}
              {regions[0].toLowerCase()} and {regions[1].toLowerCase()}.
            </p>
          ) : null}
          <GitHubPulse />
        </div>
      </div>

      <AnimatePresence initial={false} custom={instant || shouldReduceMotion}>
        {expanded ? (
        <ShelfPanel id={detailsId} instant={instant || shouldReduceMotion}>
        <div
          className="grid gap-5 border-t border-border/50 pt-5 sm:grid-cols-[minmax(0,1.35fr)_minmax(12rem,0.65fr)]"
        >
          <section
            aria-labelledby={`${detailsId}-spotlight-title`}
            className="grid min-w-0 grid-cols-1 gap-4 rounded-sm border border-border/50 bg-[hsl(var(--muted))]/20 p-4 sm:grid-cols-[auto_minmax(0,1fr)]"
          >
            {selectedItem.art ? (
              <div
                className="relative self-start overflow-hidden rounded-[3px] border border-border/60 bg-[hsl(var(--muted))] shadow-[0_10px_24px_-16px_hsl(var(--foreground)/0.55)]"
                style={{
                  height: 148,
                  width: Math.max(96, Math.round((148 * selectedItem.art.w) / selectedItem.art.h)),
                }}
              >
                <Image
                  src={versionedArtSrc(selectedItem.art.src, artVersion)}
                  alt={`${selectedItem.title} cover`}
                  fill
                  sizes="148px"
                  className="object-cover"
                />
              </div>
            ) : (
              <div className="flex h-[148px] w-24 items-center justify-center rounded-[3px] border border-border/60 bg-[hsl(var(--muted))] p-2 text-center text-xs text-muted-foreground">
                {selectedItem.title}
              </div>
            )}

            <div className="flex min-w-0 flex-col justify-between gap-5">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs font-medium uppercase tracking-[0.12em] text-[hsl(var(--accent))]">
                    {selectedItem.verb}
                  </p>
                  <p className="font-mono text-xs tabular-nums text-muted-foreground">
                    {selectedPosition}
                  </p>
                </div>
                <h3
                  id={`${detailsId}-spotlight-title`}
                  className="mt-2 text-balance text-lg font-medium leading-tight tracking-[-0.015em] text-foreground"
                >
                  {selectedItem.title}
                </h3>
                {selectedItem.creator ? (
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {selectedItem.creator}
                    {selectedItem.year ? `, ${selectedItem.year}` : ""}
                  </p>
                ) : selectedItem.year ? (
                  <p className="mt-1 text-xs text-muted-foreground">{selectedItem.year}</p>
                ) : null}

                {selectedItem.note ? (
                  <p className="mt-4 max-w-sm text-[13px] leading-relaxed text-foreground/80">
                    {selectedItem.note}
                  </p>
                ) : null}

                <dl className="mt-4 grid max-w-sm grid-cols-3 gap-2 border-t border-border/40 pt-3">
                  <div className="min-w-0">
                    <dt className="text-xs font-medium uppercase tracking-[0.08em] text-muted-foreground">
                      Medium
                    </dt>
                    <dd className="mt-1 break-words text-xs text-foreground">{selectedMedium}</dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-xs font-medium uppercase tracking-[0.08em] text-muted-foreground">
                      Source
                    </dt>
                    <dd className="mt-1 break-words text-xs text-foreground">{selectedSource}</dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-xs font-medium uppercase tracking-[0.08em] text-muted-foreground">
                      Activity
                    </dt>
                    <dd className="mt-1 break-words text-xs text-foreground">{activityDate}</dd>
                  </div>
                </dl>

                {selectedItem.href ? (
                  <a
                    href={selectedItem.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex min-h-11 items-center gap-1.5 rounded-sm text-xs font-medium text-[hsl(var(--accent))] outline-none transition-[color,transform] duration-150 ease-out hover:text-foreground motion-safe:active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-[hsl(var(--ring))] focus-visible:ring-offset-2 focus-visible:ring-offset-[hsl(var(--background))] motion-reduce:transition-none"
                  >
                    {destinationLabel(selectedItem.href)}
                    <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                  </a>
                ) : null}
              </div>

              <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
                {importState} · {importDate}
              </p>
            </div>
          </section>

          <section aria-labelledby={`${detailsId}-shelf-list`} className="min-w-0 sm:py-1">
            <p
              id={`${detailsId}-shelf-list`}
              className="text-xs font-medium uppercase tracking-[0.1em] text-muted-foreground"
            >
              Catalog shelf
            </p>
            <div className="mt-2 space-y-1.5">
              {now.map((item, index) => {
                const selected = effectiveSelectedIndex === index;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-current={selected ? "true" : undefined}
                    onClick={(event) => {
                      setInstant(event.detail === 0);
                      setSelectedNowIndex(index);
                    }}
                    className={`-mx-2 grid min-h-11 w-[calc(100%+1rem)] grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-sm px-2 py-1.5 text-left outline-none transition-[background-color,transform] motion-safe:active:scale-[0.985] focus-visible:ring-2 focus-visible:ring-[hsl(var(--ring))] focus-visible:ring-offset-2 focus-visible:ring-offset-[hsl(var(--background))] motion-reduce:transition-none ${
                      selected
                        ? "bg-[hsl(var(--accent))]/10 text-foreground"
                        : "text-muted-foreground hover:bg-[hsl(var(--muted))]/35 hover:text-foreground"
                    }`}
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-xs font-medium">{item.title}</span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {canonMediumName(item)}
                      </span>
                    </span>
                    <span className="font-mono text-xs tabular-nums">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </button>
                );
              })}
            </div>

            <p className="mt-5 text-xs font-medium uppercase tracking-[0.1em] text-muted-foreground">
              Rated favorites
            </p>
            <ol className="mt-2 space-y-2.5">
              {canonFeed.loves.map((love) => (
                <li
                  key={`${love.title}-${love.creator ?? "unknown"}`}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-3 text-xs"
                >
                  <span className="min-w-0">
                    <span className="block truncate font-medium text-foreground">{love.title}</span>
                    {love.creator ? (
                      <span className="block truncate text-xs text-muted-foreground">{love.creator}</span>
                    ) : null}
                  </span>
                  <span className="font-mono text-xs tabular-nums text-muted-foreground">
                    {love.rating}/10
                  </span>
                </li>
              ))}
            </ol>
          </section>

          <section
            aria-labelledby={`${detailsId}-taste-map`}
            className="border-t border-border/40 pt-4 sm:col-span-2 sm:grid sm:grid-cols-[minmax(12rem,0.8fr)_minmax(0,1.2fr)] sm:items-start sm:gap-6"
          >
            <div>
              <p
                id={`${detailsId}-taste-map`}
                className="text-xs font-medium uppercase tracking-[0.1em] text-muted-foreground"
              >
                The wider canon
              </p>
              <p className="mt-2 max-w-sm text-xs leading-relaxed text-muted-foreground">
                A living index of {totalWorks.toLocaleString()} works across the things I watch,
                play, read and keep in rotation.
              </p>
            </div>
            <ul className="mt-3 flex flex-wrap gap-1.5 sm:mt-0" aria-label="Taste regions">
              {regions.map((region) => (
                <li
                  key={region}
                  className="rounded-full border border-border/60 bg-[hsl(var(--muted))]/30 px-2.5 py-1 text-xs leading-tight text-muted-foreground"
                >
                  {region}
                </li>
              ))}
            </ul>
          </section>
        </div>
        </ShelfPanel>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

// Same drawer timing as the project rows: open settles, close is quicker.
const shelfOpenTransition = {
  height: { duration: 0.3, ease: [0.32, 0.72, 0, 1] as const },
  opacity: { duration: 0.2, ease: [0, 0, 0.2, 1] as const },
};
const shelfCloseTransition = {
  height: { duration: 0.22, ease: [0.32, 0.72, 0, 1] as const },
  opacity: { duration: 0.12, ease: [0.4, 0, 1, 1] as const },
};

function ShelfPanel({ id, instant, children }: { id: string; instant: boolean; children: ReactNode }) {
  const isPresent = useIsPresent();
  const ref = useRef<HTMLDivElement>(null);
  // A closing panel must not take focus or clicks while it collapses.
  useEffect(() => {
    ref.current?.toggleAttribute("inert", !isPresent);
  }, [isPresent]);

  return (
    <motion.div
      ref={ref}
      id={id}
      // Clipped on the vertical axis only, so rows that bleed into the gutter
      // keep their full width; the bottom slack leaves room for focus rings.
      className="-mb-1.5 [overflow-x:visible] [overflow-y:clip]"
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      // AnimatePresence keeps a leaving panel's old props, so how it was closed
      // (keyboard or pointer) arrives through `custom`, not `instant`.
      variants={{
        closed: (closeInstantly: boolean) => ({
          opacity: 0,
          height: 0,
          transition: closeInstantly ? { duration: 0 } : shelfCloseTransition,
        }),
      }}
      exit="closed"
      transition={instant ? { duration: 0 } : shelfOpenTransition}
    >
      <div className="pb-1.5 pt-5">{children}</div>
    </motion.div>
  );
}
