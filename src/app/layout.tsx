import type { Metadata } from "next";
import { Inter, Manrope } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";
import PilotBanner from "@/components/PilotBanner";
import Navbar from "@/components/Navbar";
import AnalyticsBeacon from "@/components/AnalyticsBeacon";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Setu (pilot): small loans, insurance, and savings, simulated",
  description:
    "A pilot prototype for the Hult Cohort Developer Program: emergency micro-loans, shock insurance, fee-to-savings loans, and a harvest-to-stipend converter, all simulated. Not a licensed lender.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${manrope.variable} h-full`}>
      <body className="min-h-full flex flex-col bg-background text-foreground antialiased">
        <AuthProvider>
          <PilotBanner />
          <Navbar />
          <main className="flex flex-1 flex-col">{children}</main>
          <footer className="border-t border-stone-200 px-4 py-6 text-center text-xs text-stone-400">
            Setu is a working name (Hindi for &ldquo;bridge&rdquo;), not finalized. Built for the
            Hult Cohort Developer Program, Phase 2. This is a pilot prototype. No real lending,
            insurance, or payments occur here.
          </footer>
          <Suspense fallback={null}>
            <AnalyticsBeacon />
          </Suspense>
        </AuthProvider>
      </body>
    </html>
  );
}
