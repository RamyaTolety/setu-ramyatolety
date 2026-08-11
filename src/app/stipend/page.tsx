"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import RequireAuth from "@/components/RequireAuth";
import { StipendIcon } from "@/components/ProductIcons";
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
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
            <StipendIcon className="h-5 w-5" />
          </span>
          <h1 className="text-2xl font-semibold text-stone-900">Harvest to monthly stipend</h1>
        </div>
        <Link href="/stipend/new" className="btn-primary">
          Convert a lump sum
        </Link>
      </div>
      <p className="text-sm text-stone-600 leading-relaxed">
        Product 4: turn one lump-sum payment into a steady monthly stipend, so a good harvest
        doesn&rsquo;t get spent down before the next shock hits.
      </p>
      {loading ? (
        <p className="text-stone-500 text-sm">Loading…</p>
      ) : plans.length === 0 ? (
        <p className="text-stone-500 text-sm">No plans yet.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {plans.map((p) => (
            <li key={p.id}>
              <Link
                href={`/stipend/${p.id}`}
                className="card-interactive flex items-center justify-between p-4"
              >
                <div>
                  <p className="font-medium text-stone-900">${p.lumpSumUsd} to ${p.monthlyAmountUsd}/mo &times; {p.months}</p>
                  <p className="text-xs text-stone-500">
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
