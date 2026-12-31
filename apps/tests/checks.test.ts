import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import axios from "axios";
import { prismaClient } from "@packages/store/client";
import { createUser } from "./lib/testUtils";
import { BACKEND_URL } from "./lib/config";

const HOUR = 60 * 60 * 1000;

describe("Checks of one website", () => {
    let token1: string, token2: string;
    let websiteId: string, regionId: string;

    // validateStatus lets us check error status codes without a try/catch
    const getChecks = (range: string, token: string, id = websiteId) =>
        axios.get(`${BACKEND_URL}/website/${id}/checks`, {
            params: { range },
            headers: { Authorization: token },
            validateStatus: () => true
        });

    // the api can't create checks (only the worker does), so they are added in the database
    beforeAll(async () => {
        token1 = (await createUser()).jwt;
        token2 = (await createUser()).jwt;

        const res = await axios.post(`${BACKEND_URL}/website`, { url: "https://google.com/" }, {
            headers: { Authorization: token1 }
        });
        websiteId = res.data.id;

        const region = await prismaClient.region.create({ data: { name: "checks-test" } });
        regionId = region.id;

        // response_time_ms is the age in hours, so the tests can tell the checks apart
        await prismaClient.website_tick.createMany({
            data: [1, 200, 5, 48].map((hours) => ({
                website_id: websiteId,
                region_id: regionId,
                status: hours === 5 ? "Down" as const : "Up" as const,
                response_time_ms: hours,
                createdAt: new Date(Date.now() - hours * HOUR)
            }))
        });
    })

    afterAll(async () => {
        await prismaClient.website_tick.deleteMany({ where: { region_id: regionId } });
        await prismaClient.region.delete({ where: { id: regionId } });
        await prismaClient.$disconnect();
    })

    it("Returns only the checks in the range, oldest first", async () => {
        const ages = async (range: string) => {
            const res = await getChecks(range, token1);
            expect(res.status).toBe(200);
            return res.data.checks.map((c: { response_time_ms: number }) => c.response_time_ms);
        }
        expect(await ages("3h")).toEqual([1]);
        expect(await ages("24h")).toEqual([5, 1]);
        expect(await ages("7d")).toEqual([48, 5, 1]);
    })

    it("Returns the status and time of a check", async () => {
        const res = await getChecks("24h", token1);
        const check = res.data.checks[0];
        expect(check.status).toBe("Down");
        expect(Object.keys(check).sort()).toEqual(["createdAt", "id", "response_time_ms", "status"]);
    })

    it("Can't use an unknown range", async () => {
        expect((await getChecks("30d", token1)).status).toBe(400);
        expect((await getChecks("", token1)).status).toBe(400);
    })

    it("Can't see another user's checks", async () => {
        expect((await getChecks("24h", token2)).status).toBe(404);
    })

    it("Returns 404 if the website doesn't exist", async () => {
        expect((await getChecks("24h", token1, "not-a-website")).status).toBe(404);
    })
})
