"use client";

import { memo, useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Pause, Play } from "lucide-react";
import { spring, tap } from "@/lib/motion";
import { SCRUB_BOUNDARIES, formatClock, formatClockFine, scrubMove, scrubStep, scrubTier, settleAtEnd } from "@/lib/scrub";
import { Readout, Study, StudyToggle, useSamePress } from "./Study";

// How long playback may stay silent before the readout admits it is waiting.
const LOADING_AFTER_MS = 150;
const SLIDER_KEYS = new Set(["ArrowRight", "ArrowUp", "ArrowLeft", "ArrowDown", "PageUp", "PageDown", "Home", "End"]);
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
        <span key={index} className={`min-w-0 flex-1 rounded-full max-sm:even:hidden ${className}`} style={{ height: `${peak * 100}%` }} />
      ))}
    </div>
  );
});

// A little past the last rate change, so the line visibly crosses it.
const GUIDE_REACH = 164;
// Closer than this and a press means the playhead, not a new place: half a thumb for touch, a few pixels for a mouse.
const GRAB_RADIUS_TOUCH = 22;
const GRAB_RADIUS_MOUSE = 6;
const TAP_SLOP = 4;

const GRAIN_SECONDS = 0.09;
const GRAIN_GAP_MS = 55;
const GRAIN_FADE = 0.012;
const GRAIN_GAIN = 0.5;

/**
 * Sound under the playhead while scrubbing: a short slice of the clip each
 * time the playhead moves, faded in and out so slices never click.
 */
function useScrubSound(onReady: () => void) {
  const context = useRef<AudioContext | null>(null);
  const buffer = useRef<AudioBuffer | null>(null);
  const bytes = useRef<Promise<ArrayBuffer> | null>(null);
  const decoding = useRef(false);
  const lastGrain = useRef(0);
  const [running, setRunning] = useState(false);
  const trailing = useRef<ReturnType<typeof setTimeout>>();
  const grainRef = useRef<(position: number) => void>(() => undefined);
  const ready = useRef(onReady);
  useEffect(() => {
    ready.current = onReady;
  });

  // The file can be fetched ahead of time; decoding needs the audio context, which needs a gesture.
  const prefetch = useCallback(() => {
    bytes.current ??= fetch(SRC)
      .then((response) => {
        if (!response.ok) throw new Error("clip unavailable");
        return response.arrayBuffer();
      })
      .catch((error: unknown) => {
        // One failed request must not silence the whole visit: the next gesture asks again.
        bytes.current = null;
        throw error;
      });
    return bytes.current;
  }, []);

  // Called from the gesture itself: browsers only start audio from user input.
  const arm = useCallback(() => {
    if (context.current) void context.current.resume();
    else {
      const Context = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Context) return;
      const created = new Context();
      context.current = created;
      created.onstatechange = () => setRunning(created.state === "running");
      // Some browsers hand back a context that is already running and never announce it.
      setRunning(created.state === "running");
    }
    const audio = context.current;
    if (buffer.current || decoding.current) return;
    decoding.current = true;
    prefetch()
      // decodeAudioData takes ownership of the bytes it is given, so it gets a copy.
      .then((data) => audio.decodeAudioData(data.slice(0)))
      .then((decoded) => {
        buffer.current = decoded;
        // A gesture already under way gets its sound as soon as there is sound to give.
        ready.current();
      })
      // Scrubbing stays silent while the clip cannot be had; the playhead still works, and the
      // next gesture tries again.
      .catch(() => undefined)
      .finally(() => {
        decoding.current = false;
      });
  }, [prefetch]);

  const grain = useCallback((position: number) => {
    const audio = context.current;
    const clip = buffer.current;
    const now = performance.now();
    clearTimeout(trailing.current);
    // A context the browser has not yet allowed to run would queue every slice and play them all at once later.
    if (!audio || audio.state !== "running" || !clip) return;
    const wait = GRAIN_GAP_MS - (now - lastGrain.current);
    if (wait > 0) {
      // Too soon for another slice. If no later move replaces it, this position is still heard,
      // so the last sound is always from where the playhead stopped.
      trailing.current = setTimeout(() => grainRef.current(position), wait);
      return;
    }
    lastGrain.current = now;
    const start = Math.min(Math.max(0, position), clip.duration - GRAIN_SECONDS);
    const source = audio.createBufferSource();
    const gain = audio.createGain();
    source.buffer = clip;
    gain.gain.setValueAtTime(0, audio.currentTime);
    // Slices overlap at speed, so each stays well under full scale.
    gain.gain.linearRampToValueAtTime(GRAIN_GAIN, audio.currentTime + GRAIN_FADE);
    gain.gain.setValueAtTime(GRAIN_GAIN, audio.currentTime + GRAIN_SECONDS - GRAIN_FADE);
    gain.gain.linearRampToValueAtTime(0, audio.currentTime + GRAIN_SECONDS);
    source.connect(gain).connect(audio.destination);
    source.start(audio.currentTime, start, GRAIN_SECONDS);
  }, []);
  useEffect(() => {
    grainRef.current = grain;
  }, [grain]);

  /** Drops a slice that is waiting its turn: the gesture it belonged to is over. */
  const hush = useCallback(() => clearTimeout(trailing.current), []);

  useEffect(
    () => () => {
      clearTimeout(trailing.current);
      void context.current?.close();
    },
    [],
  );
  return { arm, grain, hush, prefetch, running };
}

