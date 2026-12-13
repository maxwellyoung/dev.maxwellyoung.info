
const references = [
  {
    title: "You Don't Need Animations",
    source: "Emil Kowalski",
    href: "https://emilkowal.ski/ui/you-dont-need-animations",
    note: "The case for asking what an animation is for, and how often it will be seen, before building it.",
    takeaways: [
      "How often something is seen decides whether it should move at all.",
      "Actions started from the keyboard are never animated.",
      "Interface animation generally stays under 300ms.",
    ],
  },
  {
    title: "Great Animations",
    source: "Emil Kowalski",
    href: "https://emilkowal.ski/ui/great-animations",
    note: "What motion that feels right has in common: natural, fast, purposeful, performant, interruptible, accessible.",
    takeaways: [
      "Animate transform and opacity; padding and margin cost layout and paint.",
      "Motion should be interruptible at any time and stay smooth.",
      "With reduced motion, keep the fade and drop the travel.",
    ],
  },
  {
    title: "Building a Drawer Component",
    source: "Emil Kowalski",
    href: "https://emilkowal.ski/ui/building-a-drawer-component",
    note: "What it took to make a web drawer drag like the iOS sheet. The queue study borrows its rules for a hand on a moving thing.",
    takeaways: [
      "A flick should count without reaching a distance threshold.",
      "Past a boundary, the more you drag the less it moves.",
      "After the first touch, later touches are ignored until release.",
    ],
  },
  {
    title: "Building Glass for the Web",
    source: "Aave Design",
    href: "https://aave.com/design/building-glass-for-the-web",
    note: "A useful breakdown of turning a tactile glass material into a browser-tested component family.",
    takeaways: [
      "Material effects need browser proof before they become product language.",
      "The best polish is tied to component behavior, not decoration.",
      "Performance details are part of the design system.",
    ],
  },
];

export function CraftReferences() {
  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-xl font-medium mb-2">References</h2>
        <p className="text-sm text-muted-foreground leading-relaxed max-w-prose">
          External design engineering notes worth keeping close. The interaction studies and the motion spec above lean on the first three.
        </p>
      </div>

      <ul className="divide-y divide-[hsl(var(--border))]/50 border-t border-[hsl(var(--border))]/50">
        {references.map((reference) => (
          <li key={reference.href} className="py-5">
            <a
              href={reference.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group block rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-wider text-muted-foreground">
                    {reference.source}
                  </p>
                  <h3 className="mt-2 text-base font-medium text-foreground transition-colors group-hover:text-accent">
                    {reference.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {reference.note}
                  </p>
                </div>
              </div>

              <ul className="mt-4 grid gap-2 text-sm text-muted-foreground sm:grid-cols-3">
                {reference.takeaways.map((takeaway) => (
                  <li
                    key={takeaway}
                    className="border-l border-[hsl(var(--border))] pl-3 leading-relaxed"
                  >
                    {takeaway}
                  </li>
                ))}
              </ul>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
