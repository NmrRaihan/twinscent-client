import { authClient } from "./auth-client";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");

export class ApiError extends Error {
  status: number;
  code?: string;
  constructor(message: string, status: number, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

// ---- JWT cache (token comes from Better Auth, sent to Express as a Bearer token) ----
let cached: { token: string; exp: number } | null = null;

export function clearApiToken() {
  cached = null;
}

async function getToken(force = false): Promise<string> {
  if (!force && cached && cached.exp - 30_000 > Date.now()) return cached.token;
  const { data } = await authClient.token();
  if (!data?.token) throw new ApiError("Please sign in to continue", 401);
  let exp = Date.now() + 10 * 60_000;
  try {
    const part = data.token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    exp = JSON.parse(atob(part)).exp * 1000;
  } catch {}
  cached = { token: data.token, exp };
  return data.token;
}

type Options = { method?: string; body?: unknown; auth?: boolean };

/**
 * api("/api/vendor/items", { method: "POST", body })      -> sends the JWT
 * api("/api/perfumes?q=oud", { auth: false })              -> public endpoint
 */
export async function api<T = unknown>(path: string, { method = "GET", body, auth = true }: Options = {}): Promise<T> {
  const run = async (forceToken: boolean) => {
    const headers: Record<string, string> = {};
    if (body !== undefined) headers["Content-Type"] = "application/json";
    if (auth) headers.Authorization = `Bearer ${await getToken(forceToken)}`;
    return fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache: "no-store",
    });
  };

  let res: Response;
  try {
    res = await run(false);
    if (res.status === 401 && auth) {
      clearApiToken();
      res = await run(true); // one retry with a fresh token
    }
  } catch (e) {
    if (e instanceof ApiError) throw e;
    throw new ApiError("Cannot reach the server. Please try again.", 0);
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(data?.message || "Something went wrong", res.status, data?.code);
  return data as T;
}
