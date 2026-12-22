import { initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore, type DocumentReference, type WriteBatch } from "firebase-admin/firestore";
import { getStorage } from "firebase-admin/storage";
import { defineSecret } from "firebase-functions/params";
import { HttpsError, onCall } from "firebase-functions/v2/https";
import { createHash, timingSafeEqual } from "node:crypto";

initializeApp({ storageBucket: 'room-602-ration.firebasestorage.app' });

const masterUsername = defineSecret("MASTER_ADMIN_USERNAME");
const masterPassword = defineSecret("MASTER_ADMIN_PASSWORD");
const db = getFirestore();

function isMasterAdmin(request: { auth?: { uid: string; token: Record<string, unknown> } | null }) {
  return Boolean(request.auth?.token.masterAdmin === true);
}

function safeEqual(left: string, right: string) {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

export const masterAdminLogin = onCall(
  { secrets: [masterUsername, masterPassword], region: "asia-south1" },
  async (request) => {
    const username = String(request.data?.username ?? "");
    const password = String(request.data?.password ?? "");
    const attemptKey = createHash("sha256").update(request.rawRequest.ip || "unknown").digest("hex");
    const attemptRef = db.collection("masterAdminLoginAttempts").doc(attemptKey);
    const now = Date.now();
    const attemptState = await db.runTransaction(async (tx) => {
      const current = await tx.get(attemptRef);
      const data = current.data();
      const windowStart = Number(data?.windowStart ?? 0);
      const count = windowStart > now - 15 * 60 * 1000 ? Number(data?.count ?? 0) : 0;
      if (count >= 8) return { blocked: true };
      tx.set(attemptRef, { windowStart: count === 0 ? now : windowStart, count: count + 1 });
      return { blocked: false };
    });
    if (attemptState.blocked) throw new HttpsError("resource-exhausted", "Too many login attempts. Try again later.");

    if (!safeEqual(username.toLowerCase(), masterUsername.value().toLowerCase()) || !safeEqual(password, masterPassword.value())) {
      throw new HttpsError("unauthenticated", "Master Admin username or password is incorrect.");
    }

    const uid = "room-cost-master-admin";
    const auth = getAuth();
    try {
      await auth.getUser(uid);
    } catch (error) {
      if ((error as { code?: string }).code !== "auth/user-not-found") throw error;
      await auth.createUser({ uid, displayName: "Master Admin", disabled: false });
    }
    await auth.setCustomUserClaims(uid, { masterAdmin: true });
    const customToken = await auth.createCustomToken(uid, { masterAdmin: true });
    return { customToken };
  },
);

export const listRoomsForMasterAdmin = onCall({ region: "asia-south1" }, async (request) => {
  if (!isMasterAdmin(request)) throw new HttpsError("permission-denied", "Master Admin access required.");
  const snapshot = await db.collection("rooms").get();
  const rooms = snapshot.docs.map((room) => ({
      id: room.id,
      name: String(room.data().name ?? "Unnamed Room"),
      ownerUid: String(room.data().ownerUid ?? ""),
      createdAt: room.data().createdAt?.toDate?.()?.toISOString?.() ?? null,
    }));
  rooms.sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""));
  return { rooms };
});

export const deleteRoomPermanently = onCall({ region: "asia-south1", timeoutSeconds: 540, memory: "1GiB" }, async (request) => {
  if (!isMasterAdmin(request)) throw new HttpsError("permission-denied", "Master Admin access required.");

  const roomId = String(request.data?.roomId ?? "").trim();
  const confirmationName = String(request.data?.confirmationName ?? "").trim();
  if (!roomId) throw new HttpsError("invalid-argument", "Room ID is required.");

  const roomRef = db.collection("rooms").doc(roomId);
  const roomSnap = await roomRef.get();
  if (!roomSnap.exists) throw new HttpsError("not-found", "This Room no longer exists.");
  const room = roomSnap.data()!;
  const roomName = String(room.name ?? "Unnamed Room");
  if (confirmationName !== roomName) {
    throw new HttpsError("failed-precondition", "Room name confirmation does not match.");
  }

  const memberUids = new Set<string>(
    Array.isArray(room.memberUids) ? room.memberUids.filter((v: unknown): v is string => typeof v === "string") : [],
  );
  if (typeof room.ownerUid === "string") memberUids.add(room.ownerUid);
  const profiles = await db.collection("roomProfiles").where("roomId", "==", roomId).get();
  profiles.docs.forEach((profile) => memberUids.add(profile.id));

  // Delete only Auth accounts proven to belong to this Room. Retry is safe:
  // already-removed accounts are treated as successfully cleaned up.
  const auth = getAuth();
  let deletedAccounts = 0;
  for (const uid of memberUids) {
    if (uid === "room-cost-master-admin") continue;
    const profile = profiles.docs.find((item) => item.id === uid);
    if (!profile) continue;
    try {
      await auth.deleteUser(uid);
      deletedAccounts += 1;
    } catch (error) {
      if ((error as { code?: string }).code !== "auth/user-not-found") {
        throw new HttpsError("internal", "Could not safely remove every Room login account. Room data has not been deleted; retry after checking Firebase Authentication.");
      }
    }
  }

  // Profile pictures are stored as data URLs inside member documents. QR and
  // any future uploaded files live under this Room-only Storage prefix.
  await getStorage().bucket().deleteFiles({ prefix: `rooms/${roomId}/` });

  // Remove only documents that point to this Room.
  const invites = await db.collection("roomInvites").where("roomId", "==", roomId).get();
  const batches: WriteBatch[] = [];
  let batch = db.batch();
  let count = 0;
  const queueDelete = (ref: DocumentReference) => {
    batch.delete(ref);
    count += 1;
    if (count >= 400) {
      batches.push(batch);
      batch = db.batch();
      count = 0;
    }
  };
  profiles.docs.forEach((profile) => queueDelete(profile.ref));
  invites.docs.forEach((invite) => queueDelete(invite.ref));
  queueDelete(db.collection("roomAdminSecrets").doc(roomId));

  for (const uid of memberUids) {
    const usernames = await db.collection("usernames").where("uid", "==", uid).get();
    usernames.docs.forEach((username) => queueDelete(username.ref));
  }

  if (count > 0) batches.push(batch);
  for (const pending of batches) await pending.commit();

  // Recursively delete the Room document and every nested collection (members,
  // expenses, transactions, and any future Room-scoped subcollections).
  await db.recursiveDelete(roomRef);

  return { success: true, roomId, roomName, deletedAccounts };
});
