"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import RequireAuth from "@/components/RequireAuth";
import { useAuth } from "@/lib/auth-context";
import {
  ensureUserProfile,
  listLoans,
  listPolicies,
  listSavingsEntries,
  listStipendPlans,
  setDailyIncome,
} from "@/lib/firestore";
import type { InsurancePolicy, Loan, SavingsEntry, StipendPlan } from "@/lib/types";
import { round2 } from "@/lib/calculations";

function DashboardInner() {
  const { user } = useAuth();
  const [dailyIncome, setDailyIncomeState] = useState<number | null>(null);
  const [incomeInput, setIncomeInput] = useState("");
  const [loans, setLoans] = useState<Loan[]>([]);
  const [policies, setPolicies] = useState<InsurancePolicy[]>([]);
  const [savings, setSavings] = useState<SavingsEntry[]>([]);
  const [plans, setPlans] = useState<StipendPlan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const profile = await ensureUserProfile(user.uid, user.email);
      setDailyIncomeState(profile.dailyIncomeUsd);
      const [l, p, s, sp] = await Promise.all([
        listLoans(user.uid),
        listPolicies(user.uid),
        listSavingsEntries(user.uid),
        listStipendPlans(user.uid),
      ]);
      setLoans(l);
      setPolicies(p);
      setSavings(s);
      setPlans(sp);
      setLoading(false);
    })();
  }, [user]);

  async function saveIncome(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    const val = round2(Number(incomeInput));
    if (!val || val <= 0) return;
    await setDailyIncome(user.uid, val);
    setDailyIncomeState(val);
  }

  const savingsBalance = round2(savings.reduce((sum, s) => sum + s.amountUsd, 0));
  const activeLoans = loans.filter((l) => l.status === "active");
  const activePlans = plans.length;

  if (loading) return <p className="px-4 py-10 text-center text-neutral-500">Loading…</p>;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-semibold">Your dashboard</h1>
        <p className="text-sm text-neutral-500">Signed in as {user?.email}</p>
      </div>

      {dailyIncome == null ? (
        <form onSubmit={saveIncome} className="rounded-lg border border-teal-300 bg-teal-50 p-5">
          <p className="text-sm text-teal-900 mb-3">
            Set a daily income so loan and insurance sizing can be scaled to it. This stays a
            self-reported estimate — not verified income.
          </p>
          <div className="flex gap-2">
            <input
              type="number"
              min={0.1}
              step={0.1}
              required
              placeholder="e.g. 2.50"
              value={incomeInput}
              onChange={(e) => setIncomeInput(e.target.value)}
              className="w-40 rounded-md border border-neutral-300 px-3 py-2"
            />
            <button
              type="submit"
              className="rounded-md bg-teal-700 text-white px-4 py-2 font-medium hover:bg-teal-800"
            >
              Save ($/day)
            </button>
          </div>
        </form>
      ) : (
        <p className="text-sm text-neutral-500">
          Stated daily income: <strong>${dailyIncome}/day</strong>
        </p>
      )}

      <div className="grid sm:grid-cols-4 gap-4">
        <SummaryCard label="Active loans" value={String(activeLoans.length)} href="/loans" />
        <SummaryCard label="Insurance policies" value={String(policies.length)} href="/insurance" />
        <SummaryCard label="Setu savings balance" value={`$${savingsBalance}`} href="/savings" />
        <SummaryCard label="Stipend plans" value={String(activePlans)} href="/stipend" />
      </div>

      <div className="grid sm:grid-cols-2 gap-5">
        <ActionCard
          title="Request an emergency loan"
          desc="Small, sized to your daily income, low flat fee."
          href="/loans/new"
        />
        <ActionCard
          title="Get an insurance quote"
          desc="Cover a sick animal or a run of lost work hours."
          href="/insurance/new"
        />
        <ActionCard
          title="Take a fee → savings loan"
          desc="A higher fee, but it lands in your own savings."
          href="/savings/new"
        />
        <ActionCard
          title="Convert a lump sum to a stipend"
          desc="Smooth a harvest payout into monthly income."
          href="/stipend/new"
        />
      </div>
    </div>
  );
}

function SummaryCard({ label, value, href }: { label: string; value: string; href: string }) {
  return (
    <Link href={href} className="rounded-lg border border-neutral-200 bg-white p-4 hover:border-teal-400">
      <p className="text-xs text-neutral-500">{label}</p>
      <p className="mt-1 text-xl font-semibold text-neutral-900">{value}</p>
    </Link>
  );
}

function ActionCard({ title, desc, href }: { title: string; desc: string; href: string }) {
  return (
    <Link
      href={href}
      className="rounded-lg border border-neutral-200 bg-white p-5 hover:border-teal-400 hover:shadow-sm transition"
    >
      <h3 className="font-medium text-neutral-900">{title}</h3>
      <p className="mt-1 text-sm text-neutral-600">{desc}</p>
    </Link>
  );
}

export default function DashboardPage() {
  return (
    <RequireAuth>
      <DashboardInner />
    </RequireAuth>
  );
}
