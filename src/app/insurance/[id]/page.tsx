"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import RequireAuth from "@/components/RequireAuth";
import { useAuth } from "@/lib/auth-context";
import { computeClaimPayout } from "@/lib/calculations";
import { fileClaim, getPolicy } from "@/lib/firestore";
import type { InsurancePolicy } from "@/lib/types";

function PolicyDetailInner() {
  const { user } = useAuth();
  const params = useParams<{ id: string }>();
  const [policy, setPolicy] = useState<InsurancePolicy | null>(null);
  const [loading, setLoading] = useState(true);
  const [description, setDescription] = useState("");
  const [daysAffected, setDaysAffected] = useState(1);
  const [filing, setFiling] = useState(false);

  useEffect(() => {
    if (!user) return;
    getPolicy(user.uid, params.id).then((p) => {
      setPolicy(p);
      setLoading(false);
    });
  }, [user, params.id]);

  async function submitClaim(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !policy) return;
    setFiling(true);
    const payoutUsd = computeClaimPayout(
      policy.shockType,
      policy.coverageUsd,
      // approximate income back out of work-hours coverage sizing (coverageUsd = income*10)
      policy.shockType === "work-hours" ? policy.coverageUsd / 10 : 0,
      daysAffected,
    );
    const claim = {
      id: crypto.randomUUID(),
      filedAt: new Date().toISOString(),
      description,
      payoutUsd,
      status: "simulated-approved" as const,
    };
    const claims = await fileClaim(user.uid, policy, claim);
    setPolicy({ ...policy, claims });
    setDescription("");
    setFiling(false);
  }

  if (loading) return <p className="px-4 py-10 text-center text-stone-500">Loading…</p>;
  if (!policy) return <p className="px-4 py-10 text-center text-stone-500">Policy not found.</p>;

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold capitalize text-stone-900">{policy.shockType.replace("-", " ")} cover</h1>
        <p className="text-sm text-stone-500">
          Purchased {new Date(policy.purchasedAt).toLocaleDateString()}
        </p>
      </div>

      <div className="card grid sm:grid-cols-2 gap-2 p-5 text-sm text-stone-700">
        <p>Coverage: <strong className="text-stone-900">${policy.coverageUsd}</strong></p>
        <p>Premium: <strong className="text-stone-900">${policy.premiumUsd}/month</strong></p>
      </div>

      <div>
        <h2 className="font-medium mb-2 text-stone-800">File a claim</h2>
        <form onSubmit={submitClaim} className="card flex flex-col gap-3 p-4">
          <label className="field-label">
            What happened?
            <input
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. goat fell sick, vet confirmed"
              className="field-input"
            />
          </label>
          {policy.shockType === "work-hours" && (
            <label className="field-label">
              Days of work lost
              <input
                type="number"
                min={1}
                max={10}
                value={daysAffected}
                onChange={(e) => setDaysAffected(Number(e.target.value))}
                className="field-input w-32"
              />
            </label>
          )}
          <button type="submit" disabled={filing} className="btn-primary self-start px-4 py-2 text-sm">
            {filing ? "Filing…" : "Simulate claim and payout"}
          </button>
        </form>
      </div>

      <div>
        <h2 className="font-medium mb-2 text-stone-800">Claims</h2>
        {policy.claims.length === 0 ? (
          <p className="text-sm text-stone-500">No claims filed.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {policy.claims.map((c) => (
              <li key={c.id} className="card px-4 py-2.5 text-sm text-stone-700">
                <p>{c.description}</p>
                <p className="text-xs text-stone-500">
                  {new Date(c.filedAt).toLocaleDateString()} &middot; simulated payout: ${c.payoutUsd}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default function PolicyDetailPage() {
  return (
    <RequireAuth>
      <PolicyDetailInner />
    </RequireAuth>
  );
}
