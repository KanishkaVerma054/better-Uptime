"use client";

import { useState } from "react";
import { barHeight } from "@/components/CheckBars";
import { cn } from "@/lib/utils";

// Made-up data for the landing page: 80 checks, 3 minutes apart, with one 9 minute outage
const RESPONSE_TIMES = [212, 198, 240, 225, 310, 204, 190, 265, 233, 218, 420, 247, 205, 196, 288, 230];
const CHECKS = Array.from({ length: 80 }, (_, i) => {
  const isDown = i >= 52 && i <= 54;
  let responseTime = RESPONSE_TIMES[(i * 7) % 16] + ((i * 37) % 60);
  // the site gets slower just before it goes down
  if (i >= 47 && i < 52) responseTime = 400 + (i - 47) * 180;
  return { status: isDown ? "Down" : "Up", response_time_ms: responseTime, minutesAgo: (79 - i) * 3 };
});

function timeAgo(minutes: number) {
  if (minutes === 0) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  return `${Math.floor(minutes / 60)} h ${minutes % 60} min ago`;
}

export function ExampleChecks() {
  const [active, setActive] = useState<number | null>(null);
  const check = active === null ? null : CHECKS[active];

  return (
    <figure>
      <figcaption className="mx-auto flex max-w-6xl flex-wrap justify-between gap-x-6 gap-y-1 px-5 pb-4 text-sm sm:px-8 sm:text-base">
        <span className="text-muted-foreground">Example: shop.example.com, last 4 hours</span>
        <span className="tabular-nums">
          {!check && "77 checks up, 3 checks down"}
          {check?.status === "Up" && `${timeAgo(check.minutesAgo)}: up, answered in ${check.response_time_ms} ms`}
          {check?.status === "Down" && `${timeAgo(check.minutesAgo)}: down, no answer`}
        </span>
      </figcaption>
      <div
        role="img"
        aria-label="80 example checks. The site slows down, fails 3 checks, then recovers."
        className="flex h-40 items-end sm:h-56"
        onPointerLeave={() => setActive(null)}
      >
        {CHECKS.map((c, i) => (
          <div
            key={i}
            onPointerEnter={() => setActive(i)}
            onPointerDown={() => setActive(i)}
            // phones only have room for the latest 40 checks
            className={cn("h-full flex-1 items-end px-px sm:px-[2px]", i < 40 ? "hidden sm:flex" : "flex")}
          >
            <span
              style={{ height: `${barHeight(c)}%`, animationDelay: `${i * 8}ms` }}
              className={cn(
                "bar-grow w-full rounded-t-[2px]",
                c.status === "Up" ? "bg-up" : "bg-down",
                active !== null && active !== i && "opacity-50"
              )}
            />
          </div>
        ))}
      </div>
    </figure>
  );
}
