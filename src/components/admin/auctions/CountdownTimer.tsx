"use client";

import { useEffect, useState } from "react";

function renderRemaining(endDate: string) {
  const diff = new Date(endDate).getTime() - Date.now();
  if (diff <= 0) return "Ended";

  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  if (days > 0) return `${days}d ${hours}h ${mins}m`;
  return `${hours}h ${mins}m ${secs}s`;
}

export function CountdownTimer({ endDate, className = "" }: { endDate: string; className?: string }) {
  const [value, setValue] = useState(() => renderRemaining(endDate));

  useEffect(() => {
    const timer = window.setInterval(() => {
      setValue(renderRemaining(endDate));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [endDate]);

  return <span className={className}>{value}</span>;
}
