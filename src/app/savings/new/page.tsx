"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import RequireAuth from "@/components/RequireAuth";
import { useAuth } from "@/lib/auth-context";
import { computeFeeToSavingsLoan, suggestedEmergencyLoanCap } from "@/lib/calculations";
import { createLoan, createSavingsEntry, ensureUserProfile } from "@/lib/firestore";

function NewFeeLoanInner() {
  const { user } = useAuth();
  const router = useRouter();
  const [dailyIncome, setDailyIncome] = useState(2);
  const [principal, setPrincipal] = useState(0);
  const [termDays, setTermDays] = useState(30);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!user) return;
    ensureUserProfile(user.uid, user.email).then((p) => {
      const income = p.dailyIncomeUsd ?? 2;
      setDailyIncome(income);
      setPrincipal(suggestedEmergencyLoanCap(income));
    });
  }, [user]);

  const cap = suggestedEmergencyLoanCap(dailyIncome);
  const preview = computeFeeToSavingsLoan(principal, termDays);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSubmitting(true);
    const { feeUsd, totalRepayUsd, installments, feeRatePct } = computeFeeToSavingsLoan(principal, termDays);
    const loanId = await createLoan(user.uid, {
      uid: user.uid,
      kind: "fee-to-savings",
      dailyIncomeUsd: dailyIncome,
      principalUsd: principal,
      termDays,
      feeRatePct,
      feeUsd,
      totalRepayUsd,
      installments,
      status: "active",
      createdAt: new Date().toISOString(),
    });
    await createSavingsEntry(user.uid, {
      uid: user.uid,
      loanId,
      amountUsd: feeUsd,
      createdAt: new Date().toISOString(),
      note: `Fee from $${principal} loan deposited to savings`,
    });
    router.push(`/loans/${loanId}`);
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-10 flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Take a fee → savings loan</h1>
      <p className="text-sm text-neutral-600">
        Same loan sizing as the standard emergency loan, but the fee rate is higher — and that
        entire fee becomes a savings deposit under your name the moment the loan is issued.
      </p>

      <form onSubmit={submit} className="flex flex-col gap-4">
        <label className="text-sm">
          Loan amount ($, cap ${cap})
          <input
            type="number"
            min={1}
            max={cap}
            step={0.5}
            value={principal}
            onChange={(e) => setPrincipal(Math.min(cap, Number(e.target.value)))}
            className="mt-1 w-full rounded-md border border-neutral-300 px-3 py-2"
          />
        </label>

        <label className="text-sm">
          Term
          <select
            value={termDays}
            onChange={(e) => setTermDays(Number(e.target.value))}
            className="mt-1 w-full rounded-md border border-neutral-300 px-3 py-2"
          >
            <option value={14}>2 weeks</option>
            <option value={30}>1 month</option>
            <option value={45}>6 weeks</option>
          </select>
        </label>

        <div className="rounded-lg border border-neutral-200 bg-white p-4 text-sm">
          <p>Fee ({preview.feeRatePct}%): <strong>${preview.feeUsd}</strong> → deposited to your savings</p>
          <p className="mt-1">Total to repay: ${preview.totalRepayUsd}</p>
        </div>

        <button
          type="submit"
          disabled={submitting || principal <= 0}
          className="rounded-md bg-teal-700 text-white px-4 py-2 font-medium hover:bg-teal-800 disabled:opacity-60"
        >
          {submitting ? "Requesting…" : "Simulate approval & request"}
        </button>
      </form>
    </div>
  );
}

export default function NewFeeLoanPage() {
  return (
    <RequireAuth>
      <NewFeeLoanInner />
    </RequireAuth>
  );
}
