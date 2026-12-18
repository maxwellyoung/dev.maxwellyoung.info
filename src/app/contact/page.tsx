import { AucklandTimeZone } from "@/components/AucklandTimeZone";
import { Metadata } from "next";
import Link from "next/link";
import { BackLink } from "@/components/BackLink";
import { SiteFooter } from "@/components/SiteFooter";
import { TrackedActionLink } from "@/components/TrackedActionLink";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact Maxwell Young, a software and design engineer moving to New York (J-1 eligible), working across mobile, web, APIs, and AI tooling.",
  alternates: {
    canonical: "https://dev.maxwellyoung.info/contact",
  },
  openGraph: {
    title: "Contact Maxwell Young",
    description:
      "Contact Maxwell Young for software engineering work across mobile, web, APIs, and reliability.",
    url: "https://dev.maxwellyoung.info/contact",
    images: [
      {
        url: "/meta.png",
        width: 1200,
        height: 630,
        alt: "Contact Maxwell Young",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact Maxwell Young",
    description:
      "Contact Maxwell Young for software engineering work across mobile, web, APIs, and reliability.",
    images: ["/meta.png"],
  },
};

export default function ContactPage() {
  return (
    <main id="main-content" className="min-h-screen bg-background text-foreground">
      <div className="max-w-2xl mx-auto px-6 py-12 sm:py-16">
      <BackLink href="/" label="Back" className="mb-8" />

      <h1 className="text-3xl font-medium mb-6">Contact</h1>

      <div className="space-y-8 text-muted-foreground">
        <p className="leading-relaxed">
          For roles, projects, or collaborations, email is best.
        </p>

        <div>
          <h2 className="text-sm font-medium text-foreground mb-2">Availability</h2>
          <p className="leading-relaxed">
            Graduated Dec 2026 (BCIS, Software Development and Data Science, AUT).
            Moving to New York and open to full-time NYC software, product, and
            design engineering roles (J-1 Work USA eligible via third-party
            sponsor, no H-1B lottery), paid trial weeks, and January 2027
            contract sprints with US Eastern overlap.
          </p>
        </div>

        <div>
          <h2 className="text-sm font-medium text-foreground mb-0.5">Email</h2>
          <TrackedActionLink
            href="mailto:maxwell@ninetynine.digital?subject=Project%20Inquiry"
            external
            eventName="contact_primary_cta_clicked"
            eventProps={{ target: "email" }}
            className="inline-flex min-h-11 items-center rounded-sm underline underline-offset-2 hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
          >
            maxwell@ninetynine.digital
          </TrackedActionLink>
        </div>

        <div>
          <h2 className="text-sm font-medium text-foreground mb-0.5">Elsewhere</h2>
          <ul className="space-y-0">
            <li>
              <a
                href="https://github.com/maxwellyoung"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center rounded-sm underline underline-offset-2 hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
              >
                GitHub
              </a>
            </li>
            <li>
              <a
                href="https://www.linkedin.com/in/maxwell-young-a55032125/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center rounded-sm underline underline-offset-2 hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
              >
                LinkedIn
              </a>
            </li>
            <li>
              <a
                href="https://maxwell.silk.cx/"
                target="_blank"
                rel="noopener noreferrer"
                className="hit-x inline-flex min-h-11 items-center rounded-sm underline underline-offset-2 hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
              >
                Silk
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-medium text-foreground mb-2">Location</h2>
          <p>Auckland, New Zealand (moving to New York) - <AucklandTimeZone /></p>
        </div>

        <p className="text-sm">
          More context on{" "}
          <Link
            href="/about"
            className="rounded-sm underline underline-offset-2 hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
          >
            about
          </Link>
          {" "}or{" "}
          <Link
            href="/#projects"
            className="rounded-sm underline underline-offset-2 hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
          >
            work
          </Link>
          .
        </p>
      </div>

      <SiteFooter />
      </div>
    </main>
  );
}
