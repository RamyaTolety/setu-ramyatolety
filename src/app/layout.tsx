import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";
import PilotBanner from "@/components/PilotBanner";
import Navbar from "@/components/Navbar";
import AnalyticsBeacon from "@/components/AnalyticsBeacon";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Setu (pilot) — small loans, insurance & savings, simulated",
  description:
    "A pilot prototype for the Hult Cohort Developer Program: emergency micro-loans, shock insurance, fee-to-savings loans, and a harvest-to-stipend converter, all simulated. Not a licensed lender.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full`}>
      <body className="min-h-full flex flex-col bg-neutral-50 text-neutral-900 antialiased">
        <AuthProvider>
          <PilotBanner />
          <Navbar />
          <main className="flex flex-1 flex-col">{children}</main>
          <footer className="border-t border-neutral-200 px-4 py-6 text-center text-xs text-neutral-400">
            Setu is a working name (Hindi for &ldquo;bridge&rdquo;), not finalized. Built for the
            Hult Cohort Developer Program, Phase 2. Pilot prototype — no real lending, insurance,
            or payments occur here.
          </footer>
          <Suspense fallback={null}>
            <AnalyticsBeacon />
          </Suspense>
        </AuthProvider>
      </body>
    </html>
  );
}
