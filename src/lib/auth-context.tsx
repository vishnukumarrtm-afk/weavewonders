"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  User as FirebaseUser,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile,
} from "firebase/auth";
import { getFirebaseAuth } from "@/lib/firebase";

export interface AppUser {
  id: string;
  firebaseUid: string;
  email: string;
  name: string;
  phone?: string;
  avatar?: string;
  role: "USER" | "WORKER" | "ADMIN";
}

interface AuthContextType {
  firebaseUser: FirebaseUser | null;
  user: AppUser | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, name: string, role: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = async (uid: string): Promise<AppUser | null> => {
    try {
      const res = await fetch(`/api/auth/me?uid=${uid}`);
      if (res.ok) {
        const data = await res.json();
        setUser(data.data);
        return data.data;
      } else {
        setUser(null);
        return null;
      }
    } catch {
      setUser(null);
      return null;
    }
  };

  useEffect(() => {
    const authInstance = getFirebaseAuth();
    if (!authInstance) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(authInstance, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (fbUser) {
        // Set auth cookie for middleware route protection
        const token = await fbUser.getIdToken();
        document.cookie = `firebase-auth-token=${token}; path=/; max-age=3600; SameSite=Lax`;
        await fetchUser(fbUser.uid);
      } else {
        // Remove auth cookie
        document.cookie = "firebase-auth-token=; path=/; max-age=0";
        setUser(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    const authInstance = getFirebaseAuth();
    if (!authInstance) {
      throw new Error("Firebase authentication is not available.");
    }
    const cred = await signInWithEmailAndPassword(authInstance, email, password);
    const appUser = await fetchUser(cred.user.uid);
    if (!appUser) {
      await firebaseSignOut(authInstance);
      throw new Error("Account not found in database. Please register first or contact support.");
    }
  };

  const signUp = async (email: string, password: string, name: string, role: string) => {
    const authInstance = getFirebaseAuth();
    if (!authInstance) {
      throw new Error("Firebase authentication is not available.");
    }
    const cred = await createUserWithEmailAndPassword(authInstance, email, password);
    await updateProfile(cred.user, { displayName: name });
    
    // Create user in database
    await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        firebaseUid: cred.user.uid,
        email,
        name,
        role,
      }),
    });
    
    await fetchUser(cred.user.uid);
  };

  const signOut = async () => {
    const authInstance = getFirebaseAuth();
    if (!authInstance) {
      setUser(null);
      setFirebaseUser(null);
      return;
    }
    await firebaseSignOut(authInstance);
    setUser(null);
    setFirebaseUser(null);
  };

  const refreshUser = async () => {
    if (firebaseUser) {
      await fetchUser(firebaseUser.uid);
    }
  };

  return (
    <AuthContext.Provider
      value={{ firebaseUser, user, loading, signIn, signUp, signOut, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
