import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";
import { AnimatedLink } from "@/components/ui/animated-link";
import { SilkMark } from "@/components/SilkMark";

export const metadata: Metadata = {
  title: "About",
  description:
    "Product engineer based in Auckland, NZ, working across mobile apps and research software. Completing a Bachelor of Computer and Information Sciences at AUT.",
  openGraph: {
    title: "About | Maxwell Young",
    description:
      "Product engineer based in Auckland, NZ, working across mobile apps and research software.",
    images: [
      {
        url: "/meta.png",
        width: 1200,
        height: 630,
        alt: "Maxwell Young - Product Engineer",
      },
    ],
  },
  alternates: {
    canonical: "https://dev.maxwellyoung.info/about",
  },
};

export default function AboutPage() {
  return (
    <main id="main-content" className="min-h-screen bg-background text-foreground">
      <div className="max-w-2xl mx-auto px-6 py-16 space-y-12">
        <header>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center rounded-sm text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
          >
            &larr; Back
          </Link>
          <div className="mt-8 flex items-end justify-between gap-6">
            <div>
              <p className="mb-2 text-[0.65rem] font-medium uppercase tracking-[0.18em] text-muted-foreground">
                Auckland, Aotearoa
              </p>
              <h1 className="text-3xl font-medium">About</h1>
            </div>
            <Image
              src="/profile_work.webp"
              alt="Maxwell Young"
              width={112}
              height={112}
              sizes="112px"
              priority
              className="h-24 w-24 flex-shrink-0 rounded-sm object-cover ring-1 ring-inset ring-border sm:h-28 sm:w-28"
            />
          </div>
        </header>

        <section className="space-y-4 leading-relaxed text-muted-foreground">
          <p>
            I&apos;m Maxwell Young, a product engineer based in Auckland, New
            Zealand. I work at{" "}
            <AnimatedLink href="https://www.silk.cx" external>Silk</AnimatedLink>
            , a platform for blogging, private archives, and multimedia
            moodboards, where I look after the mobile app across iOS and
            Android.
          </p>

          <p>
            On the side I run{" "}
            <AnimatedLink href="https://www.ninetynine.digital" external>ninetynine.digital</AnimatedLink>
            , a one-person studio for independent apps and client work. I also
            release music as{" "}
            <AnimatedLink href="https://music.maxwellyoung.info" external>Maxwell Young</AnimatedLink>
            .
          </p>

          <p>
            The work I publish spans mobile product leadership, shipped iOS
            apps, research tooling, and image-led client sites. Across all of
            it I care about the same things: a clear model, an interface that
            shows it honestly, and checking the result where people actually
            use it.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-medium">How I work</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            I build in small, checkable steps: explicit interaction states,
            accessible defaults, and enough tests or instrumentation to know
            whether a change held up. I&apos;d rather ship a narrow thing that
            works than a broad demo that doesn&apos;t.
          </p>
          <p className="text-sm leading-relaxed text-muted-foreground">
            The strongest examples are in{" "}
            <AnimatedLink href="/#projects">selected work</AnimatedLink> and the{" "}
            <AnimatedLink href="/resume">resume</AnimatedLink>; experimental
            motion and interface studies live in the{" "}
            <AnimatedLink href="/craft">Craft</AnimatedLink> section.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-medium">Experience</h2>
          <ul className="space-y-3 text-sm text-muted-foreground">
            <li>
              <span className="text-foreground font-medium">
                Mobile Design Engineer
              </span>{" "}
              at Silk (Sep 2025 &ndash; Present; led mobile from initial build
              through launch and ongoing iteration)
            </li>
            <li>
              <span className="text-foreground font-medium">
                Software Research Assistant
              </span>{" "}
              at University of Auckland (Apr 2026 &ndash; Present; design and build
              research applications end to end, including Rx-Opt and MRB-QoL 2.0)
            </li>
            <li>
              <span className="text-foreground font-medium">
                Software Research Assistant
              </span>{" "}
              at Auckland University of Technology (Nov 2025 &ndash; Jan 2026, funded sleep research)
            </li>
            <li>
              <span className="text-foreground font-medium">
                Design Engineer
              </span>{" "}
              at ninetynine.digital (Apr 2023 &ndash; Present)
            </li>
            <li>
              <span className="text-foreground font-medium">
                Data Intelligence UI Developer
              </span>{" "}
              at Spark New Zealand (Nov 2022 &ndash; Apr 2023)
            </li>
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-medium">Education</h2>
          <ul className="space-y-3 text-sm text-muted-foreground">
            <li>
              <span className="text-foreground font-medium">
                Bachelor of Computer and Information Sciences
              </span>{" "}
              &mdash; Auckland University of Technology (2024 &ndash; Nov 2026)
            </li>
            <li>
              <span className="text-foreground font-medium">
                Certificate in Web Development (Level 6)
              </span>{" "}
              &mdash; Dev Academy Aotearoa (2022)
            </li>
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-medium">Contact</h2>
          <p className="text-sm">
            <AnimatedLink href="mailto:maxwell@ninetynine.digital" external className="inline-flex min-h-11 items-center">
              maxwell@ninetynine.digital
            </AnimatedLink>
          </p>
          <div className="flex gap-4 text-sm">
            <AnimatedLink href="https://github.com/maxwellyoung" external className="inline-flex min-h-11 items-center">
              GitHub
            </AnimatedLink>
            <AnimatedLink href="https://www.linkedin.com/in/maxwell-young-a55032125/" external className="inline-flex min-h-11 items-center">
              LinkedIn
            </AnimatedLink>
            <AnimatedLink href="https://maxwell.silk.cx/" external className="inline-flex min-h-11 items-center gap-1.5">
              <SilkMark />
              Silk
            </AnimatedLink>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-medium">Explore</h2>
          <div className="flex flex-wrap gap-4 text-sm">
            <AnimatedLink href="/#projects" className="inline-flex min-h-11 items-center">Projects</AnimatedLink>
            <AnimatedLink href="/craft" className="inline-flex min-h-11 items-center">Craft</AnimatedLink>
            <AnimatedLink href="/resume" className="inline-flex min-h-11 items-center">Resume</AnimatedLink>
          </div>
        </section>

        <SiteFooter />
      </div>
    </main>
  );
}
