import { ScrubStudy } from "./studies/ScrubStudy";
import { TransferStudy } from "./studies/TransferStudy";
import { TriageStudy } from "./studies/TriageStudy";

export function InteractionStudies() {
  return (
    <section className="space-y-10">
      <div>
        <h2 className="text-xl font-medium mb-2">Interaction Studies</h2>
        <p className="text-sm text-muted-foreground leading-relaxed max-w-prose">
          Three problems from my own apps, rebuilt small enough to handle. Each is a
          simulation of the idea, not the app itself: the queue and the transfer are
          staged, the audio is real. They are meant to be pushed: drag, throw,
          interrupt, take a device offline. Under each one, a plain version shows
          the ordinary way of building it, and two can be played in slow motion.
        </p>
      </div>

      {/* One stacking context, so the scrubber's rate line can pass behind the text of the studies around it. */}
      <div className="isolate space-y-12">
        <ScrubStudy />
        <TriageStudy />
        <TransferStudy />
      </div>
    </section>
  );
}
