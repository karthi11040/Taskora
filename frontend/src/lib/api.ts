export type ApiResult<T = unknown> = { ok: true; data: T; meta?: Meta } | { ok: false; status: number; message: string };
export type Meta = { page: number; limit: number; total: number };
export type User = { id: string; name: string; email: string };
export type Project = { id: string; name: string; description: string; status: string; owner_id: string; created_at: string; updated_at: string };
export type TaskStatus = "TODO" | "IN_PROGRESS" | "COMPLETED";
export type Priority = "LOW" | "MEDIUM" | "HIGH";
export type Task = { id: string; project_id: string; title: string; description: string | null; created_by: string; assignee_id: string | null; priority: Priority; status: TaskStatus; due_date: string | null; created_at: string; updated_at: string };
export type TaskInput = { title: string; description?: string | null; assignee_id?: string | null; priority?: Priority; due_date?: string | null };

const TOKEN_KEY = "taskora.token";
let token: string | null = null;
export const getToken = () => token ?? (typeof sessionStorage !== "undefined" ? (token = sessionStorage.getItem(TOKEN_KEY)) : null);
export function setToken(t: string | null) {
  token = t;
  if (typeof sessionStorage === "undefined") return;
  if (t) sessionStorage.setItem(TOKEN_KEY, t); else sessionStorage.removeItem(TOKEN_KEY);
}

/** Calls the API; never throws. Sends bearer token; a 401 on an authed call clears the token. */
export async function request<T = unknown>(method: string, path: string, body?: unknown): Promise<ApiResult<T>> {
  const headers: Record<string, string> = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const t = getToken();
  if (t) headers.Authorization = `Bearer ${t}`;
  try {
    const res = await fetch(path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
    const json = await res.json().catch(() => ({}));
    if (res.ok) return { ok: true, data: json.data as T, meta: json.meta };
    if (res.status === 401 && t) { setToken(null); if (typeof window !== "undefined") window.dispatchEvent(new Event("taskora:unauthorized")); }
    const detail = json?.error?.message ?? (typeof json?.detail === "string" ? json.detail : undefined);
    return { ok: false, status: res.status, message: detail ?? "Request failed" };
  } catch {
    return { ok: false, status: 0, message: "Network error" };
  }
}

export const postJson = <T = unknown>(path: string, body: unknown) => request<T>("POST", path, body);

const qs = (o: Record<string, string | number | undefined>) => {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(o)) if (v !== undefined && v !== "") p.set(k, String(v));
  const s = p.toString();
  return s ? `?${s}` : "";
};

export const login = (email: string, password: string) => postJson<{ access_token: string; user: User }>("/api/v1/auth/login", { email, password });
export const register = (name: string, email: string, password: string) => postJson<User>("/api/v1/auth/register", { name, email, password });
export const me = () => request<User>("GET", "/api/v1/auth/me");
export const listProjects = (page = 1, limit = 20) => request<Project[]>("GET", `/api/v1/projects${qs({ page, limit })}`);
export const createProject = (name: string, description: string) => request<Project>("POST", "/api/v1/projects", { name, description });
export const getProject = (id: string) => request<Project>("GET", `/api/v1/projects/${id}`);
export const listTasks = (projectId: string, o: { page?: number; limit?: number; status?: TaskStatus } = {}) =>
  request<Task[]>("GET", `/api/v1/projects/${projectId}/tasks${qs({ page: o.page ?? 1, limit: o.limit ?? 20, status: o.status })}`);
export const createTask = (projectId: string, t: TaskInput) => request<Task>("POST", `/api/v1/projects/${projectId}/tasks`, t);
export const updateTask = (id: string, patch: Partial<TaskInput> & { status?: TaskStatus }) => request<Task>("PATCH", `/api/v1/tasks/${id}`, patch);
export const deleteTask = (id: string) => request<null>("DELETE", `/api/v1/tasks/${id}`);

export type Summary = { projects: number; byStatus: Record<TaskStatus, number>; overdue: number; recent: Project[]; truncated: boolean };
export const isOverdue = (t: Pick<Task, "due_date" | "status">, today = new Date().toISOString().slice(0, 10)) => !!t.due_date && t.status !== "COMPLETED" && t.due_date < today;

/** Dashboard numbers from real data: up to 100 projects, up to 100 tasks each (truncated=true if any cap hit). */
export async function loadSummary(): Promise<ApiResult<Summary>> {
  const ps = await listProjects(1, 100);
  if (!ps.ok) return ps;
  const byStatus: Record<TaskStatus, number> = { TODO: 0, IN_PROGRESS: 0, COMPLETED: 0 };
  let overdue = 0;
  let truncated = (ps.meta?.total ?? 0) > ps.data.length;
  const lists = await Promise.all(ps.data.map((p) => listTasks(p.id, { limit: 100 })));
  for (const r of lists) {
    if (!r.ok) return r;
    if ((r.meta?.total ?? 0) > r.data.length) truncated = true;
    for (const t of r.data) { byStatus[t.status]++; if (isOverdue(t)) overdue++; }
  }
  return { ok: true, data: { projects: ps.meta?.total ?? ps.data.length, byStatus, overdue, recent: ps.data.slice(0, 5), truncated } };
}
