"use client";

import { memo, useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Pause, Play } from "lucide-react";
import { spring, tap } from "@/lib/motion";
import { formatClock, scrubStep, scrubTier } from "@/lib/scrub";
import { Readout, Study } from "./Study";

const SRC = "/craft/1kiss-hook.m4a";
const DURATION = 18;
// Loudness per slice of the clip, measured from the file when it was added.
const PEAKS = [
  0.55, 0.32, 0.34, 0.43, 0.45, 0.38, 0.36, 0.47, 0.7, 0.86, 0.92, 0.75, 0.68, 0.47, 0.35, 0.43, 0.47, 0.51, 0.7, 0.86,
  0.89, 0.84, 0.86, 0.56, 0.42, 0.35, 0.39, 0.43, 0.41, 0.36, 0.47, 0.7, 0.9, 0.97, 0.7, 0.71, 0.48, 0.43, 0.4, 0.41,
  0.56, 0.92, 0.93, 0.92, 0.82, 0.75, 0.49, 0.36, 0.32, 0.4, 0.48, 0.43, 0.38, 0.59, 0.88, 0.89, 0.89, 0.66, 0.55, 0.36,
  0.34, 0.42, 0.45, 0.47, 0.94, 0.9, 0.87, 0.74, 0.72, 0.5, 0.38, 0.35, 0.38, 0.43, 0.41, 0.39, 0.57, 0.91, 0.91, 0.96,
  0.68, 0.54, 0.38, 0.34, 0.42, 0.36, 0.41, 1.0, 0.84, 0.88, 0.81, 0.75, 0.43, 0.29, 0.32, 0.37, 0.39, 0.31, 0.33, 0.45,
  0.98, 0.86, 0.93, 0.66, 0.69, 0.52, 0.36, 0.34, 0.38, 0.41, 0.98, 0.88, 0.9, 0.85, 0.76, 0.51, 0.36, 0.33, 0.34, 0.33,
];

const Bars = memo(function Bars({ className }: { className: string }) {
  return (
    <div className="flex h-full items-center gap-px">
      {PEAKS.map((peak, index) => (
        <span key={index} className={`min-w-0 flex-1 rounded-full ${className}`} style={{ height: `${peak * 100}%` }} />
      ))}
    </div>
  );
});

type Mode = "paused" | "playing" | "scrubbing" | "ended" | "unavailable";

