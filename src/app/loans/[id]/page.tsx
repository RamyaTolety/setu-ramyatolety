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

  if (loading) return <p className="px-4 py-10 text-center text-neutral-500">Loading…</p>;
  if (!loan) return <p className="px-4 py-10 text-center text-neutral-500">Loan not found.</p>;

  const kindLabel = loan.kind === "fee-to-savings" ? "Fee → savings loan" : "Emergency loan";

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">{kindLabel}</h1>
        <p className="text-sm text-neutral-500">
          Requested {new Date(loan.createdAt).toLocaleDateString()} · status:{" "}
          <strong>{loan.status}</strong>
        </p>
      </div>

      <div className="rounded-lg border border-neutral-200 bg-white p-5 grid sm:grid-cols-2 gap-3 text-sm">
        <p>Principal: <strong>${loan.principalUsd}</strong></p>
        <p>Fee ({loan.feeRatePct}%): <strong>${loan.feeUsd}</strong></p>
        <p>Total to repay: <strong>${loan.totalRepayUsd}</strong></p>
        <p>Term: <strong>{loan.termDays} days</strong></p>
        {loan.kind === "fee-to-savings" && (
          <p className="sm:col-span-2 text-teal-700">
            This loan&rsquo;s fee (${loan.feeUsd}) was deposited into your Setu savings balance
            instead of being pure cost. See <a href="/savings" className="underline">Savings</a>.
          </p>
        )}
      </div>

      <div>
        <h2 className="font-medium mb-2">Repayment schedule</h2>
        <ul className="flex flex-col gap-2">
          {loan.installments.map((inst) => (
            <li
              key={inst.index}
              className="flex items-center justify-between rounded-md border border-neutral-200 bg-white px-4 py-2 text-sm"
            >
              <span>
                Installment {inst.index} · due day {inst.dueInDays} · ${inst.amountUsd}
              </span>
              {inst.paid ? (
                <span className="text-teal-700 font-medium">Paid</span>
              ) : (
                <button
                  onClick={() => payInstallment(inst.index)}
                  className="rounded-md border border-neutral-300 px-3 py-1 hover:bg-neutral-100"
                >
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
