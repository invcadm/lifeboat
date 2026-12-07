"use client";

import { useEffect, useRef, useState } from "react";
import { fmtPct, fmtUsd } from "@/lib/format";

type Kind = "pct" | "usd" | "count";

const FORMATS: Record<Kind, (n: number) => string> = {
  pct: (n) => fmtPct(n, 1),
  usd: (n) => fmtUsd(n),
  count: (n) => String(Math.round(n)).padStart(2, "0"),
};

/**
 * Counts from zero to `value` once the element enters the viewport.
 * Renders the final value immediately when motion is reduced.
 * Takes a format *name*, never a function: this is a client component.
 */
export function CountUp({
  value,
  kind,
  duration = 900,
}: {
  value: number;
  kind: Kind;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(value);
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setShown(0);
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setArmed(true);
          io.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!armed) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setShown(value * eased);
      if (t < 1) raf = requestAnimationFrame(tick);
      else setShown(value);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [armed, value, duration]);

  return (
    <span ref={ref} className="tnum">
      {FORMATS[kind](shown)}
    </span>
  );
}
