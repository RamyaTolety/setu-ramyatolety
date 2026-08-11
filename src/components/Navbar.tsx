"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";

const LINKS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/loans", label: "Emergency loans" },
  { href: "/insurance", label: "Insurance" },
  { href: "/savings", label: "Fee to savings" },
  { href: "/stipend", label: "Stipend" },
];

export default function Navbar() {
  const { user, logOut } = useAuth();
  const router = useRouter();

  return (
    <header className="border-b border-stone-200 bg-white/85 backdrop-blur sticky top-0 z-10">
      <div className="mx-auto max-w-5xl px-4 py-3 flex items-center justify-between gap-4">
        <Link href={user ? "/dashboard" : "/"} className="font-heading font-bold text-teal-900 text-lg tracking-tight">
          Setu <span className="text-xs font-sans font-normal text-stone-400">(placeholder name)</span>
        </Link>
        {user && (
          <nav className="hidden md:flex gap-5 text-sm font-medium text-stone-600">
            {LINKS.map((l) => (
              <Link key={l.href} href={l.href} className="transition hover:text-teal-800">
                {l.label}
              </Link>
            ))}
          </nav>
        )}
        <div className="flex items-center gap-3 text-sm">
          {user ? (
            <>
              <span className="hidden sm:inline text-stone-500">{user.email}</span>
              <button
                onClick={async () => {
                  await logOut();
                  router.push("/");
                }}
                className="rounded-lg border border-stone-300 px-3 py-1.5 font-medium transition hover:border-stone-400 hover:bg-stone-50"
              >
                Log out
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="rounded-lg bg-teal-800 text-white px-3.5 py-1.5 font-medium shadow-sm shadow-teal-900/20 transition hover:bg-teal-900"
            >
              Sign in
            </Link>
          )}
        </div>
      </div>
      {user && (
        <nav className="md:hidden flex gap-4 overflow-x-auto px-4 pb-2 text-sm font-medium text-stone-600">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="whitespace-nowrap transition hover:text-teal-800">
              {l.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
