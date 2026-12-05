"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/basketcase/privacy", label: "Privacy" },
  { href: "/basketcase/terms", label: "Terms" },
  { href: "/basketcase/support", label: "Support" },
];

/** The legal pages' nav, marking the page you're on. */
export function BasketcaseLegalNav() {
  const pathname = usePathname();
  return (
    <nav className="flex items-center gap-4 text-sm text-[#071321]/60">
      {LINKS.map((link) => {
        const current = pathname === link.href;
        const needsHitExpand = link.label === "Terms";
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={current ? "page" : undefined}
            className={`${needsHitExpand ? "hit-x " : ""}inline-flex min-h-11 items-center transition-colors hover:text-[#071321] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1177d5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f7f1e6] ${current ? "font-medium text-[#071321]" : ""}`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
