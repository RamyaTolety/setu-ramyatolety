"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import RequireAuth from "@/components/RequireAuth";
import { useAuth } from "@/lib/auth-context";
import { getLoan, markInstallmentPaid } from "@/lib/firestore";
import type { Loan } from "@/lib/types";

function LoanDetailInner() {
  const { user } = useAuth();
  const params = useParams<{ id: string }>();
  const [loan, setLoan] = useState<Loan | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    getLoan(user.uid, params.id).then((l) => {
      setLoan(l);
      setLoading(false);
    });
  }, [user, params.id]);

  async function payInstallment(index: number) {
    if (!user || !loan) return;
    const { installments, status } = await markInstallmentPaid(user.uid, loan, index);
    setLoan({ ...loan, installments, status });
  }

  if (loading) return <p className="px-4 py-10 text-center text-stone-500">Loading…</p>;
  if (!loan) return <p className="px-4 py-10 text-center text-stone-500">Loan not found.</p>;

  const kindLabel = loan.kind === "fee-to-savings" ? "Fee to savings loan" : "Emergency loan";

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-stone-900">{kindLabel}</h1>
        <p className="text-sm text-stone-500">
          Requested {new Date(loan.createdAt).toLocaleDateString()} &middot; status:{" "}
          <strong className="text-stone-700">{loan.status}</strong>
        </p>
      </div>

      <div className="card grid sm:grid-cols-2 gap-3 p-5 text-sm text-stone-700">
        <p>Principal: <strong className="text-stone-900">${loan.principalUsd}</strong></p>
        <p>Fee ({loan.feeRatePct}%): <strong className="text-stone-900">${loan.feeUsd}</strong></p>
        <p>Total to repay: <strong className="text-stone-900">${loan.totalRepayUsd}</strong></p>
        <p>Term: <strong className="text-stone-900">{loan.termDays} days</strong></p>
        {loan.kind === "fee-to-savings" && (
          <p className="sm:col-span-2 text-orange-700">
            This loan&rsquo;s fee (${loan.feeUsd}) was deposited into your Setu savings balance
            instead of being pure cost. See <a href="/savings" className="underline">Savings</a>.
          </p>
        )}
      </div>

      <div>
        <h2 className="font-medium mb-2 text-stone-800">Repayment schedule</h2>
        <ul className="flex flex-col gap-2">
          {loan.installments.map((inst) => (
            <li
              key={inst.index}
              className="card flex items-center justify-between px-4 py-2.5 text-sm text-stone-700"
            >
              <span>
                Installment {inst.index} &middot; due day {inst.dueInDays} &middot; ${inst.amountUsd}
              </span>
              {inst.paid ? (
                <span className="text-teal-700 font-medium">Paid</span>
              ) : (
                <button onClick={() => payInstallment(inst.index)} className="btn-secondary px-3 py-1 text-xs">
                  Simulate payment
                </button>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default function LoanDetailPage() {
  return (
    <RequireAuth>
      <LoanDetailInner />
    </RequireAuth>
  );
}
