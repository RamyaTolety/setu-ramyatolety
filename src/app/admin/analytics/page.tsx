"use client";

import { useEffect, useMemo, useState } from "react";
import { collection, getDocs, orderBy, query, limit as fsLimit } from "firebase/firestore";
import RequireAuth from "@/components/RequireAuth";
import { useAuth, OWNER_EMAIL } from "@/lib/auth-context";
import { db } from "@/lib/firebase";

type PageviewRow = {
  path: string;
  referrer: string | null;
  visitorId: string;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  createdAt: string;
};

function AnalyticsInner() {
  const { user } = useAuth();
  const [rows, setRows] = useState<PageviewRow[]>([]);
  const [loading, setLoading] = useState(true);

  const authorized = user?.email === OWNER_EMAIL;

  useEffect(() => {
    if (!authorized) return;
    (async () => {
      const snap = await getDocs(
        query(collection(db, "analytics_pageviews"), orderBy("createdAt", "desc"), fsLimit(500)),
      );
      setRows(snap.docs.map((d) => d.data() as PageviewRow));
      setLoading(false);
    })();
  }, [authorized]);

  const stats = useMemo(() => {
    const uniqueVisitors = new Set(rows.map((r) => r.visitorId)).size;
    const bySource = new Map<string, number>();
    for (const r of rows) {
      const key = r.utm_source || "(none)";
      bySource.set(key, (bySource.get(key) ?? 0) + 1);
    }
    const byCampaign = new Map<string, number>();
    for (const r of rows) {
      const key = r.utm_campaign || "(none)";
      byCampaign.set(key, (byCampaign.get(key) ?? 0) + 1);
    }
    return { uniqueVisitors, bySource, byCampaign };
  }, [rows]);

  if (!authorized) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center text-neutral-500">
        This dashboard is restricted to the app owner.
      </div>
    );
  }

  if (loading) return <p className="px-4 py-10 text-center text-neutral-500">Loading…</p>;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-semibold">Self-hosted analytics</h1>
        <p className="text-sm text-neutral-500">
          Real pageviews logged by this app itself, with UTM capture — no third-party script, no
          fabricated data. Counts start at zero and only reflect actual visits.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="rounded-lg border border-neutral-200 bg-white p-4">
          <p className="text-xs text-neutral-500">Pageviews (last 500)</p>
          <p className="text-2xl font-semibold">{rows.length}</p>
        </div>
        <div className="rounded-lg border border-neutral-200 bg-white p-4">
          <p className="text-xs text-neutral-500">Unique visitors (local device id)</p>
          <p className="text-2xl font-semibold">{stats.uniqueVisitors}</p>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <BreakdownCard title="By utm_source" data={stats.bySource} />
        <BreakdownCard title="By utm_campaign" data={stats.byCampaign} />
      </div>

      <div>
        <h2 className="font-medium mb-2">Recent pageviews</h2>
        <div className="overflow-x-auto rounded-lg border border-neutral-200 bg-white">
          <table className="w-full text-xs">
            <thead className="bg-neutral-50 text-left text-neutral-500">
              <tr>
                <th className="px-3 py-2">Time</th>
                <th className="px-3 py-2">Path</th>
                <th className="px-3 py-2">Source</th>
                <th className="px-3 py-2">Campaign</th>
                <th className="px-3 py-2">Referrer</th>
              </tr>
            </thead>
            <tbody>
              {rows.slice(0, 50).map((r, i) => (
                <tr key={i} className="border-t border-neutral-100">
                  <td className="px-3 py-1.5 whitespace-nowrap">
                    {new Date(r.createdAt).toLocaleString()}
                  </td>
                  <td className="px-3 py-1.5">{r.path}</td>
                  <td className="px-3 py-1.5">{r.utm_source || "—"}</td>
                  <td className="px-3 py-1.5">{r.utm_campaign || "—"}</td>
                  <td className="px-3 py-1.5 truncate max-w-[160px]">{r.referrer || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function BreakdownCard({ title, data }: { title: string; data: Map<string, number> }) {
  const entries = Array.from(data.entries()).sort((a, b) => b[1] - a[1]);
  return (
    <div className="rounded-lg border border-neutral-200 bg-white p-4">
      <p className="text-xs text-neutral-500 mb-2">{title}</p>
      {entries.length === 0 ? (
        <p className="text-sm text-neutral-400">No data yet.</p>
      ) : (
        <ul className="text-sm flex flex-col gap-1">
          {entries.map(([key, count]) => (
            <li key={key} className="flex justify-between">
              <span>{key}</span>
              <span className="font-medium">{count}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function AnalyticsPage() {
  return (
    <RequireAuth>
      <AnalyticsInner />
    </RequireAuth>
  );
}
