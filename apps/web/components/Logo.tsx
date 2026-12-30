import Link from "next/link";

// Four check bars that make a "U": the site was up, went down, and came back up.
// The favicon (app/icon.svg) uses the same shape.
export function Logo() {
  return (
    <Link href="/" className="flex shrink-0 items-center gap-2.5 rounded-sm">
      <svg viewBox="5 6 22 20" className="h-5 w-auto fill-up" aria-hidden="true">
        <rect x="5" y="6" width="4" height="20" rx="1" />
        <rect x="11" y="18" width="4" height="8" rx="1" />
        <rect x="17" y="18" width="4" height="8" rx="1" />
        <rect x="23" y="6" width="4" height="20" rx="1" />
      </svg>
      <span className="font-wide text-lg font-semibold">Better Uptime</span>
    </Link>
  );
}
