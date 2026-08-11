// Shared domain types for Setu's four simulated product lines.
// Nothing here moves real money — every amount is a mock calculation
// persisted to Firestore for demo/pilot purposes only.

export type UserProfile = {
  uid: string;
  email: string | null;
  dailyIncomeUsd: number | null;
  createdAt: string;
};

// --- Product 1: small emergency loan -------------------------------------

export type RepaymentInstallment = {
  index: number;
  dueInDays: number;
  amountUsd: number;
  paid: boolean;
};

export type Loan = {
  id: string;
  uid: string;
  kind: "emergency" | "fee-to-savings";
  dailyIncomeUsd: number;
  principalUsd: number;
  termDays: number;
  feeRatePct: number; // flat fee, not compounding
  feeUsd: number;
  totalRepayUsd: number;
  installments: RepaymentInstallment[];
  status: "active" | "repaid";
  createdAt: string;
  // Only set for kind === "fee-to-savings": the fee is mirrored into a
  // savings ledger entry under the same user instead of being pure cost.
  savingsEntryId?: string;
};

// --- Product 2: shock micro-insurance -------------------------------------

export type ShockType = "livestock" | "work-hours";

export type Claim = {
  id: string;
  filedAt: string;
  description: string;
  payoutUsd: number;
  status: "simulated-approved";
};

export type InsurancePolicy = {
  id: string;
  uid: string;
  shockType: ShockType;
  coverageUsd: number;
  premiumUsd: number;
  premiumPeriod: "month";
  purchasedAt: string;
  claims: Claim[];
};

// --- Product 3: fee-funded savings ledger ---------------------------------

export type SavingsEntry = {
  id: string;
  uid: string;
  loanId: string;
  amountUsd: number;
  createdAt: string;
  note: string;
};

// --- Product 4: harvest lump-sum -> monthly stipend -----------------------

export type StipendMonth = {
  index: number;
  monthLabel: string;
  amountUsd: number;
  received: boolean;
};

export type StipendPlan = {
  id: string;
  uid: string;
  lumpSumUsd: number;
  months: number;
  holdingBonusPct: number;
  monthlyAmountUsd: number;
  schedule: StipendMonth[];
  createdAt: string;
};
