"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import RequireAuth from "@/components/RequireAuth";
import { LoanIcon } from "@/components/ProductIcons";
import { useAuth } from "@/lib/auth-context";
import { listLoans } from "@/lib/firestore";
import type { Loan } from "@/lib/types";

function LoansInner() {
  const { user } = useAuth();
  const [loans, setLoans] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    listLoans(user.uid).then((l) => {
      setLoans(l.filter((x) => x.kind === "emergency"));
      setLoading(false);
    });
  }, [user]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-100 text-teal-700">
            <LoanIcon className="h-5 w-5" />
          </span>
          <h1 className="text-2xl font-semibold text-stone-900">Emergency loans</h1>
        </div>
        <Link href="/loans/new" className="btn-primary">
          Request a loan
        </Link>
      </div>
      <p className="text-sm text-stone-600 leading-relaxed">
        Small loans sized to a stated daily income, with a low flat one-time fee. Illustrative
        of Product 1: shock-sized emergency credit instead of a spiraling informal loan.
      </p>
      {loading ? (
        <p className="text-stone-500 text-sm">Loading…</p>
      ) : loans.length === 0 ? (
        <p className="text-stone-500 text-sm">No loans yet.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {loans.map((l) => (
            <li key={l.id}>
              <Link
                href={`/loans/${l.id}`}
                className="card-interactive flex items-center justify-between p-4"
              >
                <div>
                  <p className="font-medium text-stone-900">${l.principalUsd} principal</p>
                  <p className="text-xs text-stone-500">
                    ${l.totalRepayUsd} total &middot; {l.termDays} days &middot; {l.status}
                  </p>
                </div>
                <span className="text-xs uppercase tracking-wide text-teal-700 font-medium">{l.status}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function LoansPage() {
  return (
    <RequireAuth>
      <LoansInner />
    </RequireAuth>
  );
}
