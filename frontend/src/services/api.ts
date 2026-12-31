import { validateResponse } from "./responses";
import type { Reads } from "../contracts";
type Write = { method: "POST" | "DELETE" | "PUT" } & RequestInit;
const API_URL = import.meta.env.VITE_API_URL;

let activeRequests = 0;

const emitRequestChange = () => {
  window.dispatchEvent(
    new CustomEvent("request-change", {
      detail: activeRequests,
    }),
  );
};

export function apiFetch<K extends keyof Reads>(endpoint: K): Promise<Reads[K]>;
export function apiFetch(
  endpoint: "/auth/login",
  options: Write,
): Promise<{ token: string; message: string }>;
export function apiFetch(endpoint: string, options: Write): Promise<unknown>;
export async function apiFetch(
  endpoint: string,
  options: RequestInit = {},
): Promise<unknown> {
  activeRequests++;

  emitRequestChange();

  try {
    const res = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
    });

    let data: unknown = {};

    try {
      data = await res.json();
    } catch {
      // resposta sem JSON
    }

    const error =
      data &&
      typeof data === "object" &&
      "error" in data &&
      typeof data.error === "string"
        ? data.error
        : undefined;
    // 🔐 sessão expirada
    if (res.status === 401) {
      const isLoginRoute = endpoint.includes("/auth/login");

      if (!isLoginRoute) {
        window.dispatchEvent(new Event("auth-expired"));
      }

      throw new Error(error || "Sessão expirada");
    }

    if (!res.ok) {
      throw new Error(error || `Erro ${res.status}`);
    }

    if (!options.method || endpoint === "/auth/login")
      validateResponse(endpoint, data);
    return data;
  } finally {
    activeRequests = Math.max(activeRequests - 1, 0);

    emitRequestChange();
  }
}
