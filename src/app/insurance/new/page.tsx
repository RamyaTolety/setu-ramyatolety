"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import RequireAuth from "@/components/RequireAuth";
import { useAuth } from "@/lib/auth-context";
import { computeInsuranceQuote } from "@/lib/calculations";
import { createPolicy, ensureUserProfile } from "@/lib/firestore";
import type { ShockType } from "@/lib/types";

function NewPolicyInner() {
  const { user } = useAuth();
  const router = useRouter();
  const [shockType, setShockType] = useState<ShockType>("livestock");
  const [dailyIncome, setDailyIncome] = useState(2);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!user) return;
    ensureUserProfile(user.uid, user.email).then((p) => setDailyIncome(p.dailyIncomeUsd ?? 2));
  }, [user]);

  const quote = computeInsuranceQuote(shockType, dailyIncome);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSubmitting(true);
    const id = await createPolicy(user.uid, {
      uid: user.uid,
      shockType,
      coverageUsd: quote.coverageUsd,
      premiumUsd: quote.premiumUsd,
      premiumPeriod: "month",
      purchasedAt: new Date().toISOString(),
      claims: [],
    });
    router.push(`/insurance/${id}`);
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-10 flex flex-col gap-6">
      <h1 className="text-2xl font-semibold text-stone-900">Get an insurance quote</h1>

      <form onSubmit={submit} className="flex flex-col gap-4">
        <fieldset className="flex flex-col gap-2 text-sm">
          <legend className="mb-1 field-label">Shock type</legend>
          <label className="flex items-center gap-2 rounded-lg border border-stone-200 bg-white px-3 py-2 has-[:checked]:border-indigo-400 has-[:checked]:bg-indigo-50">
            <input
              type="radio"
              checked={shockType === "livestock"}
              onChange={() => setShockType("livestock")}
            />
            Livestock, sick or lost milking animal
          </label>
          <label className="flex items-center gap-2 rounded-lg border border-stone-200 bg-white px-3 py-2 has-[:checked]:border-indigo-400 has-[:checked]:bg-indigo-50">
            <input
              type="radio"
              checked={shockType === "work-hours"}
              onChange={() => setShockType("work-hours")}
            />
            Work hours, illness, rain-out days, market closure
          </label>
        </fieldset>

        {shockType === "work-hours" && (
          <label className="field-label">
            Daily income ($, sets your coverage size)
            <input
              type="number"
              min={0.1}
              step={0.1}
              value={dailyIncome}
              onChange={(e) => setDailyIncome(Number(e.target.value))}
              className="field-input"
            />
          </label>
        )}

        <div className="card border-indigo-200 bg-indigo-50/60 p-4 text-sm text-stone-700">
          <p>Coverage: <strong className="text-stone-900">${quote.coverageUsd}</strong></p>
          <p>Premium: <strong className="text-stone-900">${quote.premiumUsd}/month</strong></p>
        </div>

        <button type="submit" disabled={submitting} className="btn-primary">
          {submitting ? "Purchasing…" : "Simulate purchase"}
        </button>
      </form>
    </div>
  );
}

export default function NewPolicyPage() {
  return (
    <RequireAuth>
      <NewPolicyInner />
    </RequireAuth>
  );
}
