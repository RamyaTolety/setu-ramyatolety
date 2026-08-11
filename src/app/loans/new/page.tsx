"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import RequireAuth from "@/components/RequireAuth";
import { useAuth } from "@/lib/auth-context";
import { computeEmergencyLoan, suggestedEmergencyLoanCap } from "@/lib/calculations";
import { createLoan, ensureUserProfile } from "@/lib/firestore";

function NewLoanInner() {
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
  const preview = computeEmergencyLoan(dailyIncome, principal, termDays);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSubmitting(true);
    const { feeUsd, totalRepayUsd, installments, feeRatePct } = computeEmergencyLoan(
      dailyIncome,
      principal,
      termDays,
    );
    const id = await createLoan(user.uid, {
      uid: user.uid,
      kind: "emergency",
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
    router.push(`/loans/${id}`);
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-10 flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Request an emergency loan</h1>
      <p className="text-sm text-neutral-600">
        Loans are capped at roughly 10× your stated daily income, up to $10, so an approval is
        never bigger than a household can plausibly repay in a month.
      </p>

      <form onSubmit={submit} className="flex flex-col gap-4">
        <label className="text-sm">
          Daily income ($)
          <input
            type="number"
            min={0.1}
            step={0.1}
            value={dailyIncome}
            onChange={(e) => {
              const v = Number(e.target.value);
              setDailyIncome(v);
              setPrincipal(suggestedEmergencyLoanCap(v));
            }}
            className="mt-1 w-full rounded-md border border-neutral-300 px-3 py-2"
          />
        </label>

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
          <p>Flat fee ({preview.feeRatePct}%): ${preview.feeUsd}</p>
          <p className="font-medium mt-1">Total to repay: ${preview.totalRepayUsd}</p>
          <p className="mt-2 text-xs text-neutral-500">
            {preview.installments.length} installments of about $
            {preview.installments[0]?.amountUsd ?? 0} every ~
            {Math.round(termDays / preview.installments.length)} days.
          </p>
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

export default function NewLoanPage() {
  return (
    <RequireAuth>
      <NewLoanInner />
    </RequireAuth>
  );
}
