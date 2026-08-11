"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import RequireAuth from "@/components/RequireAuth";
import { useAuth } from "@/lib/auth-context";
import { listStipendPlans } from "@/lib/firestore";
import type { StipendPlan } from "@/lib/types";

function StipendInner() {
  const { user } = useAuth();
  const [plans, setPlans] = useState<StipendPlan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    listStipendPlans(user.uid).then((p) => {
      setPlans(p);
      setLoading(false);
    });
  }, [user]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Harvest → monthly stipend</h1>
        <Link href="/stipend/new" className="rounded-md bg-teal-700 text-white px-4 py-2 text-sm font-medium hover:bg-teal-800">
          Convert a lump sum
        </Link>
      </div>
      <p className="text-sm text-neutral-600">
        Product 4: turn one lump-sum payment into a steady monthly stipend, so a good harvest
        doesn&rsquo;t get spent down before the next shock hits.
      </p>
      {loading ? (
        <p className="text-neutral-500 text-sm">Loading…</p>
      ) : plans.length === 0 ? (
        <p className="text-neutral-500 text-sm">No plans yet.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {plans.map((p) => (
            <li key={p.id}>
              <Link
                href={`/stipend/${p.id}`}
                className="flex items-center justify-between rounded-lg border border-neutral-200 bg-white p-4 hover:border-teal-400"
              >
                <div>
                  <p className="font-medium">${p.lumpSumUsd} → ${p.monthlyAmountUsd}/mo × {p.months}</p>
                  <p className="text-xs text-neutral-500">
                    {p.schedule.filter((m) => m.received).length}/{p.months} months received
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function StipendPage() {
  return (
    <RequireAuth>
      <StipendInner />
    </RequireAuth>
  );
}
