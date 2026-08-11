// Client-side Firestore CRUD for Setu's four simulated product lines.
// Every document lives under users/{uid}/... and is scoped to that owner
// by firestore.rules. No payment rails are involved anywhere here --
// these calls just persist mock numbers computed in calculations.ts.

import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { db } from "./firebase";
import type { InsurancePolicy, Loan, SavingsEntry, StipendPlan, UserProfile } from "./types";

// --- profile ---------------------------------------------------------------

export async function ensureUserProfile(uid: string, email: string | null) {
  const ref = doc(db, "users", uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    const profile: UserProfile = { uid, email, dailyIncomeUsd: null, createdAt: new Date().toISOString() };
    await setDoc(ref, profile);
    return profile;
  }
  return snap.data() as UserProfile;
}

export async function setDailyIncome(uid: string, dailyIncomeUsd: number) {
  await setDoc(doc(db, "users", uid), { dailyIncomeUsd }, { merge: true });
}

// --- loans (emergency + fee-to-savings) ------------------------------------

export async function createLoan(uid: string, loan: Omit<Loan, "id">) {
  const ref = await addDoc(collection(db, "users", uid, "loans"), loan);
  return ref.id;
}

export async function listLoans(uid: string): Promise<Loan[]> {
  const snap = await getDocs(query(collection(db, "users", uid, "loans"), orderBy("createdAt", "desc")));
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Loan, "id">) }));
}

export async function getLoan(uid: string, loanId: string): Promise<Loan | null> {
  const snap = await getDoc(doc(db, "users", uid, "loans", loanId));
  if (!snap.exists()) return null;
  return { id: snap.id, ...(snap.data() as Omit<Loan, "id">) };
}

export async function markInstallmentPaid(uid: string, loan: Loan, installmentIndex: number) {
  const installments = loan.installments.map((i) =>
    i.index === installmentIndex ? { ...i, paid: true } : i,
  );
  const status: Loan["status"] = installments.every((i) => i.paid) ? "repaid" : "active";
  await updateDoc(doc(db, "users", uid, "loans", loan.id), { installments, status });
  return { installments, status };
}

// --- insurance ---------------------------------------------------------------

export async function createPolicy(uid: string, policy: Omit<InsurancePolicy, "id">) {
  const ref = await addDoc(collection(db, "users", uid, "insurancePolicies"), policy);
  return ref.id;
}

export async function listPolicies(uid: string): Promise<InsurancePolicy[]> {
  const snap = await getDocs(
    query(collection(db, "users", uid, "insurancePolicies"), orderBy("purchasedAt", "desc")),
  );
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<InsurancePolicy, "id">) }));
}

export async function getPolicy(uid: string, policyId: string): Promise<InsurancePolicy | null> {
  const snap = await getDoc(doc(db, "users", uid, "insurancePolicies", policyId));
  if (!snap.exists()) return null;
  return { id: snap.id, ...(snap.data() as Omit<InsurancePolicy, "id">) };
}

export async function fileClaim(uid: string, policy: InsurancePolicy, claim: InsurancePolicy["claims"][number]) {
  const claims = [...policy.claims, claim];
  await updateDoc(doc(db, "users", uid, "insurancePolicies", policy.id), { claims });
  return claims;
}

// --- fee-funded savings ledger -----------------------------------------------

export async function createSavingsEntry(uid: string, entry: Omit<SavingsEntry, "id">) {
  const ref = await addDoc(collection(db, "users", uid, "savingsEntries"), entry);
  return ref.id;
}

export async function listSavingsEntries(uid: string): Promise<SavingsEntry[]> {
  const snap = await getDocs(
    query(collection(db, "users", uid, "savingsEntries"), orderBy("createdAt", "desc")),
  );
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SavingsEntry, "id">) }));
}

// --- stipend plans -------------------------------------------------------------

export async function createStipendPlan(uid: string, plan: Omit<StipendPlan, "id">) {
  const ref = await addDoc(collection(db, "users", uid, "stipendPlans"), plan);
  return ref.id;
}

export async function listStipendPlans(uid: string): Promise<StipendPlan[]> {
  const snap = await getDocs(
    query(collection(db, "users", uid, "stipendPlans"), orderBy("createdAt", "desc")),
  );
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<StipendPlan, "id">) }));
}

export async function getStipendPlan(uid: string, planId: string): Promise<StipendPlan | null> {
  const snap = await getDoc(doc(db, "users", uid, "stipendPlans", planId));
  if (!snap.exists()) return null;
  return { id: snap.id, ...(snap.data() as Omit<StipendPlan, "id">) };
}

export async function markStipendMonthReceived(uid: string, plan: StipendPlan, monthIndex: number) {
  const schedule = plan.schedule.map((m) => (m.index === monthIndex ? { ...m, received: true } : m));
  await updateDoc(doc(db, "users", uid, "stipendPlans", plan.id), { schedule });
  return schedule;
}
