import type { Check, Range } from "./websites";

const MINUTE = 60 * 1000;

// One bar in the big graph. from and to are times in milliseconds.
export type Bar = {
  from: number;
  to: number;
  up: number;
  down: number;
  averageMs: number; // average response time of the checks that were up
};

function makeBar(checks: Check[], from: number, to: number): Bar {
  const upChecks = checks.filter((c) => c.status === "Up");
  const totalMs = upChecks.reduce((sum, c) => sum + c.response_time_ms, 0);
  return {
    from,
    to,
    up: upChecks.length,
    down: checks.length - upChecks.length,
    averageMs: upChecks.length > 0 ? Math.round(totalMs / upChecks.length) : 0,
  };
}

// 3h: one bar per check. 24h: 96 bars of 15 minutes. 7d: 84 bars of 2 hours.
export function groupChecks(checks: Check[], range: Range, now: number): Bar[] {
  if (range === "3h") {
    return checks.map((check) => {
      const time = new Date(check.createdAt).getTime();
      return makeBar([check], time, time);
    });
  }

  const barCount = range === "24h" ? 96 : 84;
  const barLength = range === "24h" ? 15 * MINUTE : 120 * MINUTE;

  // the last bar is the one we are in right now
  const lastBarStart = Math.floor(now / barLength) * barLength;
  const firstBarStart = lastBarStart - (barCount - 1) * barLength;

  // put every check in the group it belongs to
  const groups: Check[][] = Array.from({ length: barCount }, () => []);
  for (const check of checks) {
    const time = new Date(check.createdAt).getTime();
    const index = Math.floor((time - firstBarStart) / barLength);
    groups[index]?.push(check);
  }

  return groups.map((group, i) => {
    const from = firstBarStart + i * barLength;
    return makeBar(group, from, from + barLength);
  });
}