type Mode = "paused" | "playing" | "scrubbing" | "ended" | "unavailable";

export function ScrubStudy() {
  const shouldReduceMotion = useReducedMotion() ?? false;
  const audioRef = useRef<HTMLAudioElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState(0);
  const [mode, setMode] = useState<Mode>("paused");
  // The mode as last drawn, for the audio element's own events to compare the sound against.
  const modeNow = useRef(mode);
  modeNow.current = mode;
  // Playing is only said once sound is actually coming out; until then the clip is loading.
  const [audible, setAudible] = useState(false);
  // The ordinary version, for comparison: one rate whatever the pointer does, and no sound.
  const [plain, setPlain] = useState(false);
  const [rate, setRate] = useState<number | null>(null);
  // The paused clock keeps hundredths after a scrub that ended in the slow tiers.
  const [fine, setFine] = useState(false);
  const [overshoot, setOvershoot] = useState(0);
  // A press becomes a scrub once it has moved. Until then it may be a tap, and a tap shows none
  // of the scrub's furniture: no rate badge, no guide, and the hint stays where it is.
  const [dragging, setDragging] = useState(false);
  // Focus given by a press is not keyboard focus, and must not draw the keyboard's ring.
  const [pointerFocus, setPointerFocus] = useState(false);
  // How far the pointer has been pulled above (negative) or below the track while scrubbing; only the distance matters.
  const [pull, setPull] = useState(0);
  // The live gesture: where it started, and what to put back if it is cancelled.
  const drag = useRef<{
    pointerId: number;
    lastX: number;
    /** Distance from the track at the last step, so a move across a rate boundary is charged for both sides. */
    lastAway: number;
    position: number;
    overshoot: number;
    before: { position: number; playing: boolean; fine: boolean; loading: boolean };
    /** Set while the press has not moved: where it was pressed, and the place that press points at. */
    tap: { x: number; y: number; target: number } | null;
    /** The press picked the playhead up where it was, so it is still on the place found before. */
    onPlayhead: boolean;
  } | null>(null);

  const sound = useScrubSound(() => {
    if (drag.current && !plain) sound.grain(drag.current.position);
  });

  const { prefetch } = sound;
  // Fetch the clip once the study is on screen, so the first grab has something to play.
  useEffect(() => {
    const track = trackRef.current;
    if (!track || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        void prefetch().catch(() => undefined);
        observer.disconnect();
      }
    });
    observer.observe(track);
    return () => observer.disconnect();
  }, [prefetch]);
  const pendingStart = useRef<number | null>(null);
  // Where the current stretch of playback began. While it plays the slider reports this, not the
  // moving clock: a value that changes ten times a second would be read out over the music.
  const [playedFrom, setPlayedFrom] = useState(0);

  const playFrom = useCallback((from: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    const start = from >= DURATION ? 0 : from;
    // One failed request must not end playback for the whole visit: a press after a failure asks again.
    if (audio.error) audio.load();
    // Before the file has loaded there is no timeline to seek, so the seek waits for it.
    if (audio.readyState >= 1) audio.currentTime = start;
    else pendingStart.current = start;
    setPosition(start);
    setPlayedFrom(start);
    setFine(false);
    setAudible(false);
    setMode("playing");
    // A play() interrupted by a pause or a scrub rejects too; only a real failure is reported.
    audio.play().catch((error: unknown) => {
      if ((error as { name?: string } | null)?.name !== "AbortError") setMode("unavailable");
    });
  }, []);

  // Set when this component pauses the clip itself, so the element's pause event can tell that
  // apart from a pause that came from outside the page: a media key, a call, headphones pulled out.
  const pausedHere = useRef(false);
  const halt = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || audio.paused) return;
    pausedHere.current = true;
    audio.pause();
  }, []);

  const pause = useCallback(() => {
    const audio = audioRef.current;
    halt();
    // Paused where the clock already reads the end, it has ended: there is nothing left worth a press.
    if (audio && audio.readyState >= 1 && settleAtEnd(Math.min(DURATION, audio.currentTime), DURATION, false) >= DURATION) {
      setPosition(DURATION);
      setMode("ended");
    } else setMode("paused");
  }, [halt]);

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

  const seek = (next: number, keepFine = false) => {
    // Rounded to the millisecond, so repeated tenth-steps arrive exactly at a second, and at the end.
    const rounded = Math.round(Math.min(DURATION, Math.max(0, next)) * 1000) / 1000;
    // By key as by hand: a step that lands where the clock reads the end has reached it.
    const clamped = settleAtEnd(rounded, DURATION, keepFine && fine);
    setPosition(clamped);
    // Hundredths belong to a place found slowly; the end is the end at any precision.
    if (!keepFine || clamped >= DURATION) setFine(false);
    const audio = audioRef.current;
    if (mode === "playing" && clamped >= DURATION) {
      // The end reached by key while playing is the end now, loaded or not: nothing is left to wait for.
      halt();
      pendingStart.current = null;
      setMode("ended");
      return;
    }
    if (mode === "playing") setPlayedFrom(clamped);
    if (mode === "playing" && audio) {
      // A seek made before the file has loaded replaces the start that is waiting for it.
      if (audio.readyState >= 1) audio.currentTime = clamped;
      else pendingStart.current = clamped;
    }
    // Reaching or leaving the end by key is the same as getting there any other way.
    if (mode === "paused" || mode === "ended") setMode(clamped >= DURATION ? "ended" : "paused");
    if (mode !== "playing" && !plain) sound.grain(clamped);
  };

  const endGesture = (cancelled: boolean) => {
    const gesture = drag.current;
    if (!gesture) return;
    drag.current = null;
    setDragging(false);
    setOvershoot(0);
    // A cancelled scrub goes back where it was, and playback is about to take over a released one that was playing.
    if (cancelled || gesture.before.playing) sound.hush();
    // A press that never moved was a tap: it goes where it was pressed, even right beside the playhead.
    const released = cancelled ? gesture.before.position : gesture.tap ? gesture.tap.target : gesture.position;
    // A place found in the slow tiers keeps the precision it was found with.
    const keepsFine = cancelled ? gesture.before.fine : !gesture.tap && !plain && scrubTier(gesture.lastAway).rate <= 0.25;
    const landing = cancelled ? released : settleAtEnd(released, DURATION, keepsFine);
    setPosition(landing);
    setFine(keepsFine && landing < DURATION);
    // A tap beside the playhead was first heard at the playhead; let the place it went to be heard too.
    if (!cancelled && landing !== gesture.position && !gesture.before.playing && !plain) sound.grain(landing);
    if (gesture.before.playing && landing < DURATION) {
      setStillLoading(gesture.before.loading);
      playFrom(landing);
    }
    else setMode(landing >= DURATION ? "ended" : "paused");
  };

  const playing = mode === "playing";
  // A scrub over a playing clip resumes on release, so the button keeps saying what a press would do then.
  // A press held where the clock reads the end is at the end, whatever it interrupted.
  // In the slow tiers a tenth of a second is too coarse to show the playhead moving. A press that
  // has not moved keeps the precision of the place it was made on.
  const hundredths = mode === "scrubbing" ? (dragging ? rate !== null && rate <= 0.25 : fine && drag.current?.onPlayhead === true) : mode === "paused" && fine;
  // Judged at the precision the clock is showing, so "ended" never sits beside a time short of the end.
  const atEnd = settleAtEnd(position, DURATION, hundredths) >= DURATION;
  const resumes = playing || (mode === "scrubbing" && drag.current?.before.playing === true && !atEnd);
  const playLabel = resumes ? "Pause" : mode === "ended" || (mode === "scrubbing" && atEnd) ? "Play again" : "Play";
  // Held across the end of the clip, a press that began on Pause must not start it again.
  const playPress = useSamePress(playLabel);
  const guideLength = Math.min(Math.abs(pull), GUIDE_REACH);
  const fraction = position / DURATION;
  // Sound takes a frame or two to start even from a loaded clip. Only a real wait is called loading.
  const [waiting, setWaiting] = useState(false);
  // A scrub made while the clip was still loading hands back to a clip that is still loading: no second grace period.
  const [stillLoading, setStillLoading] = useState(false);
  useEffect(() => {
    if (mode !== "playing" || audible) setStillLoading(false);
  }, [mode, audible]);
  useEffect(() => {
    if (mode !== "playing" || audible) return setWaiting(false);
    const timer = setTimeout(() => setWaiting(true), LOADING_AFTER_MS);
    return () => clearTimeout(timer);
  }, [mode, audible]);
  const stateText =
    // A press that has not moved is not yet a scrub, so it reads as whatever it interrupted.
    mode === "scrubbing" ? (dragging ? `${rate ?? 1}×` : atEnd ? "ended" : drag.current?.before.loading ? "loading" : drag.current?.before.playing ? "playing" : "paused") : mode === "unavailable" ? "no audio" : mode === "playing" && !audible ? (waiting || stillLoading ? "loading" : "playing") : mode;
  const clock = hundredths ? formatClockFine(position) : formatClock(position, true);

  return (
    <Study
      title="Find the moment"
      source="Liner"
      relation="prompted by"
      href="/case-study/liner"
      note="Grab the waveform anywhere and drag sideways. Pull up or down, away from the track, and the same travel moves the playhead less, down to a tenth, and you hear the sound under the playhead as it moves, so a moment can be found by ear. Letting go resumes whatever was happening before."
      controls={
        <StudyToggle
          label="Plain version"
          pressed={plain}
          onChange={setPlain}
          explains="One rate wherever the pointer goes, and no scrub sound."
        />
      }
    >
      <audio
        ref={audioRef}
        src={SRC}
        preload="none"
        onLoadedMetadata={(event) => {
          if (pendingStart.current !== null) event.currentTarget.currentTime = pendingStart.current;
          pendingStart.current = null;
        }}
        onPlaying={(event) => {
          setAudible(true);
          // Started from outside the page (a media key, say): the readout follows the sound.
          if (!event.currentTarget.paused && !drag.current && modeNow.current !== "playing") {
            setPlayedFrom(Math.min(DURATION, event.currentTarget.currentTime));
            setFine(false);
            setMode("playing");
          }
        }}
        onPause={(event) => {
          if (pausedHere.current) {
            pausedHere.current = false;
            return;
          }
          // The end of the clip pauses the element too, and so does a failed load; those have their own words.
          const audio = event.currentTarget;
          if (audio.ended || audio.error || modeNow.current !== "playing") return;
          // Paused from outside the page: say so, where it stopped.
          setAudible(false);
          if (audio.readyState >= 1) setPosition(Math.min(DURATION, audio.currentTime));
          setMode("paused");
        }}
        onWaiting={() => setAudible(false)}
        onEnded={() => {
          setPosition(DURATION);
          setMode("ended");
        }}
      />
      <div className="flex items-center gap-4">
        <motion.button
          type="button"
          {...playPress.handlers}
          onClick={() => {
            // Any press here is a gesture the browser accepts for starting audio, so scrubbing is ready after it.
            sound.arm();
            // A scrub in progress owns playback until it is released or cancelled.
            if (drag.current) return;
            if (!playPress.same()) return;
            if (playing) pause();
            else playFrom(position);
          }}
          whileTap={shouldReduceMotion ? undefined : tap.press}
          transition={spring.snappy}
          aria-label={playLabel}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[hsl(var(--border))] text-foreground transition-colors duration-150 hover:border-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
        >
          {resumes ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4 translate-x-px" aria-hidden="true" />}
        </motion.button>

        <div
          ref={trackRef}
          role="slider"
          tabIndex={0}
          aria-label="Position in 1kiss"
          aria-valuemin={0}
          aria-valuemax={DURATION}
          aria-valuenow={mode === "playing" ? Math.round(playedFrom * 10) / 10 : hundredths ? Math.round(position * 100) / 100 : Math.round(position * 10) / 10}
          // The same precision as the clock on screen, and still while the clip plays.
          aria-valuetext={mode === "playing" ? `Playing from ${formatClock(playedFrom, true)} of ${formatClock(DURATION)}` : `${clock} of ${formatClock(DURATION)}`}
          className={`relative h-16 min-w-0 flex-1 cursor-ew-resize touch-none select-none rounded-sm focus-visible:outline-none ${pointerFocus ? "" : "focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4"}`}
          onBlur={() => setPointerFocus(false)}
          // A scrub must not start or extend a text selection; focus is given by hand instead.
          onMouseDown={(event) => event.preventDefault()}
          onPointerDown={(event) => {
            // Ctrl+click is the Mac's context menu, and a menu can swallow the release.
            if (event.button !== 0 || (event.pointerType === "mouse" && event.ctrlKey) || drag.current) return;
            event.currentTarget.focus({ preventScroll: true });
            const rect = event.currentTarget.getBoundingClientRect();
            event.currentTarget.setPointerCapture(event.pointerId);
            const before = { position, playing, fine, loading: playing && !audible && (waiting || stillLoading) };
            sound.arm();
            if (playing) halt();
            const pressed = Math.min(DURATION, Math.max(0, ((event.clientX - rect.left) / rect.width) * DURATION));
            // A press near the playhead picks it up where it is, so a second pass refines the first instead of undoing it.
            const nearPlayhead = Math.abs(event.clientX - (rect.left + fraction * rect.width)) <= (event.pointerType === "mouse" ? GRAB_RADIUS_MOUSE : GRAB_RADIUS_TOUCH);
            const start = nearPlayhead ? position : pressed;
            drag.current = {
              pointerId: event.pointerId,
              lastX: event.clientX,
              lastAway: plain ? 0 : event.clientY - (rect.top + rect.height / 2),
              position: start,
              overshoot: 0,
              before,
              tap: { x: event.clientX, y: event.clientY, target: pressed },
              onPlayhead: nearPlayhead,
            };
            setPointerFocus(true);
            setPosition(start);
            if (!plain) sound.grain(start);
            setMode("scrubbing");
            setRate(scrubTier(0).rate);
            setPull(0);
          }}
          onPointerMove={(event) => {
            const gesture = drag.current;
            if (!gesture || event.pointerId !== gesture.pointerId) return;
            // A mouse moving with no button down has let go somewhere the release never reached us.
            if (event.pointerType === "mouse" && event.buttons === 0) return endGesture(true);
            const rect = event.currentTarget.getBoundingClientRect();
            if (gesture.tap && Math.hypot(event.clientX - gesture.tap.x, event.clientY - gesture.tap.y) > TAP_SLOP) {
              gesture.tap = null;
              setDragging(true);
            }
            // Still a tap: a few pixels of wobble must not move the playhead, or releasing would snap it back.
            // The press point is kept, so once the drag engages its first step covers all the travel so far
            // and the same drag lands in the same place however the pointer events happened to be sampled.
            if (gesture.tap) return;
            const away = plain ? 0 : event.clientY - (rect.top + rect.height / 2);
            const tier = scrubTier(away);
            setPull(away);
            const step = scrubMove(gesture.position, gesture.overshoot, event.clientX - gesture.lastX, gesture.lastAway, away, rect.width, DURATION);
            gesture.lastX = event.clientX;
            gesture.lastAway = away;
            if (step.position !== gesture.position && !plain) sound.grain(step.position);
            gesture.position = step.position;
            gesture.overshoot = step.overshootPx;
            setPosition(step.position);
            setOvershoot(step.overshootPx);
            setRate(tier.rate);
          }}
          onPointerUp={(event) => {
            // A touch only counts as a gesture for audio once it lifts; arm again here so the next scrub sounds.
            sound.arm();
            if (event.pointerId === drag.current?.pointerId) endGesture(false);
          }}
          // A capture lost without a release must not leave the scrub held.
          onLostPointerCapture={(event) => {
            if (event.pointerId === drag.current?.pointerId) endGesture(true);
          }}
          onPointerCancel={(event) => {
            if (event.pointerId === drag.current?.pointerId) endGesture(true);
          }}
          onKeyDown={(event) => {
            // The pointer owns the playhead while it is held. Escape gives the scrub up and puts
            // the playhead back where it was.
            if (drag.current) {
              if (event.key === "Escape") {
                event.preventDefault();
                endGesture(true);
              } else if (event.key === " " || event.key === "Tab" || SLIDER_KEYS.has(event.key)) {
                // Its own keys do nothing meanwhile, and must not scroll the page under the hand.
                // Tab stays here too: focus that left would take Escape with it.
                event.preventDefault();
              }
              return;
            }
            // Alt, Ctrl and Cmd chords belong to the browser (Alt+Left is Back).
            if (event.altKey || event.ctrlKey || event.metaKey) return;
            setPointerFocus(false);
            sound.arm();
            // Space plays and pauses from here, so a moment found with the arrows can be heard without leaving.
            if (event.key === " ") {
              event.preventDefault();
              // A held key is one press.
              if (event.repeat) return;
              if (playing) pause();
              else playFrom(position);
              return;
            }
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
            // A tenth-step from a place found in hundredths keeps them: this is when they matter.
            seek(moves[event.key], event.shiftKey && fine && event.key.startsWith("Arrow"));
          }}
        >
          {/* The track leans a few pixels when pushed past an end, then settles back. */}
          <div
            className={`absolute inset-0 ${mode === "scrubbing" ? "" : "motion-safe:transition-transform motion-safe:duration-150 motion-safe:ease-out-strong"}`}
            style={{ transform: `translateX(${overshoot}px)` }}
          >
            <Bars className="bg-muted-foreground/30" />
            <div className="absolute inset-0" style={{ clipPath: `inset(0 ${(1 - fraction) * 100}% 0 0)` }}>
              <Bars className="bg-accent" />
            </div>
            {/* The playhead rides the right edge of a carrier as wide as the track, so its position is
                a transform. The carrier lies to the left of the track at the start and never reaches
                past its right edge, so it cannot widen the page. */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-full w-full"
              style={{ transform: `translateX(${fraction * 100}%)` }}
            >
            <span className="absolute inset-y-0 left-full w-px bg-foreground">
              {/* The current rate rides above the playhead, clear of a thumb pulling downward. */}
              {dragging && !plain && rate !== null ? (
                <span
                  // Slides from left-aligned at the start to right-aligned at the end, so it never leaves the track.
                  className="absolute bottom-full left-0 mb-1 whitespace-nowrap rounded-sm bg-foreground px-1 py-px font-mono text-xs leading-4 text-background"
                  style={{ transform: `translateX(-${fraction * 100}%)` }}
                >
                  {rate}×
                </span>
              ) : null}
            </span>
            </span>
          </div>
          {/* The slower rates as places: a line grows with the pull in either direction, and each mark it passes
              is a rate change. Always drawn below the track, where there is room for it.
              The line passes behind the page's text; the marks stay on top, so none is ever hidden. */}
          {dragging && !plain ? (
            <span
              data-scrub-guide
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2"
              style={{ left: `calc(${fraction * 100}% + ${overshoot}px)` }}
            >
              <span
                className="absolute left-0 -z-10 w-px bg-foreground/50"
                style={{ height: guideLength, top: 0 }}
              />
              {SCRUB_BOUNDARIES.map((distance) => (
                <span
                  key={distance}
                  className={`absolute -left-[4px] z-10 h-px w-[9px] ${Math.abs(pull) > distance ? "bg-foreground" : "bg-muted-foreground/50"}`}
                  style={{ top: distance }}
                />
              ))}
            </span>
          ) : null}
        </div>
      </div>

      {/* Two rows until there is room for both on one, so the line count never changes mid-scrub. */}
      <div className="mt-3 flex flex-col gap-x-4 gap-y-1 pl-[3.75rem] sm:flex-row sm:items-baseline sm:justify-between">
        <Readout>
          {clock} / {formatClock(DURATION)} · {stateText}
        </Readout>
        <p className="w-fit bg-background text-xs text-muted-foreground">1kiss (hook), Maxwell Young</p>
      </div>
      {/* One hint, for the input in hand. It steps aside during a scrub, when the rate marks need the space. */}
      <p
        className={`ml-[3.75rem] mt-1 w-fit bg-background text-xs text-muted-foreground [@media(pointer:coarse)]:hidden ${
          dragging ? "invisible" : ""
        }`}
      >
        Keyboard: arrows move a second, Shift with arrows a tenth, Space plays.
      </p>
      {/* True only until the sound is on; it keeps its line afterwards so nothing moves. */}
      <p
        className={`ml-[3.75rem] mt-1 hidden w-fit bg-background text-xs text-muted-foreground [@media(pointer:coarse)]:block ${
          plain || sound.running || dragging ? "invisible" : ""
        }`}
      >
        The first scrub can be silent. Lift and scrub again.
      </p>
      <span className="sr-only" aria-live="polite">
        {mode === "unavailable" ? "Audio could not be played." : ""}
      </span>
      {/* Room for the last rate mark, so it never lands on the control below. */}
      <div aria-hidden="true" className="h-10 sm:h-12" />
    </Study>
  );
}
