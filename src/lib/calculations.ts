// Pure, dependency-free mock calculations for Setu's four product lines.
// These are ILLUSTRATIVE pilot numbers, not actuarial or regulatory pricing.
// No real interest, premium, or payout ever moves real money.

import type { RepaymentInstallment, ShockType, StipendMonth } from "./types";

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

// --- Product 1: small emergency loan --------------------------------------

const EMERGENCY_FEE_RATE_PCT = 3; // flat, one-time, over the whole term
const EMERGENCY_MIN_LOAN_USD = 2;
const EMERGENCY_MAX_LOAN_USD = 10;

export function suggestedEmergencyLoanCap(dailyIncomeUsd: number): number {
  const raw = dailyIncomeUsd * 10;
  return round2(Math.min(EMERGENCY_MAX_LOAN_USD, Math.max(EMERGENCY_MIN_LOAN_USD, raw)));
}

export function buildInstallmentSchedule(
  totalRepayUsd: number,
  termDays: number,
  installmentCount: number,
): RepaymentInstallment[] {
  const each = round2(totalRepayUsd / installmentCount);
  const stepDays = Math.round(termDays / installmentCount);
  const installments: RepaymentInstallment[] = [];
  let allocated = 0;
  for (let i = 1; i <= installmentCount; i++) {
    const isLast = i === installmentCount;
    const amount = isLast ? round2(totalRepayUsd - allocated) : each;
    allocated += amount;
    installments.push({
      index: i,
      dueInDays: Math.min(termDays, stepDays * i),
      amountUsd: amount,
      paid: false,
    });
  }
  return installments;
}

export function computeEmergencyLoan(
  dailyIncomeUsd: number,
  principalUsd: number,
  termDays: number,
  feeRatePct: number = EMERGENCY_FEE_RATE_PCT,
) {
  const feeUsd = round2(principalUsd * (feeRatePct / 100));
  const totalRepayUsd = round2(principalUsd + feeUsd);
  const installmentCount = Math.max(1, Math.min(6, Math.round(termDays / 7)));
  const installments = buildInstallmentSchedule(totalRepayUsd, termDays, installmentCount);
  return { feeUsd, totalRepayUsd, installments, feeRatePct };
}

// --- Product 3: fee-funded loan (higher fee, fee -> savings) -------------

const FEE_TO_SAVINGS_RATE_PCT = 8; // higher than the standard product,
// but the entire fee is redirected into the borrower's own savings entry
// rather than being pure cost, per Setu's core thesis.

export function computeFeeToSavingsLoan(principalUsd: number, termDays: number) {
  return computeEmergencyLoan(principalUsd > 0 ? principalUsd : 0, principalUsd, termDays, FEE_TO_SAVINGS_RATE_PCT);
}

export { FEE_TO_SAVINGS_RATE_PCT, EMERGENCY_FEE_RATE_PCT };

// --- Product 2: shock micro-insurance -------------------------------------

export function computeInsuranceQuote(shockType: ShockType, dailyIncomeUsd: number) {
  if (shockType === "livestock") {
    const coverageUsd = 50; // flat mock coverage for a milking animal
    const premiumUsd = round2(coverageUsd * 0.02); // 2%/month
    return { coverageUsd, premiumUsd };
  }
  // work-hours shock: cover up to 10 lost workdays at stated daily income
  const coverageUsd = round2(Math.max(5, dailyIncomeUsd * 10));
  const premiumUsd = round2(Math.max(0.2, coverageUsd * 0.05)); // 5%/month
  return { coverageUsd, premiumUsd };
}

export function computeClaimPayout(
  shockType: ShockType,
  coverageUsd: number,
  dailyIncomeUsd: number,
  daysAffected: number,
) {
  if (shockType === "livestock") {
    return round2(coverageUsd); // full flat payout on a qualifying event
  }
  const claimed = round2(Math.min(coverageUsd, dailyIncomeUsd * Math.max(1, daysAffected)));
  return claimed;
}

// --- Product 4: lump-sum -> monthly stipend -------------------------------

const STIPEND_HOLDING_BONUS_PCT = 1; // small illustrative top-up for using
// the smoothing product instead of spending the lump sum immediately.

export function computeStipendSchedule(lumpSumUsd: number, months: number) {
  const holdingBonusPct = STIPEND_HOLDING_BONUS_PCT;
  const totalPayoutUsd = round2(lumpSumUsd * (1 + holdingBonusPct / 100));
  const each = round2(totalPayoutUsd / months);
  const schedule: StipendMonth[] = [];
  let allocated = 0;
  const now = new Date();
  for (let i = 1; i <= months; i++) {
    const isLast = i === months;
    const amount = isLast ? round2(totalPayoutUsd - allocated) : each;
    allocated += amount;
    const monthDate = new Date(now.getFullYear(), now.getMonth() + i, 1);
    schedule.push({
      index: i,
      monthLabel: monthDate.toLocaleDateString("en-US", { month: "short", year: "numeric" }),
      amountUsd: amount,
      received: false,
    });
  }
  return { holdingBonusPct, monthlyAmountUsd: each, schedule, totalPayoutUsd };
}
