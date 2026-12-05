import Link from "next/link";
import { PreloadDisplayFont } from "@/components/PreloadDisplayFont";
import { BasketcaseLegalNav } from "./legal-nav";

interface BasketcaseLegalLayoutProps {
  eyebrow: string;
  title: string;
  intro: string;
  children: React.ReactNode;
}

export function BasketcaseLegalLayout({
  eyebrow,
  title,
  intro,
  children,
}: BasketcaseLegalLayoutProps) {
  return (
    <main id="main-content" className="min-h-screen bg-[#f7f1e6] text-[#071321]">
      <PreloadDisplayFont />
      <div className="mx-auto w-full max-w-3xl px-6 py-14">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/basketcase"
            className="inline-flex min-h-11 items-center text-sm text-[#071321]/65 transition-colors hover:text-[#071321] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1177d5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f7f1e6]"
          >
            Basketcase
          </Link>
          <BasketcaseLegalNav />
        </div>

        <header className="mt-12 border-b border-[#071321]/[0.12] pb-8">
          <p className="text-xs uppercase tracking-[0.12em] text-[#071321]/65">
            {eyebrow}
          </p>
          <h1 className="mt-3 font-display text-4xl font-light tracking-tight md:text-5xl">
            {title}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#071321]/[0.72]">
            {intro}
          </p>
        </header>

        <div className="mt-10 space-y-8 text-sm leading-7 text-[#071321]/[0.72]">
          {children}
        </div>

        <footer className="mt-16 flex flex-col gap-2 border-t border-[#071321]/[0.12] pt-6 text-sm text-[#071321]/65 sm:flex-row sm:items-center sm:justify-between">
          <p>Basketcase is built by Maxwell Young through ninetynine.digital.</p>
          <Link className="inline-flex min-h-11 items-center transition-colors hover:text-[#071321] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1177d5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f7f1e6]" href="/#projects">
            Back to work
          </Link>
        </footer>
      </div>
    </main>
  );
}

export function LegalSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-3">
      <h2 className="text-lg font-medium text-[#071321]">{title}</h2>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

export function LegalList({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-2 pl-5">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}
