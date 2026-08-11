"use client";

import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  User,
} from "firebase/auth";
import { createContext, useContext, useEffect, useState } from "react";
import { auth } from "./firebase";

// Guest mode signs into a shared demo reviewer account (see README) so
// anyone can try the four flows without creating a real account first.
// It's a shared sandbox, not a private demo per visitor.
const GUEST_EMAIL = "ramyat500+setuguest@gmail.com";
const GUEST_PASSWORD = "setuguestpass123";

// The one account allowed to see the internal analytics dashboard. Not a
// real role system -- just enough to keep raw visitor data from being
// public in a one-week prototype.
export const OWNER_EMAIL = "ramyat500@gmail.com";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  signUp: (email: string, password: string) => Promise<void>;
  logIn: (email: string, password: string) => Promise<void>;
  logInAsGuest: () => Promise<void>;
  logOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    return onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
  }, []);

  const value: AuthContextValue = {
    user,
    loading,
    signUp: async (email, password) => {
      await createUserWithEmailAndPassword(auth, email, password);
    },
    logIn: async (email, password) => {
      await signInWithEmailAndPassword(auth, email, password);
    },
    logInAsGuest: async () => {
      try {
        await signInWithEmailAndPassword(auth, GUEST_EMAIL, GUEST_PASSWORD);
      } catch {
        // First guest ever: create the shared account on the fly.
        await createUserWithEmailAndPassword(auth, GUEST_EMAIL, GUEST_PASSWORD);
      }
    },
    logOut: async () => {
      await signOut(auth);
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
