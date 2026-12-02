export const apiBase =
  (import.meta.env.VITE_API_URL as string | undefined) ??
  "http://127.0.0.1:5180";
let csrf = "";
export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
  }
}
export type AdminUser = { id: string; email: string };
export async function request<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const headers = new Headers(init.headers);
  if (
    init.body &&
    !(init.body instanceof FormData) &&
    !(init.body instanceof Blob)
  )
    headers.set("Content-Type", "application/json");
  if (
    init.method &&
    !["GET", "HEAD"].includes(init.method.toUpperCase()) &&
    path !== "/auth/login"
  )
    headers.set("X-CSRF-Token", csrf);
  const response = await fetch(`${apiBase}/v1/admin${path}`, {
    ...init,
    headers,
    credentials: "include",
    cache: "no-store",
  });
  if (!response.ok) {
    if (response.status === 401 && path !== "/auth/login")
      window.dispatchEvent(new Event("moaz:unauthorized"));
    const body = (await response.json().catch(() => ({}))) as {
      error?: string;
    };
    throw new ApiError(
      response.status,
      body.error ?? `Request failed (${response.status})`,
    );
  }
  if (response.status === 204) return undefined as T;
  const type = response.headers.get("content-type") ?? "";
  return type.includes("application/json")
    ? (response.json() as Promise<T>)
    : (response.blob() as Promise<T>);
}
export async function login(
  email: string,
  password: string,
): Promise<AdminUser> {
  const result = await request<{ user: AdminUser; csrf: string }>(
    "/auth/login",
    { method: "POST", body: JSON.stringify({ email, password }) },
  );
  csrf = result.csrf;
  return result.user;
}
export async function me(): Promise<AdminUser> {
  const result = await request<{ user: AdminUser; csrf: string }>("/auth/me");
  csrf = result.csrf;
  return result.user;
}
export async function logout() {
  await request<void>("/auth/logout", { method: "POST" });
  csrf = "";
}
export const json = (value: unknown) => JSON.stringify(value);
export async function download(path: string, filename: string) {
  const blob = await request<Blob>(path);
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
