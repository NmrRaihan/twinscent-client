// Server-side fetch for PUBLIC endpoints. Never throws: the landing page must not break if the API is down.
const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");

export async function publicGet<T>(path: string, fallback: T, revalidate = 30): Promise<T> {
  try {
    const res = await fetch(`${API_URL}${path}`, { next: { revalidate } });
    if (!res.ok) return fallback;
    return (await res.json()) as T;
  } catch {
    return fallback;
  }
}
