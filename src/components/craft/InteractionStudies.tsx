"use client";

import { AnimatePresence, motion, useIsPresent, useReducedMotion } from "framer-motion";
import { useState, useEffect, useRef } from "react";
import { Heart, Download, Share, Play, Pause, Mail, Link2, Bookmark, MessageCircle, Check } from "lucide-react";
import { duration, spring, tap } from "@/lib/motion";

export function InteractionStudies() {
  return (
    <section className="space-y-10">
      <div>
        <h2 className="text-xl font-medium mb-2">Interaction Studies</h2>
        <p className="text-sm text-muted-foreground leading-relaxed max-w-prose">
          Small working demos of feedback and state changes. Sharing, downloads
          and playback are simulated; the motion is the part being shown.
          Springs here are exaggerated so the behavior is easy to see.
        </p>
      </div>

      <div className="space-y-10">
        <LikeButtonStudy />
        <DownloadProgressStudy />
        <ShareMenuStudy />
        <PlaybackControlStudy />
      </div>
    </section>
  );
}

function Study({
  title,
  note,
  stageClassName = "py-8 items-center",
  children,
}: {
  title: string;
  note: string;
  /** Padding and alignment of the demo area; a study that opens something reserves room for it here. */
  stageClassName?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-3">
      <div>
        <h3 className="text-sm font-medium text-foreground">{title}</h3>
        <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{note}</p>
      </div>
      <div className={`flex justify-center border-t border-[hsl(var(--border))]/50 ${stageClassName}`}>
        {children}
      </div>
    </div>
  );
}

function LikeButtonStudy() {
  const [isLiked, setIsLiked] = useState(false);
  const [count, setCount] = useState(42);
  const [touched, setTouched] = useState(false);
  const shouldReduceMotion = useReducedMotion() ?? false;

  return (
    <Study
      title="Like Button"
      note="A bouncy spring scales the heart, the color changes, and a ring pulses once. Tap again to undo."
    >
      <motion.button
        type="button"
        onClick={() => {
          setTouched(true);
          setIsLiked(!isLiked);
          setCount(isLiked ? count - 1 : count + 1);
        }}
        whileTap={shouldReduceMotion ? undefined : tap.deep}
          transition={spring.snappy}
        className="group flex min-h-11 min-w-11 items-center space-x-2 rounded-md px-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
        aria-label={isLiked ? `${count} likes, unlike` : `${count} likes, like`}
        aria-pressed={isLiked}
      >
        <motion.div
          animate={{ scale: shouldReduceMotion ? 1 : isLiked ? 1.2 : 1 }}
          transition={{ type: "spring", stiffness: 400, damping: 10 }}
          className="relative"
        >
          <Heart
            className={`h-6 w-6 transition-colors duration-150 ${
              isLiked ? "fill-accent text-accent" : "text-muted-foreground"
            }`}
            aria-hidden="true"
          />
          {isLiked && !shouldReduceMotion && (
            <motion.div
              initial={{ scale: 1, opacity: 0.6 }}
              animate={{ scale: 1.4, opacity: 0 }}
              transition={{ duration: duration.slow }}
              className="pointer-events-none absolute inset-0 rounded-full border-2 border-accent"
            />
          )}
        </motion.div>
        <motion.span
          key={count}
          // No entrance on first paint: the count only animates once it has changed.
          initial={touched ? { y: shouldReduceMotion ? 0 : -10, opacity: 0 } : false}
          animate={{ y: 0, opacity: 1 }}
          transition={shouldReduceMotion ? { duration: duration.instant } : { type: "spring", stiffness: 300, damping: 15 }}
          className="text-sm font-medium tabular-nums"
        >
          {count}
        </motion.span>
      </motion.button>
    </Study>
  );
}

