interface Env {
  DB: D1Database;
  FIREBASE_WEB_API_KEY: string;
  FIREBASE_PROJECT_ID: string;
  FRONTEND_ORIGIN: string;
}
type Json = Record<string, unknown>;
const json = (body: Json, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8", ...headers } });
const roomKey = (value: string) => value.trim().toLowerCase().replace(/\s+/g, "-");
const maskEmail = (email: string) => {
  const [name, domain] = email.split("@");
  if (!domain) return "registered email";
  const visible = name.length <= 2 ? name.slice(0, 1) : name.slice(0, 2);
  return visible + "•".repeat(Math.max(3, Math.min(8, name.length - visible.length))) + "@" + domain;
};
const firebaseUrl = (env: Env, method: string) =>
  `https://identitytoolkit.googleapis.com/v1/${method}?key=${env.FIREBASE_WEB_API_KEY}`;
async function firebaseRequest(env: Env, method: string, body: Json) {
  const response = await fetch(firebaseUrl(env, method), {
    method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body),
  });
  const data = await response.json() as Json;
  if (!response.ok) throw new Error(String((data.error as Json | undefined)?.message || "FIREBASE_AUTH_FAILED"));
  return data;
}
async function verifiedUser(env: Env, idToken: string) {
  const result = await firebaseRequest(env, "accounts:lookup", { idToken });
  const user = (result.users as Json[] | undefined)?.[0];
  if (!user || typeof user.localId !== "string" || typeof user.email !== "string") throw new Error("INVALID_SESSION");
  return { uid: user.localId, email: user.email.toLowerCase() };
}
async function verifyRoomOwner(env: Env, idToken: string, roomId: string, uid: string) {
  const url = `https://firestore.googleapis.com/v1/projects/${env.FIREBASE_PROJECT_ID}/databases/(default)/documents/rooms/${encodeURIComponent(roomId)}`;
  const response = await fetch(url, { headers: { authorization: `Bearer ${idToken}` } });
  if (!response.ok) throw new Error("ROOM_ACCESS_DENIED");
  const document = await response.json() as { fields?: Record<string, { stringValue?: string }> };
  if (document.fields?.ownerUid?.stringValue !== uid) throw new Error("ROOM_OWNER_REQUIRED");
  const name = document.fields?.name?.stringValue || "";
  if (!name) throw new Error("ROOM_NOT_FOUND");
  return name;
}
async function rateLimit(env: Env, action: string, client: string, limit: number, windowSeconds: number) {
  const now = Math.floor(Date.now() / 1000);
  await env.DB.prepare("DELETE FROM request_attempts WHERE action = ? AND created_at < ?").bind(action, now - windowSeconds).run();
  const row = await env.DB.prepare("SELECT COUNT(*) AS total FROM request_attempts WHERE action = ? AND client_key = ? AND created_at > ?")
    .bind(action, client, now - windowSeconds).first<{ total: number }>();
  if ((row?.total || 0) >= limit) return false;
  await env.DB.prepare("INSERT INTO request_attempts(action, client_key, created_at) VALUES(?, ?, ?)")
    .bind(action, client, now).run();
  return true;
}
function clientKey(request: Request, room: string) {
  return (request.headers.get("cf-connecting-ip") || "unknown") + ":" + room;
}
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = request.headers.get("origin") || "";
    const allowedOrigin = origin === env.FRONTEND_ORIGIN ? origin : env.FRONTEND_ORIGIN;
    const cors = {
      "access-control-allow-origin": allowedOrigin,
      "access-control-allow-methods": "POST, OPTIONS",
      "access-control-allow-headers": "content-type",
      "vary": "Origin",
    };
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (request.method !== "POST") return json({ error: "METHOD_NOT_ALLOWED" }, 405, cors);
    try {
      const body = await request.json() as Json;
      const path = new URL(request.url).pathname;
      if (path === "/check-room") {
        const name = String(body.roomName || "").trim();
        const key = roomKey(name);
        if (!name || !await rateLimit(env, "check-room", clientKey(request, key), 20, 3600)) return json({ error: "TRY_LATER" }, 429, cors);
        const existing = await env.DB.prepare("SELECT room_key FROM room_accounts WHERE room_key = ?").bind(key).first();
        return json({ available: !existing }, 200, cors);
      }
      if (path === "/register") {
        const idToken = String(body.idToken || "");
        const roomId = String(body.roomId || "");
        if (!idToken || !roomId) return json({ error: "MISSING_FIELDS" }, 400, cors);
        const user = await verifiedUser(env, idToken);
        const name = await verifyRoomOwner(env, idToken, roomId, user.uid);
        const key = roomKey(name);
        const saved = await env.DB.prepare("INSERT INTO room_accounts(room_key, room_name, room_id, owner_uid, email) VALUES(?, ?, ?, ?, ?) ON CONFLICT(room_key) DO UPDATE SET email = excluded.email, pending_email = NULL, updated_at = CURRENT_TIMESTAMP WHERE room_accounts.owner_uid = excluded.owner_uid AND room_accounts.room_id = excluded.room_id")
          .bind(key, name, roomId, user.uid, user.email).run();
        if (!saved.success || saved.meta.changes !== 1) return json({ error: "ROOM_NAME_ALREADY_REGISTERED" }, 409, cors);
        return json({ ok: true }, 200, cors);
      }
      if (path === "/login") {
        const name = String(body.roomName || "").trim();
        const password = String(body.password || "");
        if (!name || !password) return json({ error: "INVALID_CREDENTIALS" }, 400, cors);
        const key = roomKey(name);
        if (!await rateLimit(env, "login", clientKey(request, key), 8, 900)) return json({ error: "TRY_LATER" }, 429, cors);
        const account = await env.DB.prepare("SELECT email, pending_email FROM room_accounts WHERE room_key = ?")
          .bind(key).first<{ email: string; pending_email: string | null }>();
        if (!account) return json({ error: "INVALID_CREDENTIALS" }, 401, cors);
        const candidates = [account.email, account.pending_email].filter((v): v is string => Boolean(v));
        for (const email of candidates) {
          try {
            await firebaseRequest(env, "accounts:signInWithPassword", { email, password, returnSecureToken: true });
            if (email !== account.email) {
              await env.DB.prepare("UPDATE room_accounts SET email = ?, pending_email = NULL, updated_at = CURRENT_TIMESTAMP WHERE room_key = ?")
                .bind(email, key).run();
            }
            return json({ ok: true, email }, 200, cors);
          } catch { /* Do not reveal which email is registered. */ }
        }
        return json({ error: "INVALID_CREDENTIALS" }, 401, cors);
      }
      if (path === "/forgot-info") {
        const identifier = String(body.identifier || "").trim();
        const isEmail = identifier.includes("@");
        const key = roomKey(identifier);
        const clientIdentifier = isEmail ? identifier.toLowerCase() : key;
        if (!identifier || !await rateLimit(env, "forgot-info", clientKey(request, clientIdentifier), 10, 3600)) return json({ error: "NOT_AVAILABLE" }, 429, cors);
        const account = isEmail
          ? await env.DB.prepare("SELECT email, pending_email FROM room_accounts WHERE lower(email) = ? OR lower(pending_email) = ? LIMIT 1")
              .bind(identifier.toLowerCase(), identifier.toLowerCase()).first<{ email: string; pending_email: string | null }>()
          : await env.DB.prepare("SELECT email, pending_email FROM room_accounts WHERE room_key = ?")
              .bind(key).first<{ email: string; pending_email: string | null }>();
        if (!account) return json({ error: "ROOM_OR_GMAIL_NOT_FOUND" }, 404, cors);
        return json({ maskedEmail: maskEmail(account.pending_email || account.email) }, 200, cors);
      }
      if (path === "/forgot") {
        const identifier = String(body.identifier || "").trim();
        const isEmail = identifier.includes("@");
        const key = roomKey(identifier);
        const clientIdentifier = isEmail ? identifier.toLowerCase() : key;
        if (!identifier || !await rateLimit(env, "forgot", clientKey(request, clientIdentifier), 3, 3600)) return json({ error: "TRY_LATER" }, 429, cors);
        const account = isEmail
          ? await env.DB.prepare("SELECT email, pending_email FROM room_accounts WHERE lower(email) = ? OR lower(pending_email) = ? LIMIT 1")
              .bind(identifier.toLowerCase(), identifier.toLowerCase()).first<{ email: string; pending_email: string | null }>()
          : await env.DB.prepare("SELECT email, pending_email FROM room_accounts WHERE room_key = ?")
              .bind(key).first<{ email: string; pending_email: string | null }>();
        if (!account) return json({ error: "ROOM_OR_GMAIL_NOT_FOUND" }, 404, cors);
        await firebaseRequest(env, "accounts:sendOobCode", { requestType: "PASSWORD_RESET", email: account.pending_email || account.email });
        return json({ ok: true }, 200, cors);
      }
      if (path === "/pending-email") {
        const idToken = String(body.idToken || "");
        const roomId = String(body.roomId || "");
        const newEmail = String(body.newEmail || "").trim().toLowerCase();
        if (!idToken || !roomId || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) return json({ error: "INVALID_REQUEST" }, 400, cors);
        const user = await verifiedUser(env, idToken);
        const name = await verifyRoomOwner(env, idToken, roomId, user.uid);
        const result = await env.DB.prepare("INSERT INTO room_accounts(room_key, room_name, room_id, owner_uid, email, pending_email) VALUES(?, ?, ?, ?, ?, ?) ON CONFLICT(room_key) DO UPDATE SET pending_email = excluded.pending_email, updated_at = CURRENT_TIMESTAMP WHERE room_accounts.owner_uid = excluded.owner_uid AND room_accounts.room_id = excluded.room_id")
          .bind(roomKey(name), name, roomId, user.uid, user.email, newEmail).run();
        if (!result.success || result.meta.changes !== 1) return json({ error: "ROOM_MAPPING_CONFLICT" }, 409, cors);
        return json({ ok: true }, 200, cors);
      }
      return json({ error: "NOT_FOUND" }, 404, cors);
    } catch (error) {
      const message = error instanceof Error ? error.message : "REQUEST_FAILED";
      const status = message === "INVALID_SESSION" || message === "ROOM_ACCESS_DENIED" || message === "ROOM_OWNER_REQUIRED" ? 403 : 400;
      return json({ error: message }, status, cors);
    }
  },
};
