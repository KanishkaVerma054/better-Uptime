import { beforeAll, describe, expect, it } from "bun:test";
import axios from "axios";
import { createUser } from "./lib/testUtils";
import { BACKEND_URL } from "./lib/config";

describe("Website get created", () => {
    let token: string;

    beforeAll(async() => {
        const data = await createUser();
        token = data.jwt;
    })

    it("Website not created if url is not present", async() => {

        try {
            await axios.post(`${BACKEND_URL}/website`, {

            }, {
                headers: {
                    Authorization: token
                }
            })
            expect(false, "Website created when it shouldn't")
        } catch (e) {
            
        }

    })

    it("Website is created if url & header is present", async() => {
        const response = await axios.post(`${BACKEND_URL}/website`, {
            url: "http://google.com"
        }, {
            headers: {
                Authorization: token
            }
        })
        expect(response.data.id).not.toBeNull()   
    })

    it("Website is not created if header is not present", async() => {
        
        try {
            const response = await axios.post(`${BACKEND_URL}/website`, {
                url: "http://google.com"
            })
            expect(false, "Website shouldn't be created if header is not present")
        } catch (e) {
            
        }
    })
})

describe("Can't fetch website", () => {
    let userId1: string, token1: string;
    let userId2: string, token2: string;

    beforeAll(async () => {
        const user1 = await createUser();
        const user2 = await createUser();
        
        userId1 = user1.id;
        token1 = user1.jwt;

        userId2 = user2.id;
        token2 = user2.id;
    });

    it("Is able to fetch website that the user created", async() => {
        const websiteResponse = await axios.post(`${BACKEND_URL}/website`, {
            url: "https://googhdjjhsdsdsdhdjhdj.com/"
        }, {
            headers: {
                Authorization: token1
            }
        })

        const getWebsiteResponse = await axios.get(`${BACKEND_URL}/status/${websiteResponse.data.id}`, {
            headers: {
                Authorization: token1
            }
        });
        expect(getWebsiteResponse.data.id).toBe(websiteResponse.data.id);
        expect(getWebsiteResponse.data.user_id).toBe(userId1);
    })

    it("Can't access website created by other user", async() => {
        const websiteResponse = await axios.post(`${BACKEND_URL}/website`, {
            url: "https://googhdjjhsdsdsdhdjhdj.com/"
        }, {
            headers: {
                Authorization: token1
            }
        })

        try {
            await axios.get(`${BACKEND_URL}/status/${websiteResponse.data.id}`, {
                headers: {
                    Authorization: token1
                }
            });
            expect(false, "Shouldn't be able to access website of a different user")
        } catch (e) {
            
        }
    })
})

describe("should be able to get all websites", () => {

    let token: string, userId: string;

    beforeAll(async () => {
        const user = await createUser();
        token = user.jwt
        userId = user.id
    })

    it("Can fetch it's own set of websites", async() => {
        await axios.post(`${BACKEND_URL}/website`, {
            url: "https://google.com/"
        }, {
            headers: {
                Authorization: token
            }
        })
        await axios.post(`${BACKEND_URL}/website`, {
            url: "https://facebook.com/"
        }, {
            headers: {
                Authorization: token
            }
        })

        try {
            const response = await axios.get(`${BACKEND_URL}/websites`, {
                headers: {
                    Authorization: token
                }
            });
            expect(response.data.websites.length == 2, "Incorrect number of websites created")
        } catch (e) {
            
        }
    })
})

describe("Edit and delete websites", () => {
    let token1: string, token2: string;

    beforeAll(async () => {
        token1 = (await createUser()).jwt;
        token2 = (await createUser()).jwt;
    })

    // validateStatus lets us check error status codes without a try/catch
    const options = (token: string) => ({
        headers: { Authorization: token },
        validateStatus: () => true
    })

    async function createWebsite(token: string): Promise<string> {
        const res = await axios.post(`${BACKEND_URL}/website`, { url: "https://google.com/" }, options(token));
        return res.data.id;
    }

    async function getWebsites(token: string): Promise<{ id: string, url: string }[]> {
        const res = await axios.get(`${BACKEND_URL}/websites`, options(token));
        return res.data.websites;
    }

    it("A new website has no up or down checks", async () => {
        const id = await createWebsite(token1);
        const res = await axios.get(`${BACKEND_URL}/websites`, options(token1));
        const website = res.data.websites.find((w: { id: string }) => w.id === id);
        expect(website.up_count).toBe(0);
        expect(website.down_count).toBe(0);
        expect(website.ticks).toEqual([]);
    })

    it("Can edit its own website", async () => {
        const id = await createWebsite(token1);
        const res = await axios.put(`${BACKEND_URL}/website/${id}`, { url: "https://example.com/" }, options(token1));
        expect(res.status).toBe(200);
        const website = (await getWebsites(token1)).find(w => w.id === id);
        expect(website?.url).toBe("https://example.com/");
    })

    it("Can't edit with an invalid url", async () => {
        const id = await createWebsite(token1);
        const res = await axios.put(`${BACKEND_URL}/website/${id}`, { url: "hello" }, options(token1));
        expect(res.status).toBe(400);
    })

    it("Can't edit or delete another user's website", async () => {
        const id = await createWebsite(token1);
        const edit = await axios.put(`${BACKEND_URL}/website/${id}`, { url: "https://example.com/" }, options(token2));
        const del = await axios.delete(`${BACKEND_URL}/website/${id}`, options(token2));
        const bulk = await axios.delete(`${BACKEND_URL}/websites`, { ...options(token2), data: { websiteIds: [id] } });
        expect(edit.status).toBe(404);
        expect(del.status).toBe(404);
        expect(bulk.data.count).toBe(0);
        const website = (await getWebsites(token1)).find(w => w.id === id);
        expect(website?.url).toBe("https://google.com/");
    })

    it("Can delete one website", async () => {
        const id = await createWebsite(token1);
        const res = await axios.delete(`${BACKEND_URL}/website/${id}`, options(token1));
        expect(res.status).toBe(200);
        expect((await getWebsites(token1)).some(w => w.id === id)).toBe(false);
    })

    it("Can delete only the selected websites", async () => {
        const id1 = await createWebsite(token1);
        const id2 = await createWebsite(token1);
        const id3 = await createWebsite(token1);
        const res = await axios.delete(`${BACKEND_URL}/websites`, { ...options(token1), data: { websiteIds: [id1, id2] } });
        expect(res.data.count).toBe(2);
        const ids = (await getWebsites(token1)).map(w => w.id);
        expect(ids).not.toContain(id1);
        expect(ids).not.toContain(id2);
        expect(ids).toContain(id3);
    })

    it("Deletes nothing if the body is empty", async () => {
        const before = await getWebsites(token1);
        const res = await axios.delete(`${BACKEND_URL}/websites`, { ...options(token1), data: {} });
        expect(res.status).toBe(400);
        expect((await getWebsites(token1)).length).toBe(before.length);
    })

    it("Can delete all of its own websites", async () => {
        const otherId = await createWebsite(token2);
        await createWebsite(token1);
        const res = await axios.delete(`${BACKEND_URL}/websites`, { ...options(token1), data: { all: true } });
        expect(res.status).toBe(200);
        expect((await getWebsites(token1)).length).toBe(0);
        expect((await getWebsites(token2)).some(w => w.id === otherId)).toBe(true);
    })
})
