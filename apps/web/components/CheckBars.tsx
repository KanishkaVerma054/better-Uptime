import type { Check } from "@/lib/websites";
import { cn } from "@/lib/utils";

const TOTAL_BARS = 30;

// The slower the answer, the taller the bar. A failed check is always full height.
export function barHeight(check: { status: string; response_time_ms: number }) {
  if (check.status !== "Up") return 100;
  return Math.min(20 + check.response_time_ms / 20, 80);
}

// One bar per check, oldest on the left. Checks that haven't happened yet are short grey bars.
export function CheckBars({ checks, className }: { checks: Check[]; className?: string }) {
  const oldestFirst = [...checks].reverse();
  const emptyBars = Array.from({ length: Math.max(TOTAL_BARS - checks.length, 0) });
  const downChecks = checks.filter((c) => c.status === "Down").length;

  return (
    <div
      role="img"
      aria-label={`Last ${checks.length} checks, ${downChecks} down`}
      className={cn("flex h-10 items-end gap-[3px]", className)}
    >
      {emptyBars.map((_, i) => (
        <span key={i} className="h-[12%] flex-1 rounded-[1px] bg-border" />
      ))}
      {oldestFirst.map((check) => (
        <span
          key={check.id}
          title={
            check.status === "Up"
              ? `${new Date(check.createdAt).toLocaleString()}: up, ${check.response_time_ms} ms`
              : `${new Date(check.createdAt).toLocaleString()}: down`
          }
          style={{ height: `${barHeight(check)}%` }}
          className={cn("flex-1 rounded-[1px]", check.status === "Up" ? "bg-up" : "bg-down")}
        />
      ))}
    </div>
  );
}
