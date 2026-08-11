"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import RequireAuth from "@/components/RequireAuth";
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
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Emergency loans</h1>
        <Link href="/loans/new" className="rounded-md bg-teal-700 text-white px-4 py-2 text-sm font-medium hover:bg-teal-800">
          Request a loan
        </Link>
      </div>
      <p className="text-sm text-neutral-600">
        Small loans sized to a stated daily income, with a low flat one-time fee — illustrative
        of Product 1: shock-sized emergency credit instead of a spiraling informal loan.
      </p>
      {loading ? (
        <p className="text-neutral-500 text-sm">Loading…</p>
      ) : loans.length === 0 ? (
        <p className="text-neutral-500 text-sm">No loans yet.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {loans.map((l) => (
            <li key={l.id}>
              <Link
                href={`/loans/${l.id}`}
                className="flex items-center justify-between rounded-lg border border-neutral-200 bg-white p-4 hover:border-teal-400"
              >
                <div>
                  <p className="font-medium">${l.principalUsd} principal</p>
                  <p className="text-xs text-neutral-500">
                    ${l.totalRepayUsd} total · {l.termDays} days · {l.status}
                  </p>
                </div>
                <span className="text-xs uppercase tracking-wide text-neutral-400">{l.status}</span>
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
