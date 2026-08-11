"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import RequireAuth from "@/components/RequireAuth";
import { InsuranceIcon, LoanIcon, SavingsIcon, StipendIcon } from "@/components/ProductIcons";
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

  if (loading) return <p className="px-4 py-10 text-center text-stone-500">Loading…</p>;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-semibold text-stone-900">Your dashboard</h1>
        <p className="text-sm text-stone-500">Signed in as {user?.email}</p>
      </div>

      {dailyIncome == null ? (
        <form onSubmit={saveIncome} className="card border-teal-200 bg-teal-50/60 p-5">
          <p className="text-sm text-teal-900 mb-3">
            Set a daily income so loan and insurance sizing can be scaled to it. This stays a
            self-reported estimate, not verified income.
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
              className="field-input mt-0 w-40"
            />
            <button type="submit" className="btn-primary">
              Save ($/day)
            </button>
          </div>
        </form>
      ) : (
        <p className="text-sm text-stone-500">
          Stated daily income: <strong className="text-stone-800">${dailyIncome}/day</strong>
        </p>
      )}

      <div className="grid sm:grid-cols-4 gap-4">
        <SummaryCard label="Active loans" value={String(activeLoans.length)} href="/loans" Icon={LoanIcon} tint="bg-teal-100 text-teal-700" />
        <SummaryCard label="Insurance policies" value={String(policies.length)} href="/insurance" Icon={InsuranceIcon} tint="bg-indigo-100 text-indigo-700" />
        <SummaryCard label="Setu savings balance" value={`$${savingsBalance}`} href="/savings" Icon={SavingsIcon} tint="bg-orange-100 text-orange-700" />
        <SummaryCard label="Stipend plans" value={String(activePlans)} href="/stipend" Icon={StipendIcon} tint="bg-amber-100 text-amber-700" />
      </div>

      <div className="grid sm:grid-cols-2 gap-5">
        <ActionCard
          title="Request an emergency loan"
          desc="Small, sized to your daily income, low flat fee."
          href="/loans/new"
          Icon={LoanIcon}
          tint="bg-teal-50 border-teal-200/80 hover:border-teal-300"
          iconTint="bg-teal-100 text-teal-700"
        />
        <ActionCard
          title="Get an insurance quote"
          desc="Cover a sick animal or a run of lost work hours."
          href="/insurance/new"
          Icon={InsuranceIcon}
          tint="bg-indigo-50 border-indigo-200/80 hover:border-indigo-300"
          iconTint="bg-indigo-100 text-indigo-700"
        />
        <ActionCard
          title="Take a fee to savings loan"
          desc="A higher fee, but it lands in your own savings."
          href="/savings/new"
          Icon={SavingsIcon}
          tint="bg-orange-50 border-orange-200/80 hover:border-orange-300"
          iconTint="bg-orange-100 text-orange-700"
        />
        <ActionCard
          title="Convert a lump sum to a stipend"
          desc="Smooth a harvest payout into monthly income."
          href="/stipend/new"
          Icon={StipendIcon}
          tint="bg-amber-50 border-amber-200/80 hover:border-amber-300"
          iconTint="bg-amber-100 text-amber-700"
        />
      </div>
    </div>
  );
}

function SummaryCard({
  label,
  value,
  href,
  Icon,
  tint,
}: {
  label: string;
  value: string;
  href: string;
  Icon: (props: { className?: string }) => React.JSX.Element;
  tint: string;
}) {
  return (
    <Link href={href} className="card-interactive flex flex-col gap-2 p-4">
      <span className={`flex h-8 w-8 items-center justify-center rounded-md ${tint}`}>
        <Icon className="h-4 w-4" />
      </span>
      <p className="text-xs text-stone-500">{label}</p>
      <p className="text-xl font-semibold text-stone-900">{value}</p>
    </Link>
  );
}

function ActionCard({
  title,
  desc,
  href,
  Icon,
  tint,
  iconTint,
}: {
  title: string;
  desc: string;
  href: string;
  Icon: (props: { className?: string }) => React.JSX.Element;
  tint: string;
  iconTint: string;
}) {
  return (
    <Link href={href} className={`card-interactive flex flex-col gap-3 p-5 ${tint}`}>
      <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${iconTint}`}>
        <Icon className="h-4 w-4" />
      </span>
      <h3 className="font-medium text-stone-900">{title}</h3>
      <p className="text-sm text-stone-600">{desc}</p>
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
