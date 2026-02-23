"use client";

import { useEffect, useState } from "react";

export function RealtimeIndicator({ autoRefresh }: { autoRefresh: boolean }) {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), autoRefresh ? 1000 : 5000);
    return () => window.clearInterval(timer);
  }, [autoRefresh]);

  return (
    <p className="text-xs text-slate-400">
      {autoRefresh ? "Live" : "Manual"} • {now.toLocaleString()}
    </p>
  );
}
