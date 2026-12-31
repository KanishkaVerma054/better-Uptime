import { useEffect, useState } from "react";
import { barHeight } from "@/components/CheckBars";
import { Button } from "@/components/ui/button";
import { groupChecks, type Bar } from "@/lib/groupChecks";
import { cn } from "@/lib/utils";
import { getChecks, type Range } from "@/lib/websites";

const RANGES: { value: Range; label: string }[] = [
  { value: "3h", label: "3 hours" },
  { value: "24h", label: "24 hours" },
  { value: "7d", label: "7 days" },
];

// a new website has only a few checks, so the 3 hour graph is filled up with grey bars
const MIN_BARS = 60;

const timeFormat = new Intl.DateTimeFormat([], {
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

function barText(bar: Bar) {
  // a bar with only one check
  if (bar.from === bar.to) {
    const time = timeFormat.format(bar.from);
    return bar.down > 0 ? `${time}: down, no answer` : `${time}: up, answered in ${bar.averageMs} ms`;
  }

  const time = timeFormat.formatRange(bar.from, bar.to);
  if (bar.up + bar.down === 0) return `${time}: no checks`;
  if (bar.up === 0) return `${time}: ${bar.down} down`;
  return `${time}: ${bar.up} up, ${bar.down} down, average ${bar.averageMs} ms`;
}

// red if any check failed, so a short outage is never hidden
function barColor(bar: Bar) {
  if (bar.down > 0) return "bg-down";
  if (bar.up > 0) return "bg-up";
  return "bg-border";
}

function heightOf(bar: Bar) {
  if (bar.up + bar.down === 0) return 4;
  return barHeight({ status: bar.up > 0 ? "Up" : "Down", response_time_ms: bar.averageMs });
}

type ChecksGraphProps = {
  websiteId: string;
  latestCheckId?: string; // changes when there is a new check, and then the graph loads again
};

export function ChecksGraph({ websiteId, latestCheckId }: ChecksGraphProps) {
  const [range, setRange] = useState<Range>("24h");
  const [loaded, setLoaded] = useState<{ range: Range; bars: Bar[] } | null>(null);
  const [failed, setFailed] = useState(false);
  const [activeFrom, setActiveFrom] = useState<number | null>(null);

  useEffect(() => {
    // if the user picks another range before this one has loaded, its answer is ignored
    let ignore = false;

    getChecks(websiteId, range)
      .then((checks) => {
        if (ignore) return;
        setLoaded({ range, bars: groupChecks(checks, range, Date.now()) });
        setFailed(false);
      })
      .catch(() => {
        if (!ignore) setFailed(true);
      });

    return () => {
      ignore = true;
    };
  }, [websiteId, range, latestCheckId]);

  const chooseRange = (newRange: Range) => {
    setRange(newRange);
    setFailed(false);
    setActiveFrom(null);
  };

  const bars = loaded?.range === range ? loaded.bars : null; // null while loading
  const emptyBars = Array.from({ length: bars ? Math.max(MIN_BARS - bars.length, 0) : 0 });
  const activeBar = bars?.find((bar) => bar.from === activeFrom);

  const upCount = bars?.reduce((sum, bar) => sum + bar.up, 0) ?? 0;
  const downCount = bars?.reduce((sum, bar) => sum + bar.down, 0) ?? 0;

  let text = `${upCount.toLocaleString()} checks up, ${downCount.toLocaleString()} checks down`;
  if (!bars) text = "Loading checks...";
  if (failed) text = "Can't load the checks. Close the graph and open it again.";
  if (activeBar) text = barText(activeBar);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        {/* room for two lines on phones, so the graph does not jump when the text gets longer */}
        <p className="min-h-10 w-full text-sm tabular-nums sm:min-h-0 sm:w-auto">{text}</p>
        <div className="flex gap-1">
          {RANGES.map(({ value, label }) => (
            <Button
              key={value}
              size="sm"
              variant={range === value ? "secondary" : "ghost"}
              aria-pressed={range === value}
              onClick={() => chooseRange(value)}
            >
              {label}
            </Button>
          ))}
        </div>
      </div>

      <div
        role="img"
        aria-label={`${upCount} checks up, ${downCount} checks down`}
        className="flex h-40 items-end sm:h-56"
        onPointerLeave={() => setActiveFrom(null)}
      >
        {emptyBars.map((_, i) => (
          <div key={i} className="flex h-full flex-1 items-end px-[0.5px] sm:px-px" onPointerEnter={() => setActiveFrom(null)}>
            <span className="h-[4%] w-full rounded-t-[2px] bg-border" />
          </div>
        ))}
        {bars?.map((bar) => (
          <div
            key={bar.from}
            className="flex h-full flex-1 items-end px-[0.5px] sm:px-px"
            onPointerEnter={() => setActiveFrom(bar.from)}
            onPointerDown={() => setActiveFrom(bar.from)}
          >
            <span
              style={{ height: `${heightOf(bar)}%` }}
              className={cn(
                "w-full rounded-t-[2px]",
                barColor(bar),
                activeBar && activeBar.from !== bar.from && "opacity-50"
              )}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
