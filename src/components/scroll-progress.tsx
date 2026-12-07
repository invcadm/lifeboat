"use client";

import { useEffect, useRef } from "react";

/**
 * Top progress hairline. Writes a single transform per frame; never reads
 * layout inside the rAF callback beyond the cached scroll height.
 */
export function ScrollProgress() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    let max = 1;

    const measure = () => {
      max = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
    };

    const paint = () => {
      raf = 0;
      const p = Math.min(1, Math.max(0, window.scrollY / max));
      el.style.transform = `scaleX(${p.toFixed(4)})`;
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };

    measure();
    paint();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
    };
  }, []);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] origin-left bg-ink"
      ref={ref}
      style={{ transform: "scaleX(0)" }}
    />
  );
}
