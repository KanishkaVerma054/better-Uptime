import axios from "axios";
import { getToken } from "@/lib/auth";
import { BACKEND_URL } from "@/lib/utils";

export type Check = {
  id: string;
  status: "Up" | "Down" | "Unknown";
  response_time_ms: number;
  createdAt: string;
};

export type Website = {
  id: string;
  url: string;
  up_count: number;
  down_count: number;
  ticks: Check[]; // latest 30 checks, newest first
};

export type Range = "3h" | "24h" | "7d";

function authHeaders() {
  return { Authorization: getToken() };
}

export async function getWebsites(): Promise<Website[]> {
  const res = await axios.get(`${BACKEND_URL}/websites`, { headers: authHeaders() });
  return res.data.websites;
}

// every check in the range, oldest first
export async function getChecks(websiteId: string, range: Range): Promise<Check[]> {
  const res = await axios.get(`${BACKEND_URL}/website/${websiteId}/checks`, {
    headers: authHeaders(),
    params: { range },
  });
  return res.data.checks;
}

export async function addWebsite(url: string) {
  await axios.post(`${BACKEND_URL}/website`, { url }, { headers: authHeaders() });
}

export async function editWebsite(id: string, url: string) {
  await axios.put(`${BACKEND_URL}/website/${id}`, { url }, { headers: authHeaders() });
}

export async function deleteWebsites(websiteIds: string[]) {
  await axios.delete(`${BACKEND_URL}/websites`, { headers: authHeaders(), data: { websiteIds } });
}

// true when the token is missing or no longer valid
export function isAuthError(e: unknown) {
  return axios.isAxiosError(e) && (e.response?.status === 401 || e.response?.status === 403);
}

// "example.com" becomes "https://example.com/". Returns null if it isn't a web address.
export function cleanUrl(text: string): string | null {
  let value = text.trim();
  if (!value.includes("://")) {
    value = `https://${value}`;
  }

  try {
    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    if (!url.hostname.includes(".")) return null;
    return url.href;
  } catch {
    return null;
  }
}

// "https://example.com/" is shown as "example.com"
export function shortUrl(url: string) {
  return url.replace(/^https?:\/\//, "").replace(/\/$/, "");
}
