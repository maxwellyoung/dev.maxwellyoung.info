"use client";

import { useEffect, useRef, useState } from "react";
import { Box, Cable, Play, RotateCcw, Smartphone, Square, Unplug, UserCheck, UserX } from "lucide-react";

const panel =
  "my-10 overflow-hidden rounded-2xl border border-border bg-card text-sm text-foreground shadow-sm";
const control =
  "min-h-11 rounded-lg px-3 text-xs font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-safe:transition-colors motion-safe:active:scale-[0.98]";
const label = "text-[11px] font-mono uppercase tracking-[0.08em] text-muted-foreground";

const FRAME_COUNT = 36;
const TARGET_AVG_MS = 12;
const BUDGET_MS = 1000 / 60;
const SPIKE_INDEX = 23; // Frame 24 (1-indexed)
const CHART_MAX_MS = 60;
const NBSP = "\u00A0";

const PRESETS = [
  { label: "Even", detail: `12${NBSP}ms`, peak: 12 },
  { label: "Spike", detail: `48${NBSP}ms`, peak: 48 },
  { label: "Freeze", detail: `60${NBSP}ms`, peak: 60 },
] as const;

export function FrameBudget() {
  const [peak, setPeak] = useState(48);
  const [replaying, setReplaying] = useState(false);
  const [playFrame, setPlayFrame] = useState<number | null>(null);
  const [selectedFrame, setSelectedFrame] = useState<number | null>(null);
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

    // Step across frames at ~3.5x slow motion so the stall on frame 24 is visibly felt.
    const current = playFrame ?? 0;
    const ms = current === SPIKE_INDEX ? peak : rest;
    const visualDelayMs = Math.max(44, Math.round(Math.ceil(ms / BUDGET_MS) * BUDGET_MS * 3.5));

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
      setSelectedFrame(null);
      setPlayFrame(0);
      setReplaying(true);
    }
  };

  const activeFrame = playFrame ?? selectedFrame;
  const activeMs =
    activeFrame === null ? null : activeFrame === SPIKE_INDEX ? peak : rest;

  const budgetPct = (BUDGET_MS / CHART_MAX_MS) * 100;
  const twoRefreshPct = ((BUDGET_MS * 2) / CHART_MAX_MS) * 100;
  const spikeLeftPct = ((SPIKE_INDEX + 0.5) / FRAME_COUNT) * 100;
  const sliderPct = ((peak - 12) / (60 - 12)) * 100;

  // Vsync boundaries crossed by the spike bar (16.7 ms, 33.3 ms, 50.0 ms).
  const spikeSlices = [1, 2, 3]
    .map((n) => n * BUDGET_MS)
    .filter((ms) => ms < peak - 1.5)
    .map((ms) => (ms / peak) * 100);

  return (
    <figure className={panel} aria-label="Frame preparation time">
      <div className="p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className={label}>01 / One swipe · 36 frames</span>
          <span className={label}>60 Hz · 16.7{NBSP}ms budget</span>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-3 sm:gap-4 border-y border-border/60 py-4 tabular-nums">
          <div>
            <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
              Average
              <span className="hidden sm:inline rounded bg-muted px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
                Fixed
              </span>
            </span>
            <strong className="mt-0.5 block text-xl sm:text-2xl font-medium tracking-tight">
              12.0{NBSP}ms
            </strong>
          </div>
          <div>
            <span className="block text-xs text-muted-foreground">Slowest</span>
            <strong
              className={`mt-0.5 block text-xl sm:text-2xl font-medium tracking-tight ${
                overBudget ? "text-accent" : "text-foreground"
              }`}
            >
              {peak}{NBSP}ms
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

        {/* Status line + spatially anchored spike marker */}
        <div className="mt-5">
          <p className="min-h-5 font-mono text-[11px] leading-5 text-muted-foreground tabular-nums">
            {activeFrame !== null && activeMs !== null
              ? `Frame ${activeFrame + 1}: ${activeMs.toFixed(1)}${NBSP}ms${
                  activeFrame === SPIKE_INDEX && overBudget
                    ? ` (${refreshesHeld}× refresh · ${missedRefreshes} dropped)`
                    : " (within budget)"
                }`
              : overBudget
                ? "Replay in slow-mo or drag the slider to watch the mean stay flat."
                : "Flat budget. Drag right or pick Spike to see one frame stall the swipe."}
          </p>

          {/* Anchored reversal callout directly over bar #24 */}
          <div className="relative mt-2 h-5">
            {overBudget && (
              <span
                className="pointer-events-none absolute top-0 -translate-x-1/2 whitespace-nowrap font-mono text-[10px] font-medium text-accent"
                style={{ left: `${spikeLeftPct}%` }}
              >
                #24 · {peak}{NBSP}ms ↓
              </span>
            )}
          </div>

          {/* Exact 0..60 ms plot box with zero vertical padding so guide percentages match bar heights to the pixel */}
          <div
            className="relative flex h-40 items-end gap-[3px] border-b border-border"
            onMouseLeave={() => setSelectedFrame(null)}
          >
            {/* 60 ms ceiling guide */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 border-t border-dotted border-foreground/20"
            >
              <span className="absolute -top-2 right-0 rounded bg-card/95 pl-1.5 font-mono text-[10px] text-muted-foreground">
                60{NBSP}ms
              </span>
            </div>

            {/* 33.3 ms (2x refresh) subtle guide */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 border-t border-dotted border-foreground/15"
              style={{ bottom: `${twoRefreshPct}%` }}
            >
              <span className="absolute -top-2 right-0 rounded bg-card/95 pl-1.5 font-mono text-[10px] text-muted-foreground/75">
                33.3{NBSP}ms
              </span>
            </div>

            {/* 16.7 ms refresh budget line */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 z-10 border-t border-dashed border-foreground/45"
              style={{ bottom: `${budgetPct}%` }}
            >
              <span className="absolute -top-2.5 right-0 rounded bg-card/95 px-1.5 font-mono text-[10px] font-medium text-foreground/85">
                16.7{NBSP}ms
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
                  : "bg-foreground/60"
                : isActive
                  ? "bg-foreground"
                  : "bg-foreground/30 hover:bg-foreground/55";

              return (
                <div
                  key={i}
                  onMouseEnter={() => setSelectedFrame(i)}
                  onClick={() => setSelectedFrame(i)}
                  className="relative flex h-full min-w-0 flex-1 items-end"
                >
                  <span
                    className={`relative block w-full overflow-hidden rounded-t-[2px] motion-safe:transition-[height,background-color,opacity] duration-150 ${barColor} ${
                      playFrame !== null && !isActive ? "opacity-40" : "opacity-100"
                    }`}
                    style={{ height: `${pct}%` }}
                  >
                    {/* Vsync slice ticks inside the spike bar showing missed refresh boundaries */}
                    {isSpike &&
                      overBudget &&
                      spikeSlices.map((slicePct) => (
                        <span
                          key={slicePct}
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 border-t border-card/80"
                          style={{ bottom: `${slicePct}%` }}
                        />
                      ))}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Synchronized scroll-cadence track so replay makes the hitch visually tangible */}
          <div
            aria-hidden="true"
            className="relative mt-2.5 h-2 rounded-full bg-muted/80 border border-border/60 overflow-hidden"
          >
            <div
              className={`absolute top-1/2 h-2 w-4 -translate-y-1/2 -translate-x-1/2 rounded-full transition-colors ${
                playFrame === SPIKE_INDEX && overBudget
                  ? "bg-accent"
                  : playFrame !== null
                    ? "bg-foreground"
                    : "bg-foreground/25"
              }`}
              style={{
                left: `${(((playFrame ?? 0) + 0.5) / FRAME_COUNT) * 100}%`,
              }}
            />
          </div>
        </div>

        {/* Presets (single 3-col segmented row on every viewport) + distinct replay transport */}
        <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div
            role="group"
            aria-label="Frame distribution presets"
            className="grid grid-cols-3 rounded-xl border border-border bg-muted/60 p-1"
          >
            {PRESETS.map((preset) => {
              const selected = peak === preset.peak;
              return (
                <button
                  key={preset.label}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setPeak(preset.peak)}
                  className={`min-h-9 rounded-lg px-2.5 font-mono text-[11px] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                    selected
                      ? "bg-foreground text-background shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <span>{preset.label}</span>
                  <span className="hidden sm:inline opacity-75"> · {preset.detail}</span>
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={toggleReplay}
            className={`inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border px-3.5 font-mono text-[11px] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
              replaying
                ? "border-accent bg-accent/10 text-accent"
                : "border-border bg-background text-foreground hover:border-foreground/40 hover:bg-muted"
            }`}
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

        {/* Theme-consistent slider (monochrome in Even state, crimson only when over budget) */}
        <label className="mt-4 block">
          <span className="sr-only">Slowest frame in milliseconds</span>
          <input
            type="range"
            min="12"
            max="60"
            value={peak}
            onChange={(e) => setPeak(Number(e.target.value))}
            aria-valuetext={`${peak} milliseconds`}
            className={`block h-2 w-full cursor-pointer appearance-none rounded-full my-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent ${
              overBudget ? "accent-accent" : "accent-foreground"
            }`}
            style={{
              background: `linear-gradient(to right, ${
                overBudget ? "hsl(var(--accent))" : "hsl(var(--foreground))"
              } 0%, ${
                overBudget ? "hsl(var(--accent))" : "hsl(var(--foreground))"
              } ${sliderPct}%, hsl(var(--border)) ${sliderPct}%, hsl(var(--border)) 100%)`,
            }}
          />
          <span className="flex justify-between font-mono text-[11px] text-muted-foreground">
            <span>12{NBSP}ms (even)</span>
            <span>60{NBSP}ms (one long frame)</span>
          </span>
        </label>
      </div>

      {/* Fixed min-height prevents essay prose below from jumping when toggling presets */}
      <figcaption className="min-h-[5.5rem] border-t border-border bg-muted/40 px-5 py-4 sm:px-7">
        <span aria-live="polite" className="block text-foreground leading-snug">
          {overBudget
            ? `Frame 24 holds for ${(peak / BUDGET_MS).toFixed(1)} refreshes (${missedRefreshes} dropped), while the mean stays at 12.0${NBSP}ms.`
            : `All 36 frames finish inside the 16.7${NBSP}ms refresh budget with zero dropped refreshes.`}
        </span>
        <span className="mt-1.5 block text-xs text-muted-foreground">
          Constant 432{NBSP}ms of work across 36 frames (other 35 frames: {rest.toFixed(1)}{NBSP}ms each).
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
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-border/60 px-5 py-4 sm:px-7">
        <span className={label}>02 / Release path</span>
        <div
          role="group"
          aria-label="Lab role in release workflow"
          className="grid grid-cols-2 sm:inline-flex rounded-xl border border-border bg-muted/60 p-1"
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
                    ? "bg-foreground text-background shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Compact, aspect-true SVG with crisp pills and matched arrowhead standoffs */}
      <div className="relative bg-[radial-gradient(hsl(var(--foreground)/0.09)_0.85px,transparent_0.85px)] [background-size:14px_14px] px-3 py-6 sm:px-8 sm:py-8">
        <svg
          viewBox="0 0 540 206"
          className="mx-auto block w-full max-w-[540px] overflow-visible"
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
              <path
                d="M 1 1.5 L 8.5 5 L 1 8.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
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
              <path
                d="M 1 1.5 L 8.5 5 L 1 8.5"
                fill="none"
                stroke="hsl(var(--accent))"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </marker>
          </defs>

          {/* Upper direct path when Lab is Optional (flat horizontal entry tangent matching Build -> Lab standoff) */}
          {optional && (
            <g>
              <path
                d="M 96 90 C 132 90, 134 26, 184 26 L 356 26 C 406 26, 408 90, 440 90"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                markerEnd="url(#arrow-solid)"
              />
              <rect
                x="204"
                y="12"
                width="132"
                height="28"
                rx="14"
                fill="hsl(var(--card))"
                stroke="hsl(var(--border))"
                strokeWidth="1.2"
              />
              <text
                x="270"
                y="30"
                textAnchor="middle"
                className="fill-foreground font-mono text-[10.5px] font-medium uppercase tracking-[0.08em]"
              >
                Direct review
              </text>
            </g>
          )}

          {/* Build -> Lab segment */}
          <path
            d="M 96 106 L 232 106"
            fill="none"
            stroke={online ? "currentColor" : "hsl(var(--accent))"}
            strokeOpacity={optional && !online ? 0.65 : 1}
            strokeWidth={optional && !online ? "1.75" : "2"}
            strokeDasharray={online ? undefined : "5 5"}
            markerEnd={online ? "url(#arrow-solid)" : "url(#arrow-accent)"}
          />

          {/* Lab -> Review segment */}
          {!optional ? (
            <path
              d="M 308 106 L 440 106"
              fill="none"
              stroke={blocked ? "hsl(var(--muted-foreground))" : "currentColor"}
              strokeOpacity={blocked ? 0.45 : 1}
              strokeWidth="2"
              strokeDasharray={blocked ? "5 5" : undefined}
              markerEnd={blocked ? undefined : "url(#arrow-solid)"}
            />
          ) : (
            <g>
              <path
                d="M 308 118 C 350 154, 398 154, 440 118"
                fill="none"
                stroke="hsl(var(--muted-foreground))"
                strokeOpacity={online ? 0.7 : 0.45}
                strokeWidth="1.6"
                strokeDasharray="4 4"
              />
              {/* Frosted pill clears the dashed arc completely */}
              <rect
                x="312"
                y="148"
                width="124"
                height="24"
                rx="12"
                fill="hsl(var(--card))"
                stroke="hsl(var(--border))"
                strokeWidth="1"
              />
              <text
                x="374"
                y="164"
                textAnchor="middle"
                className="fill-muted-foreground font-mono text-[10.5px]"
              >
                {online ? "Evidence attached" : "Evidence missing"}
              </text>
            </g>
          )}

          {/* Break cross on blocked path */}
          {blocked && (
            <g transform="translate(374, 106)">
              <circle r="12" fill="hsl(var(--card))" stroke="hsl(var(--accent))" strokeWidth="1.6" />
              <path d="M -4 -4 L 4 4 M 4 -4 L -4 4" stroke="hsl(var(--accent))" strokeWidth="1.9" strokeLinecap="round" />
            </g>
          )}

          {/* Node 1: Build */}
          <g transform="translate(64, 106)">
            <rect x="-30" y="-30" width="60" height="60" rx="16" fill="hsl(var(--card))" stroke="hsl(var(--border))" strokeWidth="1.5" />
            <g transform="translate(-12, -12)" className="text-foreground">
              <Box size={24} strokeWidth={1.6} />
            </g>
            <text y="50" textAnchor="middle" className="fill-foreground text-[13.5px] font-medium">
              Build
            </text>
            <text y="68" textAnchor="middle" className="fill-muted-foreground font-mono text-[10.5px] uppercase tracking-[0.08em]">
              Ready
            </text>
          </g>

          {/* Node 2: Lab */}
          <g transform="translate(270, 106)">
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
            <text y="50" textAnchor="middle" className="fill-foreground text-[13.5px] font-medium">
              Lab
            </text>
            <text
              y="68"
              textAnchor="middle"
              className={`font-mono text-[10.5px] uppercase tracking-[0.08em] ${
                online ? "fill-muted-foreground" : "fill-accent font-medium"
              }`}
            >
              {online ? "Online" : "Offline"}
            </text>
          </g>

          {/* Node 3: Review */}
          <g transform="translate(476, 106)">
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
            <g transform="translate(-12, -12)" className={blocked ? "text-accent" : "text-foreground"}>
              {blocked ? <UserX size={24} strokeWidth={1.6} /> : <UserCheck size={24} strokeWidth={1.6} />}
            </g>
            <text y="50" textAnchor="middle" className="fill-foreground text-[13.5px] font-medium">
              Review
            </text>
            <text
              y="68"
              textAnchor="middle"
              className={`font-mono text-[10.5px] uppercase tracking-[0.08em] ${
                blocked ? "fill-accent font-medium" : "fill-muted-foreground"
              }`}
            >
              {blocked ? "Blocked" : "Open"}
            </text>
          </g>
        </svg>
      </div>

      {/* Fixed min-height prevents essay prose below from jumping when toggling Required/Optional/Offline */}
      <figcaption className="flex min-h-[5.25rem] flex-wrap items-center gap-3 border-t border-border bg-muted/40 px-5 py-4 sm:px-7">
        <button
          type="button"
          onClick={() => setOnline(!online)}
          className={`${control} inline-flex items-center gap-2 border shadow-sm ${
            online
              ? "border-border bg-card text-foreground hover:border-accent/50 hover:text-accent"
              : "border-foreground bg-foreground text-background hover:opacity-90"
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
            className={`${control} inline-flex items-center gap-1.5 text-muted-foreground hover:bg-muted hover:text-foreground`}
            aria-label="Reset diagram"
          >
            <RotateCcw size={14} aria-hidden="true" />
            Reset
          </button>
        )}
        <span className="min-w-[14rem] flex-1 text-foreground leading-snug" aria-live="polite">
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
