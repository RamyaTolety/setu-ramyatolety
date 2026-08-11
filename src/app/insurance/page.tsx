"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import RequireAuth from "@/components/RequireAuth";
import { useAuth } from "@/lib/auth-context";
import { listPolicies } from "@/lib/firestore";
import type { InsurancePolicy } from "@/lib/types";

function InsuranceInner() {
  const { user } = useAuth();
  const [policies, setPolicies] = useState<InsurancePolicy[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    listPolicies(user.uid).then((p) => {
      setPolicies(p);
      setLoading(false);
    });
  }, [user]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Shock micro-insurance</h1>
        <Link href="/insurance/new" className="rounded-md bg-teal-700 text-white px-4 py-2 text-sm font-medium hover:bg-teal-800">
          Get a quote
        </Link>
      </div>
      <p className="text-sm text-neutral-600">
        Cheap cover for the two shocks the venture targets: a sick or lost livestock animal, or a
        run of lost work hours. Illustrative of Product 2.
      </p>
      {loading ? (
        <p className="text-neutral-500 text-sm">Loading…</p>
      ) : policies.length === 0 ? (
        <p className="text-neutral-500 text-sm">No policies yet.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {policies.map((p) => (
            <li key={p.id}>
              <Link
                href={`/insurance/${p.id}`}
                className="flex items-center justify-between rounded-lg border border-neutral-200 bg-white p-4 hover:border-teal-400"
              >
                <div>
                  <p className="font-medium capitalize">{p.shockType.replace("-", " ")} cover</p>
                  <p className="text-xs text-neutral-500">
                    ${p.coverageUsd} coverage · ${p.premiumUsd}/month · {p.claims.length} claim(s)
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

export default function InsurancePage() {
  return (
    <RequireAuth>
      <InsuranceInner />
    </RequireAuth>
  );
}
