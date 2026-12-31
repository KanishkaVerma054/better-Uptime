import { describe, expect, it } from "bun:test";
import { groupChecks } from "../web/lib/groupChecks";

const NOW = new Date("2026-01-10T12:07:00Z").getTime();

function makeCheck(createdAt: string, status: "Up" | "Down", response_time_ms: number) {
    return { id: createdAt, createdAt, status, response_time_ms };
}

describe("Grouping checks into bars", () => {
    it("3h puts the checks of all regions in one 3 minute bar", () => {
        const bars = groupChecks([
            makeCheck("2026-01-10T12:03:01Z", "Up", 200),
            makeCheck("2026-01-10T12:03:01Z", "Up", 400),
            makeCheck("2026-01-10T12:03:02Z", "Down", 10000),
            makeCheck("2026-01-10T12:06:01Z", "Up", 200),
        ], "3h", NOW);
        expect(bars.length).toBe(60);
        expect(bars[58]).toMatchObject({ up: 2, down: 1, averageMs: 300 });
        expect(bars[59]).toMatchObject({ up: 1, down: 0 });
        // every bar has its own start time
        expect(new Set(bars.map(b => b.from)).size).toBe(60);
    })

    it("24h puts checks in 15 minute bars and leaves failed checks out of the average", () => {
        const bars = groupChecks([
            makeCheck("2026-01-10T11:59:59Z", "Up", 500),
            makeCheck("2026-01-10T12:00:00Z", "Up", 200),
            makeCheck("2026-01-10T12:03:00Z", "Up", 300),
            makeCheck("2026-01-10T12:06:00Z", "Down", 10000),
        ], "24h", NOW);
        expect(bars.length).toBe(96);
        expect(bars[94]).toMatchObject({ up: 1, down: 0, averageMs: 500 });
        expect(bars[95]).toMatchObject({ up: 2, down: 1, averageMs: 250 });
        expect(bars[95]!.from).toBe(new Date("2026-01-10T12:00:00Z").getTime());
    })

    it("7d has 84 bars of 2 hours, also when there are no checks", () => {
        const bars = groupChecks([], "7d", NOW);
        expect(bars.length).toBe(84);
        expect(bars[0]!.to - bars[0]!.from).toBe(2 * 60 * 60 * 1000);
        expect(bars.every(b => b.up === 0 && b.down === 0)).toBe(true);
    })
})
