import { cn } from "@/lib/utils";

// The Silk glyph, masked so it takes the surrounding text colour and follows
// link hover and dark mode instead of carrying its own fills.
export function SilkMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("inline-block size-[0.95em] shrink-0 bg-current", className)}
      style={{
        WebkitMask: "url(/company-logos/silk-mark.svg) center / contain no-repeat",
        mask: "url(/company-logos/silk-mark.svg) center / contain no-repeat",
      }}
    />
  );
}
