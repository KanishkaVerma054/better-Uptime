import { prismaClient } from "@packages/store/client";
import { REGION_ID } from "./config";
import axios from "axios";

enum Status {
    Up = "Up",
    Down = "Down"
}

const TIMEOUT_MS = 10 * 1000;

export async function fetchWebsite(url: string, websiteId: string) {
        const startTime = Date.now()
        let status = Status.Up;

        // Step1: Check the website
        try {
            await axios.get(url, { signal: AbortSignal.timeout(TIMEOUT_MS)})
        } catch (err) {
            status = Status.Down
        }

        const responseTime = Date.now() - startTime;

        // Step 2: save the result in DB
        try {
            await prismaClient.website_tick.create({
                data: {
                    response_time_ms: responseTime,
                    status: status,
                    region_id: REGION_ID,
                    website_id: websiteId
                }
            })
        } catch (err) {
            console.error(`Could not save the tick for ${url}`, err)
        }
}