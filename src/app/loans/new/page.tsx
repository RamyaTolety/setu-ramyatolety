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
      <h1 className="text-2xl font-semibold text-stone-900">Request an emergency loan</h1>
      <p className="text-sm text-stone-600 leading-relaxed">
        Loans are capped at roughly 10&times; your stated daily income, up to $10, so an approval is
        never bigger than a household can plausibly repay in a month.
      </p>

      <form onSubmit={submit} className="flex flex-col gap-4">
        <label className="field-label">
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
            className="field-input"
          />
        </label>

        <label className="field-label">
          Loan amount ($, cap ${cap})
          <input
            type="number"
            min={1}
            max={cap}
            step={0.5}
            value={principal}
            onChange={(e) => setPrincipal(Math.min(cap, Number(e.target.value)))}
            className="field-input"
          />
        </label>

        <label className="field-label">
          Term
          <select
            value={termDays}
            onChange={(e) => setTermDays(Number(e.target.value))}
            className="field-input"
          >
            <option value={14}>2 weeks</option>
            <option value={30}>1 month</option>
            <option value={45}>6 weeks</option>
          </select>
        </label>

        <div className="card border-teal-200 bg-teal-50/60 p-4 text-sm">
          <p className="text-stone-700">Flat fee ({preview.feeRatePct}%): ${preview.feeUsd}</p>
          <p className="font-medium mt-1 text-stone-900">Total to repay: ${preview.totalRepayUsd}</p>
          <p className="mt-2 text-xs text-stone-500">
            {preview.installments.length} installments of about $
            {preview.installments[0]?.amountUsd ?? 0} every ~
            {Math.round(termDays / preview.installments.length)} days.
          </p>
        </div>

        <button type="submit" disabled={submitting || principal <= 0} className="btn-primary">
          {submitting ? "Requesting…" : "Simulate approval and request"}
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
