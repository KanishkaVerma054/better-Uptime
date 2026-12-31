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

// Every region saves its own check, so even the shortest bar can hold more than one
const BARS = {
  "3h": { count: 60, length: 3 * MINUTE },
  "24h": { count: 96, length: 15 * MINUTE },
  "7d": { count: 84, length: 120 * MINUTE },
};

export function groupChecks(checks: Check[], range: Range, now: number): Bar[] {
  const { count, length } = BARS[range];

  // the last bar is the one we are in right now
  const lastBarStart = Math.floor(now / length) * length;
  const firstBarStart = lastBarStart - (count - 1) * length;

  // put every check in the group it belongs to
  const groups: Check[][] = Array.from({ length: count }, () => []);
  for (const check of checks) {
    const time = new Date(check.createdAt).getTime();
    const index = Math.floor((time - firstBarStart) / length);
    groups[index]?.push(check);
  }

  return groups.map((group, i) => {
    const from = firstBarStart + i * length;
    return makeBar(group, from, from + length);
  });
}