export function ScrubStudy() {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const audioRef = useRef<HTMLAudioElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState(0);
  const [mode, setMode] = useState<Mode>("paused");
  const [rateLabel, setRateLabel] = useState<string | null>(null);
  const [overshoot, setOvershoot] = useState(0);
  // The live gesture: where it started, and what to put back if it is cancelled.
  const drag = useRef<{
    pointerId: number;
    lastX: number;
    position: number;
    overshoot: number;
    before: { position: number; playing: boolean };
  } | null>(null);

  const playFrom = useCallback((from: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    const start = from >= DURATION ? 0 : from;
    // Before the file has loaded there is no timeline to seek, so the seek waits for it.
    if (audio.readyState >= 1) audio.currentTime = start;
    else audio.addEventListener("loadedmetadata", () => (audio.currentTime = start), { once: true });
    setPosition(start);
    setMode("playing");
    audio.play().catch(() => setMode("unavailable"));
  }, []);

  const pause = useCallback(() => {
    audioRef.current?.pause();
    setMode("paused");
  }, []);

  // While playing, the playhead is read from the audio clock each frame, never counted.
  useEffect(() => {
    if (mode !== "playing") return;
    let frame = requestAnimationFrame(function read() {
      const audio = audioRef.current;
      if (audio && audio.readyState >= 1) setPosition(Math.min(DURATION, audio.currentTime));
      frame = requestAnimationFrame(read);
    });
    return () => cancelAnimationFrame(frame);
  }, [mode]);

  const seek = (next: number) => {
    const clamped = Math.min(DURATION, Math.max(0, next));
    setPosition(clamped);
    const audio = audioRef.current;
    if (mode === "playing" && audio && audio.readyState >= 1) audio.currentTime = clamped;
    if (mode === "ended" && clamped < DURATION) setMode("paused");
  };

  const endGesture = (cancelled: boolean) => {
    const gesture = drag.current;
    if (!gesture) return;
    drag.current = null;
    setRateLabel(null);
    setOvershoot(0);
    const landing = cancelled ? gesture.before.position : gesture.position;
    setPosition(landing);
    if (gesture.before.playing && landing < DURATION) playFrom(landing);
    else setMode(landing >= DURATION ? "ended" : "paused");
  };

  const playing = mode === "playing";
  const fraction = position / DURATION;
  const stateText =
    mode === "scrubbing" ? `scrubbing at ${rateLabel ?? "full speed"}` : mode === "unavailable" ? "audio unavailable" : mode;

  return (
    <Study
      title="Find the moment"
      source="Liner"
      note="Grab the waveform anywhere. Pull the pointer away from the track and the same travel moves the playhead less, down to a tenth, so a moment can be found by hand. Letting go resumes whatever was happening before."
    >
      <audio
        ref={audioRef}
        src={SRC}
        preload="none"
        onEnded={() => {
          setPosition(DURATION);
          setMode("ended");
        }}
      />
      <div className="flex items-center gap-4">
        <motion.button
          type="button"
          onClick={() => (playing ? pause() : playFrom(position))}
          whileTap={shouldReduceMotion ? undefined : tap.press}
          transition={spring.snappy}
          aria-label={playing ? "Pause" : mode === "ended" ? "Play again" : "Play"}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[hsl(var(--border))] text-foreground transition-colors duration-150 hover:border-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
        >
          {playing ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4 translate-x-px" aria-hidden="true" />}
        </motion.button>

        <div
          ref={trackRef}
          role="slider"
          tabIndex={0}
          aria-label="Position in 1kiss"
          aria-valuemin={0}
          aria-valuemax={DURATION}
          aria-valuenow={Math.round(position * 10) / 10}
          aria-valuetext={`${formatClock(position)} of ${formatClock(DURATION)}`}
          className="relative h-16 min-w-0 flex-1 cursor-ew-resize touch-none select-none rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4"
          // A scrub must not start or extend a text selection; focus is given by hand instead.
          onMouseDown={(event) => event.preventDefault()}
          onPointerDown={(event) => {
            if (event.button !== 0 || drag.current) return;
            event.currentTarget.focus({ preventScroll: true });
            const rect = event.currentTarget.getBoundingClientRect();
            event.currentTarget.setPointerCapture(event.pointerId);
            const before = { position, playing };
            if (playing) audioRef.current?.pause();
            const start = Math.min(DURATION, Math.max(0, ((event.clientX - rect.left) / rect.width) * DURATION));
            drag.current = { pointerId: event.pointerId, lastX: event.clientX, position: start, overshoot: 0, before };
            setPosition(start);
            setMode("scrubbing");
            setRateLabel(scrubTier(0).label);
          }}
          onPointerMove={(event) => {
            const gesture = drag.current;
            if (!gesture || event.pointerId !== gesture.pointerId) return;
            const rect = event.currentTarget.getBoundingClientRect();
            const tier = scrubTier(event.clientY - (rect.top + rect.height / 2));
            const step = scrubStep(gesture.position, gesture.overshoot, event.clientX - gesture.lastX, rect.width, DURATION, tier.rate);
            gesture.lastX = event.clientX;
            gesture.position = step.position;
            gesture.overshoot = step.overshootPx;
            setPosition(step.position);
            setOvershoot(step.overshootPx);
            setRateLabel(tier.label);
          }}
          onPointerUp={(event) => {
            if (event.pointerId === drag.current?.pointerId) endGesture(false);
          }}
          onPointerCancel={(event) => {
            if (event.pointerId === drag.current?.pointerId) endGesture(true);
          }}
          onKeyDown={(event) => {
            const step = event.shiftKey ? 0.1 : 1;
            const moves: Record<string, number> = {
              ArrowRight: position + step,
              ArrowUp: position + step,
              ArrowLeft: position - step,
              ArrowDown: position - step,
              PageUp: position + 5,
              PageDown: position - 5,
              Home: 0,
              End: DURATION,
            };
            if (!(event.key in moves)) return;
            event.preventDefault();
            seek(moves[event.key]);
          }}
        >
          {/* The track leans a few pixels when pushed past an end, then settles back. */}
          <div
            className={`absolute inset-0 ${mode === "scrubbing" ? "" : "motion-safe:transition-transform motion-safe:duration-150"}`}
            style={{ transform: `translateX(${overshoot}px)` }}
          >
            <Bars className="bg-muted-foreground/30" />
            <div className="absolute inset-0" style={{ clipPath: `inset(0 ${(1 - fraction) * 100}% 0 0)` }}>
              <Bars className="bg-accent" />
            </div>
            <span
              aria-hidden="true"
              className="absolute inset-y-0 w-px bg-foreground"
              style={{ left: `${fraction * 100}%` }}
            />
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 pl-[3.75rem]">
        <Readout>
          {formatClock(position, true)} / {formatClock(DURATION)} · {stateText}
        </Readout>
        <p className="text-xs text-muted-foreground">1kiss (hook), Maxwell Young</p>
      </div>
      <p className="mt-1 pl-[3.75rem] text-xs text-muted-foreground">
        Keyboard: arrows move a second, Shift with arrows a tenth.
      </p>
      <span className="sr-only" aria-live="polite">
        {mode === "unavailable" ? "Audio could not be played." : ""}
      </span>
    </Study>
  );
}
