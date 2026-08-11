import Link from "next/link";
import { InsuranceIcon, LoanIcon, SavingsIcon, StipendIcon } from "@/components/ProductIcons";

const PRODUCTS = [
  {
    title: "1. Small emergency loans",
    desc: "Sized to what a ~$1/day household can realistically repay, with a low flat fee instead of a daily-compounding informal rate.",
    href: "/loans",
    Icon: LoanIcon,
    tint: "bg-teal-50 border-teal-200/80 hover:border-teal-300",
    iconTint: "bg-teal-100 text-teal-700",
  },
  {
    title: "2. Shock micro-insurance",
    desc: "Cheap cover for a sick animal or a run of lost work hours, quoted and claimed in minutes.",
    href: "/insurance",
    Icon: InsuranceIcon,
    tint: "bg-indigo-50 border-indigo-200/80 hover:border-indigo-300",
    iconTint: "bg-indigo-100 text-indigo-700",
  },
  {
    title: "3. Fee to savings loans",
    desc: "A higher-fee loan where the fee itself lands in a savings balance under your name, so the cost becomes an asset, not pure loss.",
    href: "/savings",
    Icon: SavingsIcon,
    tint: "bg-orange-50 border-orange-200/80 hover:border-orange-300",
    iconTint: "bg-orange-100 text-orange-700",
  },
  {
    title: "4. Harvest to monthly stipend",
    desc: "Turn one lump-sum payment into a steady monthly stipend so a good harvest doesn't get spent away before the next one.",
    href: "/stipend",
    Icon: StipendIcon,
    tint: "bg-amber-50 border-amber-200/80 hover:border-amber-300",
    iconTint: "bg-amber-100 text-amber-700",
  },
];

export default function Home() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:py-24 flex flex-col gap-16">
      <section className="text-center flex flex-col items-center gap-6">
        <span className="rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-teal-800">
          Hult Cohort Developer Program &middot; Phase 2 pilot
        </span>
        <h1 className="max-w-3xl text-4xl sm:text-6xl font-bold text-stone-900 leading-[1.08]">
          Bridging the gap a small shock opens up.
        </h1>
        <p className="max-w-2xl text-stone-600 text-lg leading-relaxed">
          A sick cow, a slow work week: a small shock forces a high-interest informal loan, and
          that loan spirals into a debt trap. Setu (a placeholder name, Hindi for &ldquo;bridge&rdquo;)
          is a prototype exploring four simulated products that soften that shock instead.
        </p>
        <div className="mt-2 flex flex-col sm:flex-row gap-3">
          <Link href="/login" className="btn-primary text-base px-6 py-3">
            Try the pilot
          </Link>
          <a href="#products" className="btn-secondary text-base px-6 py-3">
            See the four flows
          </a>
        </div>
      </section>

      <section className="card border-amber-200 bg-amber-50/70 p-6 sm:p-7">
        <p className="text-xs font-semibold uppercase tracking-widest text-amber-800">
          What this is not
        </p>
        <p className="mt-2 text-sm leading-relaxed text-amber-950">
          Setu is not a licensed lender, NBFC, or insurer. Real consumer lending in India requires
          RBI/NBFC registration or a licensed-partner arrangement under RBI&rsquo;s Sep 2022 digital
          lending rules. This prototype does not move real money. Every number here is a simulated
          calculation stored in a database, so the product concepts can be tested and demoed.
        </p>
      </section>

      <section id="products" className="flex flex-col gap-5">
        <h2 className="text-center text-sm font-semibold uppercase tracking-widest text-stone-500">
          Four simulated products
        </h2>
        <div className="grid sm:grid-cols-2 gap-5">
          {PRODUCTS.map((p) => (
            <Link
              key={p.href}
              href={p.href}
              className={`card-interactive flex flex-col gap-3 p-6 ${p.tint}`}
            >
              <span className={`flex h-10 w-10 items-center justify-center rounded-lg ${p.iconTint}`}>
                <p.Icon className="h-5 w-5" />
              </span>
              <h3 className="font-semibold text-stone-900">{p.title}</h3>
              <p className="text-sm text-stone-600 leading-relaxed">{p.desc}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
