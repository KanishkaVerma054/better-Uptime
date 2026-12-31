import { useState } from "react";
import type { Check } from "@/lib/websites";
import { cn } from "@/lib/utils";

const TOTAL_BARS = 30;

// The slower the answer, the taller the bar. A failed check is always full height.
export function barHeight(check: { status: string; response_time_ms: number }) {
  if (check.status !== "Up") return 100;
  return Math.min(20 + check.response_time_ms / 20, 80);
}

function checkText(check: Check) {
  const time = new Date(check.createdAt).toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
  if (check.status !== "Up") return `${time}: down, no answer`;
  return `${time}: up, answered in ${check.response_time_ms} ms`;
}

// One bar per check, oldest on the left. Checks that haven't happened yet are short grey bars.
export function CheckBars({ checks, className }: { checks: Check[]; className?: string }) {
  // the id, not the position, because the bars move left when a new check comes in
  const [activeId, setActiveId] = useState<string | null>(null);

  const oldestFirst = [...checks].reverse();
  const emptyBars = Array.from({ length: Math.max(TOTAL_BARS - checks.length, 0) });
  const downChecks = checks.filter((c) => c.status === "Down").length;
  const activeCheck = checks.find((c) => c.id === activeId);

  return (
    <div className={className}>
      <p className="mb-2 truncate text-sm text-muted-foreground tabular-nums">
        {activeCheck ? checkText(activeCheck) : `Last ${TOTAL_BARS} checks`}
      </p>
      <div
        role="img"
        aria-label={`Last ${checks.length} checks, ${downChecks} down`}
        className="flex h-10 items-end"
        onPointerLeave={() => setActiveId(null)}
      >
        {emptyBars.map((_, i) => (
          <div key={i} className="flex h-full flex-1 items-end px-[1.5px]" onPointerEnter={() => setActiveId(null)}>
            <span className="h-[12%] w-full rounded-[1px] bg-border" />
          </div>
        ))}
        {oldestFirst.map((check) => (
          // the full height reacts to the pointer, so short bars are easy to hover
          <div
            key={check.id}
            className="flex h-full flex-1 items-end px-[1.5px]"
            onPointerEnter={() => setActiveId(check.id)}
            onPointerDown={() => setActiveId(check.id)}
          >
            <span
              style={{ height: `${barHeight(check)}%` }}
              className={cn(
                "w-full rounded-[1px]",
                check.status === "Up" ? "bg-up" : "bg-down",
                activeCheck && activeCheck.id !== check.id && "opacity-50"
              )}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
