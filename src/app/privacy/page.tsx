import { Metadata } from "next";
import { BackLink } from "@/components/BackLink";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Privacy policy for dev.maxwellyoung.info. Learn about what anonymous data is collected and how it is used on this portfolio site.",
};

export default function PrivacyPage() {
  return (
    <main id="main-content" className="min-h-screen bg-background text-foreground">
      <div className="max-w-2xl mx-auto px-6 py-12 sm:py-16">
      <BackLink href="/" label="Back" className="mb-8" />

      <h1 className="text-3xl font-medium mb-6">Privacy Policy</h1>

      <div className="space-y-4 text-muted-foreground">
        <p>
          This portfolio uses privacy-limited analytics from{" "}
          <a
            href="https://posthog.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-foreground underline underline-offset-2"
          >
            PostHog
          </a>{" "}
          and Vercel Analytics to understand which public pages and project
          links are useful. PostHog autocapture, session recording, and
          persistent browser identifiers are disabled.
        </p>

        <h2 className="text-lg font-medium text-foreground mt-6 mb-2">
          What data is collected
        </h2>
        <ul className="list-disc pl-4 space-y-1">
          <li>Page URL and navigation events</li>
          <li>Browser and device category</li>
          <li>Coarse country-level location where supplied by the analytics provider</li>
        </ul>

        <h2 className="text-lg font-medium text-foreground mt-6 mb-2">
          What data is not collected
        </h2>
        <ul className="list-disc pl-4 space-y-1">
          <li>Form contents or email messages</li>
          <li>Account, payment, or authentication data</li>
          <li>Session recordings</li>
          <li>Cross-site advertising profiles</li>
        </ul>

        <h2 className="text-lg font-medium text-foreground mt-6 mb-2">
          Contact
        </h2>
        <p>
          Questions about this policy? Email{" "}
          <a
            href="mailto:maxwell@ninetynine.digital"
            className="text-foreground underline underline-offset-2"
          >
            maxwell@ninetynine.digital
          </a>
        </p>

        <p className="text-xs text-muted-foreground mt-8">
          Last updated: July 2026
        </p>
      </div>

      <SiteFooter />
      </div>
    </main>
  );
}
