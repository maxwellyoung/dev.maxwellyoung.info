export interface Essay {
  title: string;
  slug: string;
  excerpt: string;
  date: string;
  readTime: string;
  category: string;
  featured: boolean;
  content: string;
}

type EssaySource = Omit<Essay, "readTime">;

const essaySources: EssaySource[] = [
  {
    title: "88 PRs to Android Parity",
    slug: "88-prs-to-android-parity",
    excerpt:
      "Closing the last 10% between iOS and Android without turning a release week into whack-a-mole: exact-build baselines, small single-purpose PRs, and moving recurring review friction into executable checks.",
    date: "2026-12-20",
    category: "Engineering",
    featured: false,
    content: `Most cross-platform mobile apps do not fail on Android during initial feature development. They fail in the last 10% before a store launch, when the iOS build feels finished and someone finally spends an afternoon using Android on mid- or low-tier hardware.

That is when small platform differences stack up into a different product. Effects that are nearly free on recent iPhones turn into dropped frames or visual glitches on Android: software-rendered masks, extra saveLayer passes, blurred shadows on floating chrome, eager worklets running on idle overlays, and screens mounting heavy subtrees before a navigation transition finishes.

The usual response is a single Android polish branch that touches half the app at once. Those branches almost always stall. Half the fixes interact with each other, reviewers cannot tell which change caused a new regression, and every manual QA pass finds three new issues while trying to verify one.

## Lock the Baseline to an Exact Build

Before touching code, the first rule was boring: every parity check had to name the exact commit and build it tested.

When you iterate quickly on a mobile build, stale artefacts are the quietest source of wasted work. You fix a bug, forget to confirm the device or preview picked up the new binary, and spend an hour debugging a commit from yesterday. Passing the exact repository and commit SHA into the local Android build and parity loop eliminated that whole class of ambiguity.

Every fix was measured against the baseline on the same Android surface: same route, same scroll state, same data. If a before/after pair did not match on data or aspect ratio, it got recaptured instead of explained away.

## Slice Into Single-Purpose PRs

Across a seven-day push toward Android parity and store readiness, the work landed as 88 PRs across 231 agent runs, roughly 2.6 runs per PR.

The speed did not come from generating giant diffs. It came from refusing to bundle unrelated causes into the same PR. Nearly every performance or visual defect had one narrow, testable fix:

1. **Software masks and gradient passes**: removing Android MaskedView software masks and duplicate top-gradient passes.
2. **View recycling and layer overhead**: recycling card image views in place and dropping unnecessary saveLayer chrome passes.
3. **Transitions and scroll worklets**: deferring pushed screen mounts until after transitionEnd and guarding redundant scroll worklet writes.
4. **Idle work and navigation churn**: isolating tab-bar material from pathname churn and cutting worklets on idle overlays.
5. **Low-tier hardware budgets**: disabling low-tier Android card elevations, floating shadow blur, and hidden shimmer pulses, while bounding list batching and deferring hidden sheets until opened.

Each change stayed small enough to review in minutes, revert cleanly if a device check disagreed, and verify at the exact layer where it mattered.

## Separate Execution From Critique

Weekly engineering telemetry makes the difference between execution loops and open-ended critique loops hard to ignore.

In the same seven-day window, focused implementation threads averaged roughly 199 runs per PR across the whole workspace, and 2.6 runs per PR inside the tightly scoped Android parity workstream. Open-ended multi-model review loops without tight boundaries averaged 2,708 runs per PR.

Multi-model councils earn their keep when a call is ambiguous: architecture seams, trade-offs between two valid UX directions, or catching subtle state bugs before shipping. They are a poor way to discover mechanical defects like horizontal overflow, clipped buttons, or an unmounted screen. Separating execution from critique meant running fast, scoped implementation loops for concrete parity bugs and reserving blind review rounds for genuinely open visual or architectural calls.

## Turn Recurring Prose Into Executable Checks

Whenever the same defect shows up across multiple threads, adding another sentence to a checklist rarely fixes it. Agents and humans alike skim prose under time pressure.

Looking back across the week's friction logs, three patterns kept repeating: layout shift and overflow issues, stale preview or build drift, and local worktree disk-space pressure. Every one of those belongs in a deterministic script, not a prompt rule:

1. **DOM geometry pre-review gate**: a headless check that fails fast on horizontal overflow, clipped controls, overlapping interactive elements, and CLS above 0.01 before any visual review round starts.
2. **Build-SHA assertion**: verifying the running preview or device build matches HEAD before scoring it.
3. **Recoverable worktree pruning**: archiving and clearing idle worktrees before hitting storage ceilings mid-thread.

When a failure mode becomes a three-second local exit code instead of a review comment, it stops recurring.

## Measured Takeaways

Three numbers now guide how I run high-churn release weeks:

1. **Runs per PR**: when a single thread crosses 25 runs with zero PRs, it is a spiral alert, not deep focus. Stop, cut scope to one vertical slice, or prove the hypothesis with a minimal test.
2. **Time-of-day yield**: late-night sessions between midnight and 5am accounted for 12.6% of prompts this week and produced 0% of shipped PRs, compared to an 8.1% PR rate on daytime threads. Late-night hours suit reading or sketches, not chasing store blockers.
3. **One cause per PR**: parity work moves fastest when each PR fixes one measurable defect on a verified build, leaving a clean trail if anything regresses on real hardware.`,
  },
  {
    title: "The Lab I’d Build Twice",
    slug: "the-lab-id-build-twice",
    excerpt:
      "I’d build the mobile performance lab again. I’d change what happened when I switched it off.",
    date: "2026-12-16",
    category: "Engineering",
    featured: false,
    content: `One of my favourite ways to test a feed is to scroll past a photo I like.

I go a little further, stop, then scroll back up to have a proper look. Sometimes, in the exact spot where I saw the photo a second ago, there’s a grey rectangle.

I find this much more frustrating than waiting for an image to load the first time. I’ve already seen it. As far as I’m concerned, the app has it.

I spent a good deal of time trying to understand what happens in that second. Eventually I had a small lab running on a Mac mini, with physical phones, repeatable gestures and a way to compare builds. By the time I was leaving the team, the same machine was part of the release process.

The team retired most of the lab. I agreed with the decision and was surprised by how sad I felt about it. I wanted to work out where, along the way, I’d overengineered something I still think was worth building.

## The second half of the gesture

When I’m testing a feed, I have a tendency to scroll in one direction for much longer than I ever would as a user. It’s a useful way to find out whether the app can keep up. It also gives the app a considerable advantage. I’m very predictable.

As long as I keep going, the app can prepare images ahead of me and free up memory by dropping some of the ones I’ve passed. The moment I turn around, both decisions can work against me.

On a phone with limited memory, keeping more images around has a cost. I wanted to know how much I could afford to keep, and whether the work I was doing ahead of the scroll was getting in the way of what was already on screen.

Here’s one reason I wanted to be able to replay that gesture. Each bar below represents the time spent preparing a frame. Drag the slider from left to right and watch the average.

[Figure 1. A 12 ms average can hide a single 48 ms frame.]

In this example I’ve borrowed a little time from 35 frames and given it all to one. The average stays at 12 ms. On a 60 Hz display, a new frame is due roughly every 16.7 ms. A single frame that takes 48 ms can leave you looking at an old image for several refreshes.

I’d want to know where my thumb was when that happened. If the spike consistently lined up with the change in direction, I’d have a much better idea of where to start looking. I could change how far ahead the app loaded images and run the same gesture again.

## Try the slower build first

There’s a lovely complication with comparing two builds on the same phone. The first run can change the conditions of the second.

If the second build is consistently slower, try running it first. You might discover that what you’ve been measuring is how well the phone performs once it’s warm.

The most useful result I got out of the lab was a reason to undo a change I liked.

## The cost of coming back

On Android, I’d made the grid render fewer rows beyond the edge of the screen when you switched to another tab. I wanted to free up some memory. Why keep all those images ready for a screen you couldn’t even see?

I’d made the same assumption as the feed that showed me the grey rectangle. I’d assumed you were finished looking at it.

On the phone we used to test lower-end Android performance, the share of frames that missed their deadline during tab switches went from roughly one in thirteen to one in five. My best explanation was that we’d moved the work of preparing those images into the moment you came back.

I turned that behaviour off by default. The grid could still start small the first time you opened it. Once it had expanded, switching tabs would leave it alone.

I also wrote a test that takes the grid through that exact sequence and checks how far beyond the screen it’s set to draw. It would catch me making the same change again. To say how much smoother the switch became, I’d need another measurement on the phone. I don’t have that number.

That’s the part of the lab I’d build again. It gave me a reason to change my mind about my own code.

## Who needs the lab?

Suppose I test a build on Tuesday. On Wednesday we make a small change and produce another build. When someone goes to submit Wednesday’s version, I want it to be obvious that my results belong to Tuesday’s.

The lab already knew exactly which build it had tested. It made sense to use that information when we reviewed a release. What I didn’t appreciate at the time was how much responsibility I was giving the machine that produced it.

In the diagram below, unplug the lab. Then leave it unplugged and switch from Required to Optional.

[Figure 2. An optional lab can go offline while the approval path stays open.]

There are two decisions here that I’d now make separately. Does this change need to be tested on a physical phone? Does it need to be tested on my particular collection of phones, through software I maintain?

For a change to how the feed recycles images, I have a fairly strong opinion about the first one. I’d be happy for someone to answer the second by picking up a phone at their desk.

I’d keep the build check in the release workflow. Whoever reviews the release should be able to see which checks ran against that exact build, which are missing and who signed off. The lab could contribute results there. A teammate with the same build and a short set of instructions could too.

## The cost I missed

I enjoyed maintaining the lab. That made me a poor judge of how much work it was.

Over time I’d learnt which failures were worth investigating in the app and which ones meant I should walk over to the desk and check the cable. I could make that call quite quickly. I’d barely accounted for the time it would take someone else to learn how.

There’s a test I wish I’d run much earlier. I’d switch off the Mac mini, sit next to a teammate and ask them to take a build through review. I’d see how far they got before I felt the need to explain something.

I suspect I’d have learnt a lot in the first five minutes.`,
  },
  {
    title: "Spring Settings Are Design Decisions",
    slug: "the-invisible-details-of-interaction-design",
    excerpt:
      "Why spring settings are a design decision, and where this site's project list uses them.",
    date: "2026-01-29",
    category: "Motion Design",
    featured: true,
    content: `A spring has three numbers: stiffness, damping and mass. They decide whether a panel
snaps into place, drifts, or overshoots and wobbles back. Nobody sees the numbers, but
everyone feels the result, so choosing them is a design decision, not an implementation
detail to settle at the end.

## What the Numbers Do

Stiffness is how hard the spring pulls toward its target. Damping is how quickly that
motion dies away. Mass is how heavy the moving thing feels. High stiffness with low
damping arrives fast and overshoots. Moderate stiffness with more damping arrives a little
later and stops cleanly.

\`\`\`typescript
// Arrives fast, overshoots, wobbles before it settles
const overshooting = {
  stiffness: 400,
  damping: 10,
  mass: 0.5,
}

// Arrives a little later and stops without overshoot
const settled = {
  stiffness: 200,
  damping: 29,
  mass: 1,
}
\`\`\`

Neither is better in general. Overshoot suits something you threw, like a card flicked off
screen. It is wrong for a control that should simply answer, because the wobble reads as
hesitation. So the values belong with the palette and the type scale: a small set, chosen
once, reused everywhere.

## Where This Shows Up Here

On this site's project list, the chevron turns on the snappy spring (stiffness 500,
damping 35): it answers the click and settles without a wobble. The row itself opens on a
timed curve instead, 300ms for height and 200ms for opacity, and it closes faster than it
opens, in 220ms, because leaving should cost less than arriving. With reduced motion on,
both drop to zero.

None of that shows up in a mockup. It only exists once the interface runs, which is why I
tune it in code, with the thing in my hand, rather than describing it and handing it off.`,
  },
  {
    title: "Motion Grammar for Humane Interfaces",
    slug: "motion-grammar-for-humane-interfaces",
    excerpt:
      "The small set of durations and springs this site defines, and why one shared set matters more than any single value.",
    date: "2026-01-28",
    category: "Design Systems",
    featured: false,
    content: `Motion is part of what an interface says. If every component picks its own timing,
the interface talks over itself; if nothing moves, changes of state arrive without warning.
A motion grammar is a small set of durations and springs that everything draws from.

## Rhythm

I sort motion into three tiers. Immediate feedback, like a press or a toggle, takes
100–180ms. A change of state, like a row opening, takes 220–320ms. A large move, like a
sheet or a page, takes 350–500ms.

## What It Looks Like Here

On this site the grammar lives in one file: duration tokens of 100, 150, 250 and 400ms for
everyday work, 600ms kept for rare large moves, and six named springs. A button press uses
snappy; the softest springs were meant for scroll reveals, which are switched off. Presses in
the studies, project row chevrons and carousel slides use the snappy spring. In the queue
study on the Craft page a thrown card leaves on gentle (softer when let go slowly) and a released one returns on
default, each starting from the speed it was let go at. Most other timings are set where
they are used, and the project rows use the timed curve described in the first essay.

## Three Rules

1. **Every animation has a job**: feedback, orientation or continuity. If it has none, it goes.
2. **Related changes move alike**: the same kind of change gets the same token.
3. **Reduced motion is respected**: with it on, movement and stagger are removed and most changes are instant; a few keep a short fade.`,
  },
  {
    title: "The Typography System Behind Strawhouse",
    slug: "the-typography-system-behind-strawhouse",
    excerpt:
      "Type choices for an unlaunched gallery site: a serif for exhibitions, a plain sans for descriptions, and what that layout costs.",
    date: "2026-01-27",
    category: "Typography",
    featured: false,
    content: `Strawhouse is a gallery site I designed that hasn't launched, so there's no public link
yet. This note is about its type system, not a finished product.

Many gallery sites borrow the layout of a shop: a grid of thumbnails, prices and filters.
I wanted Strawhouse to read more like an exhibition catalog, where the text around a work
is set with the same care as the hang.

## The Hierarchy

Exhibition titles are set large in Sentient, a serif, at its regular 400 weight, so they
have presence without the weight of a bold. Artist names are in title case, never all
caps, so a name reads as a name rather than a label.

Body text is General Sans with generous line spacing and a ragged right edge. Justified
text opens uneven gaps between words, and in short gallery descriptions those gaps show.

## The Tradeoff

An editorial layout takes more vertical space than a grid, so fewer works fit on screen at
once. For a small gallery showing a few artists at a time, I chose reading over browsing
density. A larger catalog would need a denser index beside it.`,
  },
];

const WORDS_PER_MINUTE = 220;

/** Read time from the text itself, so the label can't drift from the essay. */
export function readTimeFor(content: string): string {
  const words = content.split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.round(words / WORDS_PER_MINUTE))} min`;
}

export const essays: Essay[] = essaySources.map((essay) => ({
  ...essay,
  readTime: readTimeFor(essay.content),
}));

/**
 * Split essay text into blocks on blank lines, keeping a fenced code block whole
 * even when the code itself contains a blank line.
 */
export function splitEssayBlocks(content: string): string[] {
  const blocks: string[] = [];
  let current: string[] = [];
  let inFence = false;
  for (const line of content.split("\n")) {
    if (line.trimStart().startsWith("```")) inFence = !inFence;
    if (!inFence && line.trim() === "") {
      if (current.length) blocks.push(current.join("\n"));
      current = [];
      continue;
    }
    current.push(line);
  }
  if (current.length) blocks.push(current.join("\n"));
  return blocks;
}

export function getEssay(slug: string): Essay | undefined {
  return essays.find((essay) => essay.slug === slug);
}

export function getAllEssaySlugs(): string[] {
  return essays.map((essay) => essay.slug);
}
