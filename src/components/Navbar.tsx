"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";

const LINKS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/loans", label: "Emergency loans" },
  { href: "/insurance", label: "Insurance" },
  { href: "/savings", label: "Fee → savings" },
  { href: "/stipend", label: "Stipend" },
];

export default function Navbar() {
  const { user, logOut } = useAuth();
  const router = useRouter();

  return (
    <header className="border-b border-neutral-200 bg-white/80 backdrop-blur sticky top-0 z-10">
      <div className="mx-auto max-w-5xl px-4 py-3 flex items-center justify-between gap-4">
        <Link href={user ? "/dashboard" : "/"} className="font-semibold text-teal-800 text-lg">
          Setu <span className="text-xs font-normal text-neutral-400">(placeholder name)</span>
        </Link>
        {user && (
          <nav className="hidden md:flex gap-4 text-sm text-neutral-600">
            {LINKS.map((l) => (
              <Link key={l.href} href={l.href} className="hover:text-teal-700">
                {l.label}
              </Link>
            ))}
          </nav>
        )}
        <div className="flex items-center gap-3 text-sm">
          {user ? (
            <>
              <span className="hidden sm:inline text-neutral-500">{user.email}</span>
              <button
                onClick={async () => {
                  await logOut();
                  router.push("/");
                }}
                className="rounded-md border border-neutral-300 px-3 py-1.5 hover:bg-neutral-100"
              >
                Log out
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="rounded-md bg-teal-700 text-white px-3 py-1.5 hover:bg-teal-800"
            >
              Sign in
            </Link>
          )}
        </div>
      </div>
      {user && (
        <nav className="md:hidden flex gap-3 overflow-x-auto px-4 pb-2 text-sm text-neutral-600">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="whitespace-nowrap hover:text-teal-700">
              {l.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