function DownloadProgressStudy() {
  const [progress, setProgress] = useState(0);
  const [isDownloading, setIsDownloading] = useState(false);
  const shouldReduceMotion = useReducedMotion() ?? false;
  const frame = useRef(0);
  const done = useRef<ReturnType<typeof setTimeout>>();

  const startDownload = () => {
    // aria-disabled, not disabled: a disabled button drops keyboard focus to the page body.
    if (isDownloading) return;
    setIsDownloading(true);
    setProgress(0);

    // One value drives the number and the fill, so they cannot disagree.
    // The speed changes every 200ms to read like a real transfer.
    let value = 0;
    let rate = 0;
    let last = performance.now();
    let nextRateChange = last;
    const step = (now: number) => {
      if (now >= nextRateChange) {
        rate = (Math.random() * 15) / 200;
        nextRateChange = now + 200;
      }
      value = Math.min(100, value + rate * (now - last));
      last = now;
      setProgress(value);
      if (value < 100) {
        frame.current = requestAnimationFrame(step);
      } else {
        done.current = setTimeout(() => setIsDownloading(false), 400);
      }
    };
    frame.current = requestAnimationFrame(step);
  };

  useEffect(
    () => () => {
      cancelAnimationFrame(frame.current);
      clearTimeout(done.current);
    },
    [],
  );

  return (
    <Study
      title="Download Progress"
      note="The button becomes its own progress bar, so the result appears where you pressed."
    >
      <motion.button
        type="button"
        onClick={startDownload}
        aria-disabled={isDownloading}
        className="relative min-h-11 min-w-[160px] overflow-hidden rounded-lg border border-accent/20 bg-accent/10 px-6 py-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
        whileTap={shouldReduceMotion ? undefined : tap.press}
        transition={spring.snappy}
        aria-label={
          isDownloading
            ? `Downloading ${Math.round(progress)}%`
            : progress === 100
            ? "Download complete"
            : "Download file"
        }
      >
        <div
          className="absolute inset-0 origin-left bg-accent/20"
          style={{ transform: `scaleX(${Math.min(progress, 100) / 100})` }}
        />

        <div className="relative flex items-center justify-center space-x-2">
          {!isDownloading && progress === 100 ? (
            <Check className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Download className="h-4 w-4" aria-hidden="true" />
          )}
          {/* Fixed width and tabular figures: the icon holds still while the label counts. */}
          <span className="min-w-[4.75rem] text-left font-medium tabular-nums">
            {isDownloading ? (
              // General Sans has no tabular figures, so the digits sit right-aligned in a fixed box and the % holds still.
              <>
                <span className="inline-block min-w-[1.9em] text-right">{Math.round(progress)}</span>%
              </>
            ) : progress === 100
              ? "Complete"
              : "Download"}
          </span>
        </div>
      </motion.button>
      <span className="sr-only" aria-live="polite">
        {isDownloading ? "Downloading" : progress === 100 ? "Download complete" : ""}
      </span>
    </Study>
  );
}

function ShareMenuStudy() {
  const [isOpen, setIsOpen] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const shouldReduceMotion = useReducedMotion() ?? false;
  const wrapperRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  // Listen on the document: Safari does not focus a clicked button, so a handler on the wrapper would miss Escape.
  useEffect(() => {
    if (!isOpen) return;
    const closeOnOutside = (event: PointerEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setIsOpen(false);
      triggerRef.current?.focus();
    };
    document.addEventListener("pointerdown", closeOnOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!picked) return;
    const timer = setTimeout(() => setPicked(null), 1400);
    return () => clearTimeout(timer);
  }, [picked]);

  const menuItems = [
    { icon: Mail, label: "Email", delay: 0 },
    { icon: MessageCircle, label: "Post", delay: 0.04 },
    { icon: Link2, label: "Copy Link", delay: 0.08 },
    { icon: Bookmark, label: "Save", delay: 0.12 },
  ];

  return (
    <Study
      title="Share Menu"
      note="Items arrive 40ms apart on a spring. Escape or a click outside closes the menu."
      // The menu drops into room this stage keeps free, so it never covers the note or a neighbouring study.
      stageClassName="pt-8 pb-36 items-start"
    >
      <div
        ref={wrapperRef}
        className="relative"
        onBlur={(event) => {
          if (!wrapperRef.current?.contains(event.relatedTarget as Node | null) && event.relatedTarget) setIsOpen(false);
        }}
      >
        <motion.button
          ref={triggerRef}
          type="button"
          onClick={() => {
            if (!isOpen) setPicked(null);
            setIsOpen(!isOpen);
          }}
          whileTap={shouldReduceMotion ? undefined : tap.deep}
          transition={spring.snappy}
          className="min-h-11 min-w-11 rounded-full border border-accent/20 bg-accent/10 p-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
          aria-label={isOpen ? "Close share menu" : "Open share menu"}
          aria-expanded={isOpen}
        >
          <span className="relative block h-5 w-5">
            <Share
              className={`absolute inset-0 h-5 w-5 transition-opacity duration-150 ${picked ? "opacity-0" : "opacity-100"}`}
              aria-hidden="true"
            />
            <Check
              className={`absolute inset-0 h-5 w-5 transition-opacity duration-150 ${picked ? "opacity-100" : "opacity-0"}`}
              aria-hidden="true"
            />
          </span>
        </motion.button>
        <span className="sr-only" aria-live="polite">
          {picked ? `${picked} selected` : ""}
        </span>

        <AnimatePresence>
          {isOpen && (
            <ShareMenuPanel
              items={menuItems}
              reduceMotion={shouldReduceMotion}
              onPick={(label) => {
                setPicked(label);
                setIsOpen(false);
                triggerRef.current?.focus();
              }}
            />
          )}
        </AnimatePresence>
      </div>
    </Study>
  );
}

