"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import RequireAuth from "@/components/RequireAuth";
import { useAuth } from "@/lib/auth-context";
import { computeStipendSchedule } from "@/lib/calculations";
import { createStipendPlan } from "@/lib/firestore";

function NewStipendInner() {
  const { user } = useAuth();
  const router = useRouter();
  const [lumpSum, setLumpSum] = useState(200);
  const [months, setMonths] = useState(6);
  const [submitting, setSubmitting] = useState(false);

  const preview = computeStipendSchedule(lumpSum, months);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSubmitting(true);
    const { holdingBonusPct, monthlyAmountUsd, schedule } = computeStipendSchedule(lumpSum, months);
    const id = await createStipendPlan(user.uid, {
      uid: user.uid,
      lumpSumUsd: lumpSum,
      months,
      holdingBonusPct,
      monthlyAmountUsd,
      schedule,
      createdAt: new Date().toISOString(),
    });
    router.push(`/stipend/${id}`);
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-10 flex flex-col gap-6">
      <h1 className="text-2xl font-semibold text-stone-900">Convert a lump sum to a stipend</h1>
      <p className="text-sm text-stone-600 leading-relaxed">
        Enter a one-time payout (e.g. a harvest sale) and how many months you want it smoothed
        over. A small illustrative holding bonus rewards spreading it out instead of spending it
        all at once.
      </p>

      <form onSubmit={submit} className="flex flex-col gap-4">
        <label className="field-label">
          Lump sum ($)
          <input
            type="number"
            min={10}
            step={5}
            value={lumpSum}
            onChange={(e) => setLumpSum(Number(e.target.value))}
            className="field-input"
          />
        </label>

        <label className="field-label">
          Months to spread over
          <input
            type="number"
            min={2}
            max={12}
            value={months}
            onChange={(e) => setMonths(Number(e.target.value))}
            className="field-input"
          />
        </label>

        <div className="card border-amber-200 bg-amber-50/60 p-4 text-sm text-stone-700">
          <p>Holding bonus ({preview.holdingBonusPct}%) included</p>
          <p className="font-medium mt-1 text-stone-900">Monthly stipend: ${preview.monthlyAmountUsd}</p>
          <p className="text-xs text-stone-500 mt-1">Total paid out: ${preview.totalPayoutUsd}</p>
        </div>

        <button type="submit" disabled={submitting} className="btn-primary">
          {submitting ? "Activating…" : "Activate plan"}
        </button>
      </form>
    </div>
  );
}

export default function NewStipendPage() {
  return (
    <RequireAuth>
      <NewStipendInner />
    </RequireAuth>
  );
}
