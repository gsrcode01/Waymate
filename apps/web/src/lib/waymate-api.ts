const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000/api/v1";

export class WaymateApiError extends Error {
  constructor(message: string, readonly status: number, readonly code?: string) {
    super(message);
    this.name = "WaymateApiError";
  }
}

export async function waymateApi<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    const headers = new Headers(init.headers);
    if (init.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
    response = await fetch(`${apiBaseUrl}${path}`, {
      ...init,
      credentials: "include",
      headers
    });
  } catch {
    throw new WaymateApiError("We couldn’t reach Waymate. Check that the API is running and try again.", 0);
  }

  if (response.status === 204) return undefined as T;

  const payload = await response.json().catch(() => null) as {
    error?: { code?: string; message?: string };
  } | null;

  if (!response.ok) {
    throw new WaymateApiError(
      payload?.error?.message ?? "Something went wrong. Please try again.",
      response.status,
      payload?.error?.code
    );
  }

  return payload as T;
}
