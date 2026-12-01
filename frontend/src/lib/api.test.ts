import { afterEach, expect, it, vi } from "vitest";
import { login } from "./api";

afterEach(() => vi.unstubAllGlobals());
const stub = (res: unknown) => vi.stubGlobal("fetch", vi.fn(async () => res));

it("returns data on success and posts JSON", async () => {
  stub({ ok: true, status: 200, json: async () => ({ data: { access_token: "t" } }) });
  expect(await login("a@b.co", "pw")).toEqual({ ok: true, data: { access_token: "t" } });
  const [url, init] = (fetch as any).mock.calls[0];
  expect(url).toBe("/api/v1/auth/login");
  expect(JSON.parse(init.body)).toEqual({ email: "a@b.co", password: "pw" });
});

it("surfaces API error message", async () => {
  stub({ ok: false, status: 401, json: async () => ({ error: { message: "Invalid email or password" } }) });
  expect(await login("a@b.co", "x")).toEqual({ ok: false, status: 401, message: "Invalid email or password" });
});

it("handles non-JSON and network failures", async () => {
  stub({ ok: false, status: 502, json: async () => { throw new Error("bad"); } });
  expect(await login("a", "b")).toMatchObject({ ok: false, status: 502 });
  vi.stubGlobal("fetch", vi.fn(async () => { throw new TypeError("down"); }));
  expect(await login("a", "b")).toEqual({ ok: false, status: 0, message: "Network error" });
});

import { createTask, getToken, isOverdue, listTasks, loadSummary, setToken } from "./api";

it("sends bearer token, builds query, and clears token on 401", async () => {
  setToken("tok");
  stub({ ok: true, status: 200, json: async () => ({ data: [], meta: { page: 1, limit: 5, total: 0 } }) });
  const r = await listTasks("p1", { limit: 5, status: "TODO" });
  const [url, init] = (fetch as any).mock.calls[0];
  expect(url).toBe("/api/v1/projects/p1/tasks?page=1&limit=5&status=TODO");
  expect(init.headers.Authorization).toBe("Bearer tok");
  expect(r).toMatchObject({ ok: true, meta: { total: 0 } });
  stub({ ok: false, status: 401, json: async () => ({ error: { message: "Invalid access token" } }) });
  expect(await createTask("p1", { title: "x" })).toMatchObject({ ok: false, status: 401 });
  expect(getToken()).toBeNull();
});

it("isOverdue ignores completed and undated tasks", () => {
  expect(isOverdue({ due_date: "2020-01-01", status: "TODO" })).toBe(true);
  expect(isOverdue({ due_date: "2020-01-01", status: "COMPLETED" })).toBe(false);
  expect(isOverdue({ due_date: null, status: "TODO" })).toBe(false);
});

it("loadSummary aggregates tasks across projects", async () => {
  const proj = (id: string) => ({ id, name: id, description: "", status: "ACTIVE", owner_id: "u", created_at: "", updated_at: "" });
  const task = (status: string, due: string | null) => ({ status, due_date: due });
  const fetchMock = vi.fn(async (url: string) => ({
    ok: true, status: 200,
    json: async () => url.includes("/tasks")
      ? { data: [task("TODO", "2020-01-01"), task("COMPLETED", null)], meta: { total: 2 } }
      : { data: [proj("a"), proj("b")], meta: { total: 2 } },
  }));
  vi.stubGlobal("fetch", fetchMock);
  const r = await loadSummary();
  expect(r).toMatchObject({ ok: true, data: { projects: 2, overdue: 2, truncated: false, byStatus: { TODO: 2, IN_PROGRESS: 0, COMPLETED: 2 } } });
});
