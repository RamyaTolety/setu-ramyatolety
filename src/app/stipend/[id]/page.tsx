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

  if (loading) return <p className="px-4 py-10 text-center text-stone-500">Loading…</p>;
  if (!plan) return <p className="px-4 py-10 text-center text-stone-500">Plan not found.</p>;

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-stone-900">${plan.lumpSumUsd} to monthly stipend</h1>
        <p className="text-sm text-stone-500">
          Activated {new Date(plan.createdAt).toLocaleDateString()}
        </p>
      </div>

      <div className="card grid sm:grid-cols-2 gap-2 p-5 text-sm text-stone-700">
        <p>Monthly amount: <strong className="text-stone-900">${plan.monthlyAmountUsd}</strong></p>
        <p>Months: <strong className="text-stone-900">{plan.months}</strong></p>
      </div>

      <div>
        <h2 className="font-medium mb-2 text-stone-800">Schedule</h2>
        <ul className="flex flex-col gap-2">
          {plan.schedule.map((m) => (
            <li
              key={m.index}
              className="card flex items-center justify-between px-4 py-2.5 text-sm text-stone-700"
            >
              <span>{m.monthLabel} &middot; ${m.amountUsd}</span>
              {m.received ? (
                <span className="text-teal-700 font-medium">Received</span>
              ) : (
                <button onClick={() => markReceived(m.index)} className="btn-secondary px-3 py-1 text-xs">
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
