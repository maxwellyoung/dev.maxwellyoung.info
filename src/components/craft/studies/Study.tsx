import Link from "next/link";
import { useEffect, useId, useRef, type KeyboardEvent, type ReactNode } from "react";

/** Shared frame for a study: what it is, where it comes from, then the live demo. */
export function Study({
  title,
  source,
  relation = "from",
  href,
  note,
  controls,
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
  /** Ways to look closer at the study: slow it down, or swap in the ordinary version to compare. */
  controls?: ReactNode;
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
      {controls ? <div className="grid items-start gap-x-5 gap-y-2 sm:auto-cols-fr sm:grid-flow-col">{controls}</div> : null}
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

/** A held key is one press, on a button as on the waveform: key repeat must not clear the queue. */
export const oncePerPress = (event: KeyboardEvent<HTMLElement>) => {
  if (event.repeat && (event.key === "Enter" || event.key === " ")) event.preventDefault();
};

/** Long enough for a touch's click to follow its lift, short enough that nothing else is likely to. */
const PRESS_FORGET_MS = 300;

/**
 * For a button whose label can change while it is held down. A press acts only if the button
 * still says what it said when the press began, by pointer or by key: nobody should run an action
 * they never saw. An activation with no press behind it (a screen reader's) acts on what is there.
 */
export function useSamePress(label: string) {
  const pressedAs = useRef<string | null>(null);
  const forget = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(forget.current), []);
  return {
    handlers: {
      onPointerDown: () => {
        clearTimeout(forget.current);
        pressedAs.current = label;
        // A press dragged off the button and back is still the same press, so leaving clears
        // nothing. Once the pointer lifts, wherever that is, the press is over: it is forgotten
        // after its own click has had time to arrive, so one given up outside is never held
        // against a later activation.
        const lifted = () => {
          window.removeEventListener("pointerup", lifted);
          window.removeEventListener("pointercancel", lifted);
          forget.current = setTimeout(() => {
            pressedAs.current = null;
          }, PRESS_FORGET_MS);
        };
        window.addEventListener("pointerup", lifted);
        window.addEventListener("pointercancel", lifted);
      },
      onPointerCancel: () => {
        pressedAs.current = null;
      },
      onBlur: () => {
        pressedAs.current = null;
      },
      onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
        oncePerPress(event);
        if (!event.repeat && (event.key === "Enter" || event.key === " ")) {
          clearTimeout(forget.current);
          pressedAs.current = label;
        }
      },
    },
    /** Call from the click: true if the press that led here began under this label. */
    same: () => {
      const began = pressedAs.current;
      pressedAs.current = null;
      return began === null || began === label;
    },
  };
}

export const studyButtonClass =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-[hsl(var(--border))] px-3 text-sm font-medium text-foreground transition-colors duration-150 hover:border-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 aria-disabled:cursor-default aria-disabled:text-muted-foreground aria-disabled:opacity-50 aria-disabled:hover:border-[hsl(var(--border))]";

/**
 * A quiet switch under a study. It changes how the study behaves, never what is in it. What it
 * does is always written under it: the reason to press it should not be hidden behind pressing it.
 */
export function StudyToggle({
  label,
  pressed,
  onChange,
  explains,
}: {
  label: string;
  pressed: boolean;
  onChange: (pressed: boolean) => void;
  /** What is different while this is on. */
  explains: string;
}) {
  const explanation = useId();
  return (
    <div className="min-w-0">
      <button
        type="button"
        aria-pressed={pressed}
        aria-describedby={explanation}
        onKeyDown={oncePerPress}
        onClick={() => onChange(!pressed)}
        // The label sits at the foot of its 44px target, close to the line that explains it.
        className={`inline-flex min-h-11 items-end rounded-sm pb-1.5 text-xs transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 ${
          pressed ? "text-foreground" : "text-muted-foreground hover:text-foreground"
        }`}
      >
        {/* Only the label is opaque: the empty top of the target must not hide what passes behind it. */}
        <span className="inline-flex items-center gap-2 bg-background">
          <span
            aria-hidden="true"
            className={`h-2 w-2 rounded-[2px] border transition-colors duration-150 ${
              pressed ? "border-foreground bg-foreground" : "border-muted-foreground/60"
            }`}
          />
          {label}
        </span>
      </button>
      <p id={explanation} className="w-fit bg-background pb-1 text-xs text-muted-foreground">
        {explains}
      </p>
    </div>
  );
}