type ShareItem = { icon: typeof Mail; label: string; delay: number };

function ShareMenuPanel({
  items,
  reduceMotion,
  onPick,
}: {
  items: ShareItem[];
  reduceMotion: boolean;
  onPick: (label: string) => void;
}) {
  const isPresent = useIsPresent();
  const panelRef = useRef<HTMLDivElement>(null);

  // While the panel fades out it must not take focus or clicks: Tab after Escape would land on a button about to unmount.
  useEffect(() => {
    panelRef.current?.toggleAttribute("inert", !isPresent);
  }, [isPresent]);

  return (
    <motion.div
      ref={panelRef}
      initial={{ opacity: 0, scale: reduceMotion ? 1 : 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: reduceMotion ? 1 : 0.95 }}
      // Framer owns this element's transform, so the centring offset lives here, not in a translate class.
      style={{ x: "-50%" }}
      transition={reduceMotion ? { duration: 0.1 } : { duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
      // Two columns keep the open menu short enough to fit the room the stage reserves.
      className="absolute top-full mt-2 left-1/2 grid w-[17rem] origin-top grid-cols-2 gap-1 bg-card border border-border rounded-lg p-2 shadow-md"
    >
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <motion.button
            type="button"
            key={item.label}
            onClick={() => onPick(item.label)}
            initial={{ opacity: 0, x: reduceMotion ? 0 : -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={reduceMotion
              ? { duration: duration.instant }
              : { delay: item.delay, type: "spring", stiffness: 400, damping: 25 }}
            className="flex min-h-11 w-full items-center space-x-3 rounded px-3 py-2 text-left text-sm transition-colors duration-150 hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
          >
            <Icon className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            <span>{item.label}</span>
          </motion.button>
        );
      })}
    </motion.div>
  );
}

/** Progress is counted in tenths of a second; show it as m:ss. */
function formatTenths(tenths: number): string {
  const seconds = Math.floor(tenths / 10);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

function PlaybackControlStudy() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const shouldReduceMotion = useReducedMotion() ?? false;
  const trackDuration = 100;

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentTime((prev) => {
          if (prev >= trackDuration) {
            setIsPlaying(false);
            return trackDuration;
          }
          return prev + 1;
        });
      }, 100);
    }
    return () => clearInterval(interval);
  }, [isPlaying]);

  return (
    <Study
      title="Playback Control"
      note="Play and pause cross-fade in place. The bar fills linearly, because time does."
    >
      <div className="flex items-center space-x-4 w-full max-w-md">
        <motion.button
          type="button"
          onClick={() => {
            if (!isPlaying && currentTime >= trackDuration) setCurrentTime(0);
            setIsPlaying(!isPlaying);
          }}
          whileTap={shouldReduceMotion ? undefined : tap.deep}
          transition={spring.snappy}
          className="relative min-h-11 min-w-11 overflow-hidden rounded-full border border-accent/20 bg-accent/10 p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
          aria-label={isPlaying ? "Pause" : "Play"}
        >
          <span className="relative block h-6 w-6">
            <Play
              className={`absolute inset-0 h-6 w-6 transition-[opacity,transform] duration-150 motion-reduce:transition-none ${
                isPlaying ? "scale-95 opacity-0" : "scale-100 opacity-100"
              }`}
              aria-hidden="true"
            />
            <Pause
              className={`absolute inset-0 h-6 w-6 transition-[opacity,transform] duration-150 motion-reduce:transition-none ${
                isPlaying ? "scale-100 opacity-100" : "scale-95 opacity-0"
              }`}
              aria-hidden="true"
            />
          </span>
        </motion.button>

        <div className="flex-1 space-y-2">
          <div className="relative bg-muted-foreground/60 rounded-full h-1 overflow-hidden">
            <div
              style={{ transform: `scaleX(${currentTime / trackDuration})` }}
              className={`absolute inset-0 origin-left rounded-full bg-foreground ease-linear motion-reduce:transition-none ${
                currentTime === 0 ? "" : "transition-transform duration-100"
              }`}
            />
          </div>
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{formatTenths(currentTime)}</span>
            <span>{formatTenths(trackDuration)}</span>
          </div>
        </div>
      </div>
    </Study>
  );
}
