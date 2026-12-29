import { createClient } from "redis";

const MAX_STREAM_LENGTH = 10000;

const REDIS_URL = process.env.REDIS_URL || "redis://localhost:6379"

export const client = await createClient({url: REDIS_URL, RESP: 2 })
    .on("error", (err) => console.log("Redis Client Error", err))
    .connect();

type WebsiteEvent = {url: string, id: string}
type MessageType = {id: string, message: {url: string, id: string}} 

export const STREAM_NAME = 'betteruptime:website';

export async function xAdd({url, id}: WebsiteEvent) {
    await client.xAdd(
        STREAM_NAME, '*', {
            url,
            id
        }, {
            // delete the oldest messages when the stream gets too long
            TRIM: {
                strategy: 'MAXLEN',
                strategyModifier: '~',
                threshold: MAX_STREAM_LENGTH
            }
        }
    )
}

export async function xAddBulk(websites: WebsiteEvent[]) {
    for (let i = 0; i < websites.length; i++) {
        await xAdd({
            url: websites[i]?.url!,
            id: websites[i]?.id!
        })
    }
}

export async function xReadGroup(consumerGroup: string, workerId: string): Promise<MessageType[] | undefined> {
   const res = await client.xReadGroup(
        consumerGroup, workerId, {
            key: STREAM_NAME,
            id: '>'
        }, {
            'COUNT': 5,
            'BLOCK': 5000 // 5sec wait for a new message
        }
    );

    // @ts-ignore
    let messages: MessageType[] | undefined = res?.[0]?.messages;
   return messages;
}

export async function xAckBulk(consumerGroup: string, eventIds: string[]) {
    await client.xAck(STREAM_NAME, consumerGroup, eventIds)
}
