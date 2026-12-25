const API_BASE = (import.meta.env.VITE_ROOM_AUTH_API || "https://room-cost-auth.shakilofficial348.workers.dev").replace(/\/$/, "");

export class RoomAuthApiError extends Error {
  status: number;
  code: string;
  constructor(status: number, code: string) {
    super(code);
    this.status = status;
    this.code = code;
  }
}

export async function roomAuthRequest<T = Record<string, unknown>>(path: string, body: Record<string, unknown>): Promise<T> {
  if (!API_BASE) throw new RoomAuthApiError(0, "BACKEND_NOT_CONFIGURED");
  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new RoomAuthApiError(0, "BACKEND_UNREACHABLE");
  }
  const data = await response.json().catch(() => ({})) as Record<string, unknown>;
  if (!response.ok) throw new RoomAuthApiError(response.status, String(data.error || "REQUEST_FAILED"));
  return data as T;
}

export const isRoomAuthBackendConfigured = () => Boolean(API_BASE);
