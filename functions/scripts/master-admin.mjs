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
  const snapshot = await db.collection("rooms").where("status", "!=", "deleted").get();
  const lines = [
    "## Firebase connection check",
    "",
    `Connected successfully. Active Rooms: **${snapshot.size}**.`,
    "",
    "Room names and IDs are intentionally not printed because this repository is public. Copy the selected Room document ID and its exact name privately from Firebase Console → Firestore Database → rooms.",
  ];
  await import("node:fs/promises").then(({ appendFile }) => appendFile(process.env.GITHUB_STEP_SUMMARY, lines.join("\n") + "\n"));
  console.log(`Connection checked. ${snapshot.size} active Room(s) found; no Room data was changed.`);
  process.exit(0);
}

if (action !== "deactivate") throw new Error("Choose action list or deactivate.");
if (!roomId || !confirmationName) throw new Error("Room ID and exact Room name confirmation are required.");

const roomRef = db.collection("rooms").doc(roomId);
const roomSnap = await roomRef.get();
if (!roomSnap.exists) throw new Error("Room not found. No data was changed.");
const room = roomSnap.data();
const roomName = String(room.name || "Unnamed Room");
if (roomName !== confirmationName) throw new Error("Room name confirmation does not match. No data was changed.");
if (room.status === "deleted") throw new Error("This Room is already deactivated. No data was changed.");

// Soft-delete only: keep the Room document, all nested Firestore data,
// Authentication accounts, profiles, secrets, and Storage files untouched.
await roomRef.update({
  status: "deleted",
  deactivatedAt: new Date(),
});

const summary = [
  "## Room deactivated",
  "",
  "- Login is blocked and the app will show: **Your page was deleted.**",
  "- Firebase Authentication accounts were kept.",
  "- Room profiles, Admin PIN data, members, expenses, transactions, and Storage files were kept.",
  "- No Firestore data was deleted.",
  "",
  "Only the selected Room was deactivated.",
];
await import("node:fs/promises").then(({ appendFile }) => appendFile(process.env.GITHUB_STEP_SUMMARY, summary.join("\n") + "\n"));
console.log("Selected Room deactivated. No Room data or accounts were deleted.");
