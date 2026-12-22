import { initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { getStorage } from "firebase-admin/storage";
import { defineSecret } from "firebase-functions/params";
import { HttpsError, onCall } from "firebase-functions/v2/https";
import { timingSafeEqual } from "node:crypto";

initializeApp();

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
    if (!safeEqual(username, masterUsername.value()) || !safeEqual(password, masterPassword.value())) {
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
  const snapshot = await db.collection("rooms").orderBy("createdAt", "desc").get();
  return {
    rooms: snapshot.docs.map((room) => ({
      id: room.id,
      name: String(room.data().name ?? "Unnamed Room"),
      ownerUid: String(room.data().ownerUid ?? ""),
      createdAt: room.data().createdAt?.toDate?.()?.toISOString?.() ?? null,
    })),
  };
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

  const memberUids = new Set<string>([
    ...(Array.isArray(room.memberUids) ? room.memberUids.filter((v: unknown): v is string => typeof v === "string") : []),
    ...(typeof room.ownerUid === "string" ? [room.ownerUid] : []),
  ]);
  const profiles = await db.collection("roomProfiles").where("roomId", "==", roomId).get();
  profiles.docs.forEach((profile) => memberUids.add(profile.id));

  // Remove only files under this Room's own Storage prefix.
  await getStorage().bucket().deleteFiles({ prefix: `rooms/${roomId}/` });

  // Remove only documents that point to this Room.
  const invites = await db.collection("roomInvites").where("roomId", "==", roomId).get();
  const batches: FirebaseFirestore.WriteBatch[] = [];
  let batch = db.batch();
  let count = 0;
  const queueDelete = (ref: FirebaseFirestore.DocumentReference) => {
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

  // Recursively delete the Room document and every nested collection (members,
  // expenses, transactions, and any future Room-scoped subcollections).
  await db.recursiveDelete(roomRef);
  if (count > 0) batches.push(batch);
  for (const pending of batches) await pending.commit();

  // Authentication accounts are deleted only after their Room profiles have
  // been verified as belonging to this Room.
  const auth = getAuth();
  const deletedAccounts: string[] = [];
  for (const uid of memberUids) {
    if (uid === "room-cost-master-admin") continue;
    const profile = profiles.docs.find((item) => item.id === uid);
    if (!profile && uid !== room.ownerUid) continue;
    try {
      await auth.deleteUser(uid);
      deletedAccounts.push(uid);
    } catch (error) {
      if ((error as { code?: string }).code !== "auth/user-not-found") {
        throw new HttpsError("internal", `Room data was removed, but account cleanup needs retry for ${uid}.`);
      }
    }
  }

  return { success: true, roomId, roomName, deletedAccounts: deletedAccounts.length };
});
