"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import RequireAuth from "@/components/RequireAuth";
import { InsuranceIcon } from "@/components/ProductIcons";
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
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700">
            <InsuranceIcon className="h-5 w-5" />
          </span>
          <h1 className="text-2xl font-semibold text-stone-900">Shock micro-insurance</h1>
        </div>
        <Link href="/insurance/new" className="btn-primary">
          Get a quote
        </Link>
      </div>
      <p className="text-sm text-stone-600 leading-relaxed">
        Cheap cover for the two shocks the venture targets: a sick or lost livestock animal, or a
        run of lost work hours. Illustrative of Product 2.
      </p>
      {loading ? (
        <p className="text-stone-500 text-sm">Loading…</p>
      ) : policies.length === 0 ? (
        <p className="text-stone-500 text-sm">No policies yet.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {policies.map((p) => (
            <li key={p.id}>
              <Link
                href={`/insurance/${p.id}`}
                className="card-interactive flex items-center justify-between p-4"
              >
                <div>
                  <p className="font-medium capitalize text-stone-900">{p.shockType.replace("-", " ")} cover</p>
                  <p className="text-xs text-stone-500">
                    ${p.coverageUsd} coverage &middot; ${p.premiumUsd}/month &middot; {p.claims.length} claim(s)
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
