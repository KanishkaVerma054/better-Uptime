import { client, STREAM_NAME } from "./index";

export async function ensureConsumerGroup(consumerGroup: string) {
    try {
        await client.xGroupCreate(STREAM_NAME, consumerGroup, '0', {MKSTREAM: true})
        console.log(`Consumer group "${consumerGroup}" created`)
    } catch (err: any) {
        if(err.message.includes("BUSYGROUP")) {
            console.log("Consumer group already exists")
        } else {
            throw err;
        }
    }
}