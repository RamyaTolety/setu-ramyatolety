"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { logPageview } from "@/lib/analytics";

export default function AnalyticsBeacon() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    logPageview(pathname);
    // Re-fire on UTM/query changes too so a campaign link is captured even
    // when it lands on a path the user already had open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, searchParams.toString()]);

  return null;
}
