import { initializeApp, cert, getApps } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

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

if (credentials.project_id !== "room-602-ration") {
  throw new Error("Safety check failed: service account is not for the expected Firebase project.");
}

if (action === "list") {
  const snapshot = await db.collection("rooms").get();
  const activeCount = snapshot.docs.filter((item) => item.data().status !== "deleted").length;
  const lines = [
    "## Firebase connection check",
    "",
    `Connected successfully. Active Rooms: **${activeCount}**.`,
    "",
    "Room names and IDs are intentionally not printed because this repository is public. Copy the selected Room document ID and its exact name privately from Firebase Console → Firestore Database → rooms.",
  ];
  await import("node:fs/promises").then(({ appendFile }) => appendFile(process.env.GITHUB_STEP_SUMMARY, lines.join("\n") + "\n"));
  console.log(`Connection checked. ${activeCount} active Room(s) found; no Room data was changed.`);
  process.exit(0);
}

if (action !== "deactivate" && action !== "activate") throw new Error("Choose action list, deactivate, or activate.");
if (!roomId || !confirmationName) throw new Error("Room ID and exact Room name confirmation are required.");

const roomRef = db.collection("rooms").doc(roomId);
const roomSnap = await roomRef.get();
if (!roomSnap.exists) throw new Error("Room not found. No data was changed.");
const room = roomSnap.data();
const roomName = String(room.name || "Unnamed Room");
if (roomName !== confirmationName) throw new Error("Room name confirmation does not match. No data was changed.");
if (action === "deactivate") {
  if (room.status === "deleted") throw new Error("This Room is already deactivated. No data was changed.");
  await roomRef.update({ status: "deleted", deactivatedAt: new Date() });
} else {
  if (room.status !== "deleted") throw new Error("This Room is already active. No data was changed.");
  await roomRef.update({ status: "active", reactivatedAt: new Date() });
}

const summary = [
  action === "deactivate" ? "## Room deactivated" : "## Room activated",
  "",
  action === "deactivate" ? "- Login is blocked and the app will show: **Your page was deleted.**" : "- Login and access to this Room are restored.",
  "- Firebase Authentication accounts and all Room data were kept.",
  "- No Firestore data, members, expenses, transactions, profiles, or Storage files were deleted.",
  "",
  "Only the selected Room status was changed.",
];
await import("node:fs/promises").then(({ appendFile }) => appendFile(process.env.GITHUB_STEP_SUMMARY, summary.join("\n") + "\n"));
console.log("Selected Room deactivated. No Room data or accounts were deleted.");
