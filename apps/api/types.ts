import { z } from "zod";

export const AuthInput = z.object({
    username: z.string(),
    password: z.string(),
})

export const EditWebsiteInput = z.object({
    url: z.url(),
})

// send either { websiteIds: ["id1", "id2"] } or { all: true }
export const DeleteWebsitesInput = z.union([
    z.object({ websiteIds: z.array(z.string()).min(1) }).strict(),
    z.object({ all: z.literal(true) }).strict(),
])

// ?range=3h, ?range=24h or ?range=7d
export const ChecksInput = z.object({
    range: z.enum(["3h", "24h", "7d"]),
})
