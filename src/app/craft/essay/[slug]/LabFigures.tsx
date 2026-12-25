"use client";

import { useEffect, useRef, useState } from "react";
import { Box, Cable, Play, RotateCcw, Smartphone, Square, Unplug, UserCheck } from "lucide-react";

const panel =
  "my-10 overflow-hidden rounded-2xl border border-border bg-card text-sm text-foreground shadow-sm";
const control =
  "min-h-11 rounded-lg px-3 text-xs font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-safe:transition-colors motion-safe:active:scale-[0.98] hover:bg-muted";
const label = "text-[11px] font-mono uppercase tracking-[0.08em] text-muted-foreground";

const FRAME_COUNT = 36;
const TARGET_AVG_MS = 12;
const BUDGET_MS = 1000 / 60;
const SPIKE_INDEX = 23; // Frame 24 (1-indexed)
const CHART_MAX_MS = 64;

const PRESETS = [
  { label: "Even (12 ms)", peak: 12 },
  { label: "Spike (48 ms)", peak: 48 },
  { label: "Freeze (60 ms)", peak: 60 },
] as const;

export function FrameBudget() {
  const [peak, setPeak] = useState(48);
  const [replaying, setReplaying] = useState(false);
  const [playFrame, setPlayFrame] = useState<number | null>(null);
  const [hoveredFrame, setHoveredFrame] = useState<number | null>(null);
  const timerRef = useRef<number | null>(null);

  const rest = (FRAME_COUNT * TARGET_AVG_MS - peak) / (FRAME_COUNT - 1);
  const refreshesHeld = Math.max(1, Math.ceil(peak / BUDGET_MS));
  const missedRefreshes = Math.max(0, refreshesHeld - 1);
  const overBudget = peak > BUDGET_MS;

  useEffect(() => {
    if (!replaying) {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      return;
    }

    // Step through each frame using a 3x slow-motion time scale so a single 48 ms stutter is visibly felt.
    const current = playFrame ?? 0;
    const ms = current === SPIKE_INDEX ? peak : rest;
    const visualDelayMs = Math.max(40, Math.round(Math.ceil(ms / BUDGET_MS) * BUDGET_MS * 3.5));

    timerRef.current = window.setTimeout(() => {
      if (current >= FRAME_COUNT - 1) {
        setReplaying(false);
        setPlayFrame(null);
      } else {
        setPlayFrame(current + 1);
      }
    }, visualDelayMs);

    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [replaying, playFrame, peak, rest]);

  const toggleReplay = () => {
    if (replaying) {
      setReplaying(false);
      setPlayFrame(null);
    } else {
      setPlayFrame(0);
      setReplaying(true);
    }
  };

  const activeFrame = playFrame ?? hoveredFrame;
  const activeMs =
    activeFrame === null ? null : activeFrame === SPIKE_INDEX ? peak : rest;

  const budgetPct = (BUDGET_MS / CHART_MAX_MS) * 100;

  return (
    <figure className={panel} aria-label="Frame preparation time">
      <div className="p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className={label}>01 / One swipe · 36 frames</span>
          <span className={label}>60 Hz · 16.7 ms budget</span>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-4 border-y border-border/60 py-4 tabular-nums">
          <div>
            <span className="block text-xs text-muted-foreground">Average</span>
            <strong className="mt-0.5 block text-xl sm:text-2xl font-medium tracking-tight">
              12.0 ms
            </strong>
          </div>
          <div>
            <span className="block text-xs text-muted-foreground">Slowest</span>
            <strong
              className={`mt-0.5 block text-xl sm:text-2xl font-medium tracking-tight ${
                overBudget ? "text-accent" : "text-foreground"
              }`}
            >
              {peak} ms
            </strong>
          </div>
          <div>
            <span className="block text-xs text-muted-foreground">Missed</span>
            <strong
              className={`mt-0.5 block text-xl sm:text-2xl font-medium tracking-tight ${
                missedRefreshes > 0 ? "text-accent" : "text-foreground"
              }`}
            >
              {missedRefreshes} {missedRefreshes === 1 ? "drop" : "drops"}
            </strong>
          </div>
        </div>

        {/* Chart area with explicit Y-axis ticks and non-overlapping 16.7 ms threshold pill */}
        <div className="mt-6">
          <div className="mb-1.5 flex items-center justify-between text-[11px] font-mono text-muted-foreground tabular-nums">
            <span className="h-4">
              {activeFrame !== null && activeMs !== null
                ? `Frame ${activeFrame + 1}: ${activeMs.toFixed(1)} ms${
                    activeFrame === SPIKE_INDEX && overBudget
                      ? ` (${refreshesHeld}× refresh)`
                      : ""
                  }`
                : "Hover a bar or replay to see frame 24 stall"}
            </span>
            <span className={overBudget ? "text-accent" : "text-muted-foreground"}>
              {overBudget ? "↓ Reversal spike (#24)" : "Flat budget"}
            </span>
          </div>

          <div
            className="relative flex h-40 items-end gap-[3px] border-b border-border pt-4"
            onMouseLeave={() => setHoveredFrame(null)}
          >
            {/* Subtle 48 ms guide */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 border-t border-dotted border-border/70"
              style={{ bottom: `${(48 / CHART_MAX_MS) * 100}%` }}
            >
              <span className="absolute -top-2.5 right-0 bg-card/95 pl-1.5 font-mono text-[10px] text-muted-foreground/70">
                48 ms
              </span>
            </div>

            {/* 16.7 ms refresh budget line */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 z-10 border-t border-dashed border-foreground/45"
              style={{ bottom: `${budgetPct}%` }}
            >
              <span className="absolute -top-2.5 right-0 rounded bg-card/95 px-1.5 font-mono text-[10px] font-medium text-foreground/80">
                16.7 ms
              </span>
            </div>

            {Array.from({ length: FRAME_COUNT }, (_, i) => {
              const isSpike = i === SPIKE_INDEX;
              const value = isSpike ? peak : rest;
              const pct = (value / CHART_MAX_MS) * 100;
              const isActive = activeFrame === i;
              const barColor = isSpike
                ? overBudget
                  ? "bg-accent"
                  : "bg-foreground/75"
                : isActive
                  ? "bg-foreground"
                  : "bg-foreground/35 hover:bg-foreground/60";

              return (
                <div
                  key={i}
                  onMouseEnter={() => setHoveredFrame(i)}
                  className="relative flex h-full min-w-0 flex-1 items-end"
                >
                  <span
                    className={`block w-full rounded-t-[2px] motion-safe:transition-[height,background-color,opacity] duration-150 ${barColor} ${
                      playFrame !== null && !isActive ? "opacity-45" : "opacity-100"
                    }`}
                    style={{ height: `${pct}%` }}
                  />
                  {playFrame === i && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-2 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-accent"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Presets + Replay strip */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
          <div role="group" aria-label="Frame distribution presets" className="flex flex-wrap gap-1.5">
            {PRESETS.map((preset) => {
              const selected = peak === preset.peak;
              return (
                <button
                  key={preset.label}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setPeak(preset.peak)}
                  className={`min-h-9 rounded-md border px-2.5 font-mono text-[11px] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                    selected
                      ? "border-foreground bg-foreground text-background"
                      : "border-border bg-background text-muted-foreground hover:border-foreground/40 hover:text-foreground"
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={toggleReplay}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-border bg-background px-3 font-mono text-[11px] text-foreground transition-colors hover:border-foreground/40 hover:bg-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {replaying ? (
              <>
                <Square className="h-3 w-3 fill-current" aria-hidden="true" />
                Stop replay
              </>
            ) : (
              <>
                <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                Feel 3× slow-mo
              </>
            )}
          </button>
        </div>

        {/* Slider */}
        <label className="mt-3 block">
          <span className="sr-only">Slowest frame in milliseconds</span>
          <input
            type="range"
            min="12"
            max="60"
            value={peak}
            onChange={(e) => setPeak(Number(e.target.value))}
            aria-valuetext={`${peak} milliseconds`}
            className="block h-11 w-full cursor-pointer accent-accent"
          />
          <span className="flex justify-between font-mono text-[11px] text-muted-foreground">
            <span>12 ms (even)</span>
            <span>60 ms (one long frame)</span>
          </span>
        </label>
      </div>

      <figcaption className="border-t border-border bg-muted/40 px-5 py-4 sm:px-7">
        <span aria-live="polite" className="block text-foreground">
          {overBudget
            ? `Frame 24 takes ${(peak / BUDGET_MS).toFixed(1)} refresh intervals (${missedRefreshes} dropped ${
                missedRefreshes === 1 ? "refresh" : "refreshes"
              }), while the mean stays pinned at 12.0 ms.`
            : "All 36 frames finish inside the 16.7 ms refresh budget."}
        </span>
        <span className="mt-1 block text-xs text-muted-foreground">
          Constant 432 ms total work redistributed across 36 frames (other 35 frames: {rest.toFixed(1)} ms each).
        </span>
      </figcaption>
    </figure>
  );
}

export function LabPath() {
  const [online, setOnline] = useState(true);
  const [optional, setOptional] = useState(false);
  const blocked = !online && !optional;
  const Plug = online ? Unplug : Cable;

  return (
    <figure className={panel} aria-label="Release dependencies">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 px-5 py-4 sm:px-7">
        <span className={label}>02 / Release path</span>
        <div
          role="group"
          aria-label="Lab role in release workflow"
          className="inline-flex rounded-xl border border-border bg-muted/60 p-1"
        >
          {(["Required", "Optional"] as const).map((name, i) => {
            const active = optional === Boolean(i);
            return (
              <button
                key={name}
                type="button"
                aria-pressed={active}
                onClick={() => setOptional(Boolean(i))}
                className={`${control} min-h-9 px-3.5 ${
                  active
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Aspect-true SVG diagram so strokes and node anchors stay exact at every width */}
      <div className="relative bg-[radial-gradient(hsl(var(--foreground)/0.09)_0.85px,transparent_0.85px)] [background-size:14px_14px] px-4 py-7 sm:px-8 sm:py-9">
        <svg
          viewBox="0 0 600 210"
          className="mx-auto block w-full max-w-[560px] overflow-visible"
          role="img"
          aria-label={
            blocked
              ? "Build cannot reach Review because the required Lab is offline."
              : optional && !online
                ? "Build reaches Review directly along the optional path while the Lab is offline."
                : optional
                  ? "Build reaches Review directly and also sends evidence to the online Lab."
                  : "Build passes through the online Lab before reaching Review."
          }
        >
          <defs>
            <marker
              id="arrow-solid"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 1 1.5 L 8.5 5 L 1 8.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </marker>
            <marker
              id="arrow-accent"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 1 1.5 L 8.5 5 L 1 8.5" fill="none" stroke="hsl(var(--accent))" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </marker>
          </defs>

          {/* Upper direct path when Lab is Optional */}
          {optional && (
            <g>
              <path
                d="M 98 92 C 138 92, 138 30, 198 30 L 402 30 C 462 30, 462 92, 500 92"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                markerEnd="url(#arrow-solid)"
              />
              <rect x="234" y="16" width="132" height="26" rx="13" fill="hsl(var(--card))" stroke="hsl(var(--border))" />
              <text
                x="300"
                y="33"
                textAnchor="middle"
                className="fill-foreground font-mono text-[10px] uppercase tracking-[0.08em]"
              >
                Direct review
              </text>
            </g>
          )}

          {/* Build -> Lab segment */}
          <path
            d="M 102 108 L 260 108"
            fill="none"
            stroke={online ? "currentColor" : "hsl(var(--accent))"}
            strokeWidth="2"
            strokeDasharray={online ? undefined : "5 5"}
            markerEnd={online ? "url(#arrow-solid)" : "url(#arrow-accent)"}
          />

          {/* Lab -> Review segment */}
          {!optional ? (
            <path
              d="M 336 108 L 496 108"
              fill="none"
              stroke={blocked ? "hsl(var(--muted-foreground))" : "currentColor"}
              strokeOpacity={blocked ? 0.35 : 1}
              strokeWidth="2"
              strokeDasharray={blocked ? "5 5" : undefined}
              markerEnd={blocked ? undefined : "url(#arrow-solid)"}
            />
          ) : (
            <path
              d="M 336 122 C 388 156, 446 156, 496 122"
              fill="none"
              stroke="hsl(var(--muted-foreground))"
              strokeOpacity={online ? 0.65 : 0.25}
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
          )}

          {/* Break cross on blocked path */}
          {blocked && (
            <g transform="translate(416, 108)">
              <circle r="11" fill="hsl(var(--card))" stroke="hsl(var(--accent))" strokeWidth="1.5" />
              <path d="M -4 -4 L 4 4 M 4 -4 L -4 4" stroke="hsl(var(--accent))" strokeWidth="1.8" strokeLinecap="round" />
            </g>
          )}

          {/* Optional evidence note */}
          {optional && (
            <text
              x="416"
              y="162"
              textAnchor="middle"
              className="fill-muted-foreground font-mono text-[10px]"
            >
              {online ? "Evidence attached" : "Evidence missing"}
            </text>
          )}

          {/* Node 1: Build */}
          <g transform="translate(68, 108)">
            <rect x="-30" y="-30" width="60" height="60" rx="16" fill="hsl(var(--card))" stroke="hsl(var(--border))" strokeWidth="1.5" />
            <g transform="translate(-12, -12)" className="text-foreground">
              <Box size={24} strokeWidth={1.6} />
            </g>
            <text y="50" textAnchor="middle" className="fill-foreground text-[13px] font-medium">
              Build
            </text>
            <text y="68" textAnchor="middle" className="fill-muted-foreground font-mono text-[10px] uppercase tracking-[0.08em]">
              Ready
            </text>
          </g>

          {/* Node 2: Lab */}
          <g transform="translate(300, 108)">
            <rect
              x="-30"
              y="-30"
              width="60"
              height="60"
              rx="16"
              fill="hsl(var(--card))"
              stroke={online ? "hsl(var(--border))" : "hsl(var(--accent))"}
              strokeWidth={online ? "1.5" : "2"}
            />
            <g transform="translate(-12, -12)" className={online ? "text-foreground" : "text-accent"}>
              <Smartphone size={24} strokeWidth={1.6} />
            </g>
            <text y="50" textAnchor="middle" className="fill-foreground text-[13px] font-medium">
              Lab
            </text>
            <text
              y="68"
              textAnchor="middle"
              className={`font-mono text-[10px] uppercase tracking-[0.08em] ${
                online ? "fill-muted-foreground" : "fill-accent font-medium"
              }`}
            >
              {online ? "Online" : "Offline"}
            </text>
          </g>

          {/* Node 3: Review */}
          <g transform="translate(532, 108)">
            <rect
              x="-30"
              y="-30"
              width="60"
              height="60"
              rx="16"
              fill="hsl(var(--card))"
              stroke={blocked ? "hsl(var(--accent))" : "hsl(var(--border))"}
              strokeDasharray={blocked ? "4 3" : undefined}
              strokeWidth="1.5"
            />
            <g transform="translate(-12, -12)" className={blocked ? "text-muted-foreground" : "text-foreground"}>
              <UserCheck size={24} strokeWidth={1.6} />
            </g>
            <text y="50" textAnchor="middle" className="fill-foreground text-[13px] font-medium">
              Review
            </text>
            <text
              y="68"
              textAnchor="middle"
              className={`font-mono text-[10px] uppercase tracking-[0.08em] ${
                blocked ? "fill-accent font-medium" : "fill-muted-foreground"
              }`}
            >
              {blocked ? "Blocked" : "Open"}
            </text>
          </g>
        </svg>
      </div>

      <figcaption className="flex flex-wrap items-center gap-3 border-t border-border bg-muted/40 px-5 py-4 sm:px-7">
        <button
          type="button"
          onClick={() => setOnline(!online)}
          className={`${control} inline-flex items-center gap-2 border bg-card shadow-sm ${
            online
              ? "border-border text-foreground hover:border-accent/50"
              : "border-accent/50 text-accent"
          }`}
        >
          <Plug size={15} aria-hidden="true" />
          {online ? "Unplug lab" : "Reconnect lab"}
        </button>
        {(!online || optional) && (
          <button
            type="button"
            onClick={() => {
              setOnline(true);
              setOptional(false);
            }}
            className={`${control} inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground`}
            aria-label="Reset diagram"
          >
            <RotateCcw size={14} aria-hidden="true" />
            Reset
          </button>
        )}
        <span className="min-w-[14rem] flex-1 text-foreground" aria-live="polite">
          {blocked
            ? "Review is waiting on a machine that is offline."
            : optional
              ? online
                ? "Review runs directly; the lab attaches device evidence alongside."
                : "Review stays open. The missing device check is visible, not a dead stop."
              : "Every build has to pass through the lab before review."}
        </span>
      </figcaption>
    </figure>
  );
}
