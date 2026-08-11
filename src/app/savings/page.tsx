"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import RequireAuth from "@/components/RequireAuth";
import { SavingsIcon } from "@/components/ProductIcons";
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
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-100 text-orange-700">
            <SavingsIcon className="h-5 w-5" />
          </span>
          <h1 className="text-2xl font-semibold text-stone-900">Your Setu savings</h1>
        </div>
        <Link href="/savings/new" className="btn-primary">
          Take a fee to savings loan
        </Link>
      </div>
      <p className="text-sm text-stone-600 leading-relaxed">
        Product 3: this loan type charges a higher fee than the standard emergency loan, but the
        entire fee is deposited into this named savings balance, held in your name, instead of
        being pure cost to a lender.
      </p>

      <div className="card border-orange-200 bg-orange-50 p-6 text-center">
        <p className="text-xs uppercase tracking-widest font-semibold text-orange-700">Savings balance</p>
        <p className="text-4xl font-bold text-orange-900 mt-1">${balance}</p>
      </div>

      <div>
        <h2 className="font-medium mb-2 text-stone-800">Ledger</h2>
        {loading ? (
          <p className="text-sm text-stone-500">Loading…</p>
        ) : entries.length === 0 ? (
          <p className="text-sm text-stone-500">No entries yet.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {entries.map((e) => (
              <li key={e.id} className="card flex justify-between px-4 py-2.5 text-sm">
                <span className="text-stone-700">{e.note}</span>
                <span className="font-medium text-orange-700">+${e.amountUsd}</span>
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
