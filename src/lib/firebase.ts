import { initializeApp, getApps } from "firebase/app";
import type { FirebaseApp } from "firebase/app";
import type { Auth } from "firebase/auth";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

let app: FirebaseApp | null = null;
let auth: Auth | null = null;

const initializeFirebase = () => {
  if (typeof window === "undefined") {
    return;
  }
  
  try {
    if (!app) {
      app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
    }
    if (!auth && app) {
      auth = getAuth(app);
    }
  } catch (error) {
    console.error("Firebase initialization error:", error);
  }
};

// Lazy initialize on first access
export const getFirebaseAuth = (): Auth | null => {
  if (typeof window !== "undefined" && !auth) {
    initializeFirebase();
  }
  return auth;
};

export const getFirebaseApp = (): FirebaseApp | null => {
  if (typeof window !== "undefined" && !app) {
    initializeFirebase();
  }
  return app;
};
