const springRows = [
  { name: "snappy", use: "study button presses, project row chevrons, carousel slides", value: "stiffness 500 / damping 35" },
  { name: "default", use: "in the queue study, a released card returning to rest and waiting cards moving up", value: "stiffness 300 / damping 30" },
  { name: "gentle", use: "a thrown card leaving (softened to half for a slow release by hand), and an undone card coming back", value: "stiffness 170 / damping 26" },
];

// The order of the questions is Emil Kowalski's; the answers are what this site does.
const decisionRows = [
  {
    question: "Should it move?",
    answer: "Content does not animate in as you scroll. Arrow keys move the scrubber's playhead with no transition, because a key held down should never wait on motion. One exception is deliberate: Done, Later and Undo pressed from the keyboard still move the card, because where it went, or came back from, is the information. The transfer's marks cross the link however Send was pressed, for the same reason, and an action button that stays enabled still dips on Enter and a switch still slides its thumb (150ms), which is its change of state.",
  },
  {
    question: "Why does it move?",
    answer: "In the studies, for three reasons only: to answer a press, to show a state changing, or to show where something went, like a card leaving by the side it was thrown to.",
  },
  {
    question: "Which curve?",
    answer: "A spring for presses, cards and anything that can be caught; ease-out for the scrubber track settling, switch thumbs and card hints; ease-in-out for movement crossing the screen. Most colour changes keep the standard 150ms curve. Curves and springs in the studies only ever drive transform and opacity, plus colour. The scrubber's playhead moves by transform as well; its rate guide and played fill are drawn directly from the pointer or the audio clock, with no transition.",
  },
  {
    question: "How fast?",
    answer: "Feedback and changes of state sit at or near 300ms and under. Longer only where the travel is the information or is seen once: an undone card coming back, and entrances. The transfer's receipt takes 600ms in all, as two 300ms legs with the relay between them.",
  },
];

const curveRows = [
  { name: "out", use: "the scrubber track settling, switch thumbs, card hints", value: "cubic-bezier(0.23, 1, 0.32, 1)" },
  { name: "in-out", use: "the note and the receipt crossing the transfer link", value: "cubic-bezier(0.77, 0, 0.175, 1)" },
  { name: "standard", use: "colour on buttons, toggles and links", value: "cubic-bezier(0.4, 0, 0.2, 1)" },
];

const timingRows = [
  { tier: "Feedback", range: "100-180ms", examples: "press states, hover color, icon changes" },
  { tier: "State change", range: "220-320ms", examples: "project rows and the media shelf opening and closing, the project gallery" },
  { tier: "Context shift", range: "350-500ms", examples: "case study and essay entrances, logo reveals" },
];

export function MotionSpec() {
  return (
    <section className="space-y-10">
      <div>
        <h2 className="text-xl font-medium mb-2">Motion Spec</h2>
        <p className="text-sm text-muted-foreground leading-relaxed max-w-prose">
          The spring and timing tiers this site runs on. Constraints, not flourishes.
        </p>
      </div>

      <div className="space-y-4">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">Decisions, in order</p>
        <ol className="divide-y divide-[hsl(var(--border))]/50">
          {decisionRows.map((row) => (
            <li key={row.question} className="py-3 first:pt-0">
              <p className="text-sm font-medium text-foreground">{row.question}</p>
              <p className="text-sm text-muted-foreground mt-1 leading-relaxed max-w-prose">{row.answer}</p>
            </li>
          ))}
        </ol>
        <p className="text-sm text-muted-foreground leading-relaxed max-w-prose">
          The order of these questions is Emil Kowalski&apos;s, from his{" "}
          <a
            href="https://aiforui.dev/skills/emil-design-eng"
            target="_blank"
            rel="noreferrer"
            className="rounded-sm underline decoration-muted-foreground/40 underline-offset-4 transition-colors duration-150 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
          >
            published design engineering skill
          </a>
          ; the essays under References argue the principles behind them. The
          answers are this site&apos;s.
        </p>
      </div>

      <div className="space-y-4">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">Spring</p>
        <ul className="divide-y divide-[hsl(var(--border))]/50">
          {springRows.map((row) => (
            <li key={row.name} className="flex flex-col gap-1 py-3 first:pt-0 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
              <div>
                <p className="text-sm font-medium text-foreground">{row.name}</p>
                <p className="text-sm text-muted-foreground mt-1">{row.use}</p>
              </div>
              <p className="text-xs text-muted-foreground font-mono shrink-0">{row.value}</p>
            </li>
          ))}
        </ul>
        <p className="text-sm text-muted-foreground leading-relaxed max-w-prose">
          Thrown and returning cards carry their release velocity into these springs. Three more
          are defined and unused: content does not animate in as you scroll. Slow motion in the
          queue divides stiffness by sixteen and damping by four, which stretches the same curve
          over four times as long; in the transfer it makes each crossing four times as long.
        </p>
      </div>

      <div className="space-y-4">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">Curves</p>
        <ul className="divide-y divide-[hsl(var(--border))]/50">
          {curveRows.map((row) => (
            <li key={row.name} className="flex flex-col gap-1 py-3 first:pt-0 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
              <div>
                <p className="text-sm font-medium text-foreground">{row.name}</p>
                <p className="text-sm text-muted-foreground mt-1">{row.use}</p>
              </div>
              <p className="text-xs text-muted-foreground font-mono shrink-0">{row.value}</p>
            </li>
          ))}
        </ul>
      </div>

      <div className="space-y-4">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">Timing tiers</p>
        <ul className="divide-y divide-[hsl(var(--border))]/50">
          {timingRows.map((row) => (
            <li key={row.tier} className="flex flex-col gap-1 py-3 first:pt-0 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
              <div>
                <p className="text-sm font-medium text-foreground">{row.tier}</p>
                <p className="text-sm text-muted-foreground mt-1">{row.examples}</p>
              </div>
              <p className="text-xs text-muted-foreground font-mono shrink-0">{row.range}</p>
            </li>
          ))}
        </ul>
      </div>

      <div className="space-y-2">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">Reduced motion</p>
        <p className="text-sm text-muted-foreground leading-relaxed max-w-prose">
          With reduced motion on, movement is removed and most changes are instant; a few keep a
          short fade. No drag-dependent interactions are required to complete core flows.
        </p>
      </div>
    </section>
  );
}
