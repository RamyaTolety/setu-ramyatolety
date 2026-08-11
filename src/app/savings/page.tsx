"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import RequireAuth from "@/components/RequireAuth";
import { useAuth } from "@/lib/auth-context";
import { listSavingsEntries } from "@/lib/firestore";
import { round2 } from "@/lib/calculations";
import type { SavingsEntry } from "@/lib/types";

function SavingsInner() {
  const { user } = useAuth();
  const [entries, setEntries] = useState<SavingsEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    listSavingsEntries(user.uid).then((e) => {
      setEntries(e);
      setLoading(false);
    });
  }, [user]);

  const balance = round2(entries.reduce((sum, e) => sum + e.amountUsd, 0));

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Your Setu savings</h1>
        <Link href="/savings/new" className="rounded-md bg-teal-700 text-white px-4 py-2 text-sm font-medium hover:bg-teal-800">
          Take a fee → savings loan
        </Link>
      </div>
      <p className="text-sm text-neutral-600">
        Product 3: this loan type charges a higher fee than the standard emergency loan, but the
        entire fee is deposited into this named savings balance — held in your name — instead of
        being pure cost to a lender.
      </p>

      <div className="rounded-lg border border-teal-300 bg-teal-50 p-6 text-center">
        <p className="text-xs uppercase tracking-wide text-teal-700">Savings balance</p>
        <p className="text-4xl font-bold text-teal-900 mt-1">${balance}</p>
      </div>

      <div>
        <h2 className="font-medium mb-2">Ledger</h2>
        {loading ? (
          <p className="text-sm text-neutral-500">Loading…</p>
        ) : entries.length === 0 ? (
          <p className="text-sm text-neutral-500">No entries yet.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {entries.map((e) => (
              <li key={e.id} className="flex justify-between rounded-md border border-neutral-200 bg-white px-4 py-2 text-sm">
                <span>{e.note}</span>
                <span className="font-medium text-teal-700">+${e.amountUsd}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default function SavingsPage() {
  return (
    <RequireAuth>
      <SavingsInner />
    </RequireAuth>
  );
}
