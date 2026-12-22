import { initializeApp, cert, getApps } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { getStorage } from "firebase-admin/storage";

const rawCredentials = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
const action = process.env.ROOM_ACTION;
const roomId = (process.env.ROOM_ID || "").trim();
const confirmationName = (process.env.CONFIRM_ROOM_NAME || "").trim();

if (!rawCredentials) throw new Error("Missing FIREBASE_SERVICE_ACCOUNT_JSON GitHub secret.");
const credentials = JSON.parse(rawCredentials);
if (!credentials.project_id) throw new Error("Service account JSON has no project_id.");
if (getApps().length === 0) {
  initializeApp({
    credential: cert(credentials),
    projectId: credentials.project_id,
    storageBucket: "room-602-ration.firebasestorage.app",
  });
}
const db = getFirestore();
const auth = getAuth();
const bucket = getStorage().bucket();

if (credentials.project_id !== "room-602-ration") {
  throw new Error("Safety check failed: service account is not for the expected Firebase project.");
}

if (action === "list") {
  const snapshot = await db.collection("rooms").get();
  const rooms = snapshot.docs.map((doc) => ({
    id: doc.id,
    name: String(doc.data().name || "Unnamed Room"),
    createdAt: doc.data().createdAt?.toDate?.()?.toISOString?.() || "Unknown",
  })).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const lines = [
    "## Rooms in Firebase",
    "",
    "| Room name | Room ID | Created |",
    "|---|---|---|",
    ...rooms.map((room) => `| ${room.name.replaceAll("|", "\\|")} | \`${room.id}\` | ${room.createdAt} |`),
    "",
    "To delete a Room, run this workflow again with action **delete**, copy the exact Room ID, and enter its exact Room name as confirmation.",
  ];
  await import("node:fs/promises").then(({ appendFile }) => appendFile(process.env.GITHUB_STEP_SUMMARY, lines.join("\n") + "\n"));
  console.log(`Listed ${rooms.length} Room(s). No data was changed.`);
  process.exit(0);
}

if (action !== "delete") throw new Error("Choose action list or delete.");
if (!roomId || !confirmationName) throw new Error("Room ID and exact Room name confirmation are required.");

const roomRef = db.collection("rooms").doc(roomId);
const roomSnap = await roomRef.get();
if (!roomSnap.exists) throw new Error("Room not found. No data was changed.");
const room = roomSnap.data();
const roomName = String(room.name || "Unnamed Room");
if (roomName !== confirmationName) throw new Error("Room name confirmation does not match. No data was changed.");

// Only delete accounts whose unique roomProfiles record proves they belong to this Room.
const profiles = await db.collection("roomProfiles").where("roomId", "==", roomId).get();
const provenUids = new Set(profiles.docs.map((profile) => profile.id));
let deletedAccounts = 0;
for (const uid of provenUids) {
  if (uid === "room-cost-master-admin") continue;
  try {
    await auth.deleteUser(uid);
    deletedAccounts += 1;
  } catch (error) {
    if (error.code !== "auth/user-not-found") throw error;
  }
}

// Delete only files under this Room's Storage prefix.
await bucket.deleteFiles({ prefix: `rooms/${roomId}/` });

// Remove root-level documents tied to this Room.
const invites = await db.collection("roomInvites").where("roomId", "==", roomId).get();
const usernames = [];
const uids = [...provenUids];
for (let index = 0; index < uids.length; index += 30) {
  const group = uids.slice(index, index + 30);
  if (group.length === 0) continue;
  const matches = await db.collection("usernames").where("uid", "in", group).get();
  usernames.push(...matches.docs);
}
const refsToDelete = [
  ...profiles.docs.map((item) => item.ref),
  ...invites.docs.map((item) => item.ref),
  ...usernames.map((item) => item.ref),
  db.collection("roomAdminSecrets").doc(roomId),
];
for (let index = 0; index < refsToDelete.length; index += 400) {
  const batch = db.batch();
  for (const ref of refsToDelete.slice(index, index + 400)) batch.delete(ref);
  await batch.commit();
}

// recursiveDelete removes the Room and all nested collections, including future subcollections.
await db.recursiveDelete(roomRef);

const summary = [
  "## Room permanently deleted",
  "",
  `- **Room:** ${roomName}`,
  `- **Room ID:** \`${roomId}\``,
  `- **Authentication accounts deleted:** ${deletedAccounts}`,
  `- **Room profiles deleted:** ${profiles.size}`,
  `- **Invites deleted:** ${invites.size}`,
  "- **Storage files:** Room-only folder removed",
  "- **Nested Firestore data:** recursively removed",
  "",
  "No other Room was targeted.",
];
await import("node:fs/promises").then(({ appendFile }) => appendFile(process.env.GITHUB_STEP_SUMMARY, summary.join("\n") + "\n"));
console.log(`Deleted Room "${roomName}" (${roomId}).`);
