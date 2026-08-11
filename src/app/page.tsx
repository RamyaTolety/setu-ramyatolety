import Link from "next/link";

const PRODUCTS = [
  {
    title: "1. Small emergency loans",
    desc: "Sized to what a ~$1/day household can realistically repay — a low flat fee instead of a daily-compounding informal rate.",
    href: "/loans",
  },
  {
    title: "2. Shock micro-insurance",
    desc: "Cheap cover for a sick animal or a run of lost work hours, quoted and claimed in minutes.",
    href: "/insurance",
  },
  {
    title: "3. Fee → savings loans",
    desc: "A higher-fee loan where the fee itself lands in a savings balance under your name, so the cost becomes an asset, not pure loss.",
    href: "/savings",
  },
  {
    title: "4. Harvest → monthly stipend",
    desc: "Turn one lump-sum payment into a steady monthly stipend so a good harvest doesn't get spent away before the next one.",
    href: "/stipend",
  },
];

export default function Home() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 flex flex-col gap-14">
      <section className="text-center flex flex-col items-center gap-5">
        <span className="text-xs font-semibold uppercase tracking-widest text-teal-700">
          Hult Cohort Developer Program · Phase 2 pilot
        </span>
        <h1 className="text-4xl sm:text-5xl font-bold text-neutral-900">
          Bridging the gap a small shock opens up.
        </h1>
        <p className="max-w-2xl text-neutral-600 text-lg">
          A sick cow, a slow work week — a small shock forces a high-interest informal loan, and
          that loan spirals into a debt trap. Setu (a placeholder name, Hindi for &ldquo;bridge&rdquo;)
          is a prototype exploring four simulated products that soften that shock instead.
        </p>
        <div className="flex gap-3">
          <Link
            href="/login"
            className="rounded-md bg-teal-700 text-white px-5 py-2.5 font-medium hover:bg-teal-800"
          >
            Try the pilot
          </Link>
          <a
            href="#products"
            className="rounded-md border border-neutral-300 px-5 py-2.5 font-medium hover:bg-neutral-100"
          >
            See the four flows
          </a>
        </div>
      </section>

      <section className="rounded-lg border border-amber-300 bg-amber-50 p-5 text-sm text-amber-900">
        <strong>What this is not:</strong> Setu is not a licensed lender, NBFC, or insurer. Real
        consumer lending in India requires RBI/NBFC registration or a licensed-partner
        arrangement under RBI&rsquo;s Sep 2022 digital lending rules. This prototype does not move
        real money — every number here is a simulated calculation stored in a database so the
        product concepts can be tested and demoed.
      </section>

      <section id="products" className="grid sm:grid-cols-2 gap-5">
        {PRODUCTS.map((p) => (
          <Link
            key={p.href}
            href={p.href}
            className="rounded-lg border border-neutral-200 bg-white p-5 hover:border-teal-400 hover:shadow-sm transition"
          >
            <h2 className="font-semibold text-neutral-900">{p.title}</h2>
            <p className="mt-2 text-sm text-neutral-600">{p.desc}</p>
          </Link>
        ))}
      </section>
    </div>
  );
}
