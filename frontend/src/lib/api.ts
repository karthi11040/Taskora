export type ApiResult<T = unknown> = { ok: true; data: T } | { ok: false; status: number; message: string };

/** POST JSON to the API; never throws, network failures become ok:false. */
export async function postJson<T = unknown>(path: string, body: unknown): Promise<ApiResult<T>> {
  try {
    const res = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const json = await res.json().catch(() => ({}));
    if (res.ok) return { ok: true, data: json.data as T };
    return { ok: false, status: res.status, message: json?.error?.message ?? "Request failed" };
  } catch {
    return { ok: false, status: 0, message: "Network error" };
  }
}

export const login = (email: string, password: string) => postJson("/api/v1/auth/login", { email, password });
