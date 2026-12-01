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
