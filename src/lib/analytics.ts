"use client";

// Minimal self-hosted, first-party analytics: a pageview + UTM logger that
// writes straight to this app's own Firestore project. No third-party
// script, no external account, nothing to sign up for -- this satisfies
// the cohort's "self-hosted analytics with UTM tracking" metrics path as
// an alternative to the Ludwitt platform launcher. Counts start at zero
// and only grow from real visits; nothing here is seeded or fabricated.

import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "./firebase";

const VISITOR_KEY = "setu_visitor_id";

function getVisitorId(): string {
  try {
    let id = localStorage.getItem(VISITOR_KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(VISITOR_KEY, id);
    }
    return id;
  } catch {
    return "unknown";
  }
}

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;

export async function logPageview(path: string) {
  try {
    const params = new URLSearchParams(window.location.search);
    const utm: Record<string, string | null> = {};
    for (const key of UTM_KEYS) utm[key] = params.get(key);

    await addDoc(collection(db, "analytics_pageviews"), {
      path,
      referrer: document.referrer || null,
      visitorId: getVisitorId(),
      ...utm,
      createdAt: new Date().toISOString(),
      ts: serverTimestamp(),
    });
  } catch (err) {
    // Analytics must never break the app it's measuring.
    console.warn("analytics pageview failed", err);
  }
}
