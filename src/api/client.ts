import { API_BASE } from "@/config";

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

type ApiOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
};

let authToken: string | null = null;
let onUnauthorized = () => {};

// the session provider keeps these in step with the signed-in admin
export function setAuthToken(token: string | null) {
  authToken = token;
}
export function setUnauthorizedHandler(handler: () => void) {
  onUnauthorized = handler;
}

export async function api<T>(path: string, { method = "GET", body }: ApiOptions = {}): Promise<T> {
  const token = authToken;
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError("Can't reach the server. Check your internet connection and try again.", 0);
  }

  // a 401 with a token means the 8h session ran out; the sign-in call itself sends none
  if (res.status === 401 && token) {
    onUnauthorized();
    throw new ApiError("Your session expired. Please sign in again.", 401);
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(data.error || `Request failed (${res.status})`, res.status);
  return data as T;
}
