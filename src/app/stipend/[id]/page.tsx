"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import RequireAuth from "@/components/RequireAuth";
import { useAuth } from "@/lib/auth-context";
import { getStipendPlan, markStipendMonthReceived } from "@/lib/firestore";
import type { StipendPlan } from "@/lib/types";

function StipendDetailInner() {
  const { user } = useAuth();
  const params = useParams<{ id: string }>();
  const [plan, setPlan] = useState<StipendPlan | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    getStipendPlan(user.uid, params.id).then((p) => {
      setPlan(p);
      setLoading(false);
    });
  }, [user, params.id]);

  async function markReceived(index: number) {
    if (!user || !plan) return;
    const schedule = await markStipendMonthReceived(user.uid, plan, index);
    setPlan({ ...plan, schedule });
  }

  if (loading) return <p className="px-4 py-10 text-center text-neutral-500">Loading…</p>;
  if (!plan) return <p className="px-4 py-10 text-center text-neutral-500">Plan not found.</p>;

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">${plan.lumpSumUsd} → monthly stipend</h1>
        <p className="text-sm text-neutral-500">
          Activated {new Date(plan.createdAt).toLocaleDateString()}
        </p>
      </div>

      <div className="rounded-lg border border-neutral-200 bg-white p-5 text-sm grid sm:grid-cols-2 gap-2">
        <p>Monthly amount: <strong>${plan.monthlyAmountUsd}</strong></p>
        <p>Months: <strong>{plan.months}</strong></p>
      </div>

      <div>
        <h2 className="font-medium mb-2">Schedule</h2>
        <ul className="flex flex-col gap-2">
          {plan.schedule.map((m) => (
            <li
              key={m.index}
              className="flex items-center justify-between rounded-md border border-neutral-200 bg-white px-4 py-2 text-sm"
            >
              <span>{m.monthLabel} · ${m.amountUsd}</span>
              {m.received ? (
                <span className="text-teal-700 font-medium">Received</span>
              ) : (
                <button
                  onClick={() => markReceived(m.index)}
                  className="rounded-md border border-neutral-300 px-3 py-1 hover:bg-neutral-100"
                >
                  Simulate disbursement
                </button>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default function StipendDetailPage() {
  return (
    <RequireAuth>
      <StipendDetailInner />
    </RequireAuth>
  );
}
