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

  if (loading) return <p className="px-4 py-10 text-center text-neutral-500">Loading…</p>;
  if (!policy) return <p className="px-4 py-10 text-center text-neutral-500">Policy not found.</p>;

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold capitalize">{policy.shockType.replace("-", " ")} cover</h1>
        <p className="text-sm text-neutral-500">
          Purchased {new Date(policy.purchasedAt).toLocaleDateString()}
        </p>
      </div>

      <div className="rounded-lg border border-neutral-200 bg-white p-5 text-sm grid sm:grid-cols-2 gap-2">
        <p>Coverage: <strong>${policy.coverageUsd}</strong></p>
        <p>Premium: <strong>${policy.premiumUsd}/month</strong></p>
      </div>

      <div>
        <h2 className="font-medium mb-2">File a claim</h2>
        <form onSubmit={submitClaim} className="flex flex-col gap-3 rounded-lg border border-neutral-200 bg-white p-4">
          <label className="text-sm">
            What happened?
            <input
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. goat fell sick, vet confirmed"
              className="mt-1 w-full rounded-md border border-neutral-300 px-3 py-2"
            />
          </label>
          {policy.shockType === "work-hours" && (
            <label className="text-sm">
              Days of work lost
              <input
                type="number"
                min={1}
                max={10}
                value={daysAffected}
                onChange={(e) => setDaysAffected(Number(e.target.value))}
                className="mt-1 w-32 rounded-md border border-neutral-300 px-3 py-2"
              />
            </label>
          )}
          <button
            type="submit"
            disabled={filing}
            className="self-start rounded-md bg-teal-700 text-white px-4 py-2 text-sm font-medium hover:bg-teal-800 disabled:opacity-60"
          >
            {filing ? "Filing…" : "Simulate claim & payout"}
          </button>
        </form>
      </div>

      <div>
        <h2 className="font-medium mb-2">Claims</h2>
        {policy.claims.length === 0 ? (
          <p className="text-sm text-neutral-500">No claims filed.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {policy.claims.map((c) => (
              <li key={c.id} className="rounded-md border border-neutral-200 bg-white px-4 py-2 text-sm">
                <p>{c.description}</p>
                <p className="text-xs text-neutral-500">
                  {new Date(c.filedAt).toLocaleDateString()} · simulated payout: ${c.payoutUsd}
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
