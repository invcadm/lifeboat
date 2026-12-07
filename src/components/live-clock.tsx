"use client";

import { useEffect, useState } from "react";

export function LiveClock({ className = "" }: { className?: string }) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const text = now
    ? `${now.toISOString().slice(11, 19)} UTC`
    : "--:--:-- UTC";

  return (
    <span
      className={`tnum font-mono text-[10px] uppercase tracking-[0.14em] ${className}`}
      suppressHydrationWarning
    >
      {text}
    </span>
  );
}
