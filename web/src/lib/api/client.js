import {
  getStoredSessionExpiry,
  useAuthStore,
} from "@/stores/useAuthStore";

const configuredApiBase = process.env.NEXT_PUBLIC_API_URL;

if (process.env.NODE_ENV === "production" && !configuredApiBase) {
  throw new Error("NEXT_PUBLIC_API_URL is required in production.");
}

const API_BASE = configuredApiBase || "/api";

if (process.env.NODE_ENV === "production") {
  if (API_BASE.startsWith("/")) {
    // Relative URLs use the Next.js same-origin API proxy.
  } else {
    let apiProtocol;
    try {
      apiProtocol = new URL(API_BASE).protocol;
    } catch {
      throw new Error("NEXT_PUBLIC_API_URL must be a valid absolute URL.");
    }
    if (apiProtocol !== "https:") {
      throw new Error("NEXT_PUBLIC_API_URL must use HTTPS in production.");
    }
  }
}

export class ApiError extends Error {
  constructor(message, status, code, errors = []) {
    super(message);
    this.status = status;
    this.code = code;
    this.errors = errors;
  }
}

export async function apiRequest(path, options = {}) {
  const { method = "GET", body, headers = {} } = options;

  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      credentials: "include",
      headers: {
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...headers,
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
  } catch {
    throw new ApiError(
      "Cannot reach the OpenVoice server. Make sure the backend is running.",
      0,
      "NETWORK_ERROR"
    );
  }

  let payload = null;
  try {
    payload = await res.json();
  } catch {
    payload = null;
  }

  if (!res.ok || payload?.success === false) {
    const code = payload?.code || "REQUEST_FAILED";
    const isSessionUnauthorized =
      res.status === 401 &&
      ["UNAUTHORIZED", "SESSION_EXPIRED"].includes(code);

    if (isSessionUnauthorized && path !== "/auth/me") {
      const authStore = useAuthStore.getState();
      const storedExpiry = getStoredSessionExpiry();
      const sessionExpired =
        code === "SESSION_EXPIRED" ||
        authStore.isAuthenticated ||
        (storedExpiry !== null && storedExpiry <= Date.now());

      if (
        (authStore.isAuthenticated || sessionExpired) &&
        typeof window !== "undefined" &&
        window.location.pathname !== "/login"
      ) {
        authStore.setReturnTo(
          `${window.location.pathname}${window.location.search}`
        );
      }
      authStore.clearSession(sessionExpired);
    }

    throw new ApiError(
      payload?.message || `Request failed (${res.status})`,
      res.status,
      code,
      payload?.errors || []
    );
  }

  return payload?.data;
}
