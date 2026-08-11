"use client";

import { FirebaseError } from "firebase/app";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";

export default function LoginPage() {
  const { user, logIn, signUp, logInAsGuest } = useAuth();
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [guestSubmitting, setGuestSubmitting] = useState(false);

  // Navigate off this reactive auth-context value, not an imperative push
  // right after the sign-in call resolves. The sign-in promise can resolve
  // a tick before the context's own onAuthStateChanged listener has updated
  // `user`, so pushing immediately raced RequireAuth on /dashboard, which
  // would see a still-null user and bounce straight back here.
  useEffect(() => {
    if (user) router.push("/dashboard");
  }, [user, router]);

  function friendlyError(err: unknown) {
    return err instanceof FirebaseError ? err.message.replace("Firebase: ", "") : "Something went wrong";
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (mode === "login") await logIn(email, password);
      else await signUp(email, password);
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGuest() {
    setError(null);
    setGuestSubmitting(true);
    try {
      await logInAsGuest();
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setGuestSubmitting(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-4 py-16">
      <div className="card p-7 sm:p-8">
        <h1 className="text-2xl font-semibold text-stone-900">
          {mode === "login" ? "Sign in" : "Create an account"}
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          Real accounts, real database. No real money ever moves.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
          <label className="field-label">
            Email
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="field-input"
            />
          </label>
          <label className="field-label">
            Password
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="field-input"
            />
          </label>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button type="submit" disabled={submitting} className="btn-primary mt-1 w-full">
            {submitting ? "Working…" : mode === "login" ? "Sign in" : "Sign up"}
          </button>
        </form>

        <button
          onClick={handleGuest}
          disabled={guestSubmitting}
          className="btn-secondary mt-3 w-full"
        >
          {guestSubmitting ? "Working…" : "Try it as a guest"}
        </button>

        <button
          onClick={() => setMode(mode === "login" ? "signup" : "login")}
          className="mt-4 w-full text-center text-sm font-medium text-teal-800 hover:underline"
        >
          {mode === "login" ? "Need an account? Sign up" : "Already have an account? Sign in"}
        </button>
      </div>
    </div>
  );
}
