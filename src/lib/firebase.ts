import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAuth } from "firebase/auth";
import { getFunctions } from "firebase/functions";
import { getAnalytics, isSupported } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyDNrQ0ipD8wKgVcUBHGBqi14FKVK3L-Mro",
  authDomain: "room-602-ration.firebaseapp.com",
  projectId: "room-602-ration",
  storageBucket: "room-602-ration.firebasestorage.app",
  messagingSenderId: "349851118781",
  appId: "1:349851118781:web:bbc6249cdad5425c4a1bd4",
  measurementId: "G-K9MW1BKYEX",
};

export const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const functions = getFunctions(app, "asia-south1");

if (typeof window !== "undefined") {
  isSupported().then((supported) => { if (supported) getAnalytics(app); }).catch(() => {});
}
