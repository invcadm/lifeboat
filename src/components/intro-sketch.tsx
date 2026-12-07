"use client";

import { useEffect, useState } from "react";

const KEY = "lifeboat-intro-seen";

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
}

const CURSORS: Array<{ name: string; box: number; tx: number; ty: number }> = [
  { name: "Router", box: 0, tx: 0.7, ty: 0.55 },
  { name: "Depth", box: 2, tx: 0.35, ty: 0.45 },
  { name: "Risk", box: 3, tx: 0.6, ty: 0.4 },
];

/**
 * First-visit blueprint intro: dashed rails draw, the real hero blocks are
 * measured and outlined, three cursors walk them, then a scan line lifts the
 * sheet away. Runs once per session, skippable, never blocks interaction for
 * more than ~2s, and is skipped entirely under reduced motion.
 */
export function IntroSketch() {
  const [boxes, setBoxes] = useState<Box[]>([]);
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // ?intro replays the sequence on demand and holds it longer for inspection.
    const forced = new URLSearchParams(window.location.search).has("intro");
    if (!forced) {
      try {
        if (sessionStorage.getItem(KEY)) return;
        sessionStorage.setItem(KEY, "1");
      } catch {
        return;
      }
    }

    const els = Array.from(
      document.querySelectorAll<HTMLElement>("[data-sketch]"),
    );
    if (els.length === 0) return;

    // Always start at the top: the boxes are measured in viewport space.
    const prevRestoration = history.scrollRestoration;
    try {
      history.scrollRestoration = "manual";
    } catch {
      // ignore
    }
    window.scrollTo(0, 0);

    setBoxes(
      els.slice(0, 6).map((el) => {
        const r = el.getBoundingClientRect();
        return {
          x: r.left,
          y: r.top,
          w: r.width,
          h: r.height,
          label: el.dataset.sketch ?? "",
        };
      }),
    );
    setActive(true);

    const done = window.setTimeout(
      () => setActive(false),
      forced ? 14000 : 3000,
    );
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
        setActive(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(done);
      window.removeEventListener("keydown", onKey);
      try {
        history.scrollRestoration = prevRestoration;
      } catch {
        // ignore
      }
    };
  }, []);

  if (!active) return null;

  const w = typeof window === "undefined" ? 1440 : window.innerWidth;

  return (
    <div
      aria-hidden
      onClick={() => setActive(false)}
      className="fixed inset-0 z-[70] cursor-pointer overflow-hidden"
    >
      <div
        className="sk-sheet absolute inset-0 bg-paper"
        style={
          { "--out": new URLSearchParams(location.search).has("intro") ? "12s" : "1.9s" } as React.CSSProperties
        }
      >
        <div className="crosshatch absolute inset-0 opacity-60" />

        {[0.06, 0.5, 0.94].map((p, i) => (
          <span
            key={p}
            className="sk-rail absolute inset-y-0 border-l border-dashed border-ink/35"
            style={{
              left: `${p * 100}%`,
              animationDelay: `${i * 80}ms`,
            }}
          />
        ))}
        {[0.3, 0.72].map((p, i) => (
          <span
            key={p}
            className="sk-rule absolute inset-x-0 border-t border-dashed border-ink/35"
            style={{ top: `${p * 100}%`, animationDelay: `${140 + i * 90}ms` }}
          />
        ))}
        {[0.06, 0.5, 0.94].flatMap((px) =>
          [0.3, 0.72].map((py) => (
            <span
              key={`${px}-${py}`}
              className="sk-node absolute size-[5px] border border-ink bg-paper"
              style={{
                left: `${px * 100}%`,
                top: `${py * 100}%`,
                animationDelay: "260ms",
              }}
            />
          )),
        )}

        {boxes.map((b, i) => (
          <div
            key={`${b.label}-${i}`}
            className="sk-box absolute border border-ink"
            style={{
              left: b.x,
              top: b.y,
              width: b.w,
              height: b.h,
              animationDelay: `${380 + i * 110}ms`,
            }}
          >
            <span className="absolute -top-4 left-0 bg-ink px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-paper">
              {b.label}
            </span>
            <span className="crosshatch-fine absolute inset-0" />
          </div>
        ))}

        {CURSORS.map((c, i) => {
          const b = boxes[c.box] ?? boxes[0];
          if (!b) return null;
          const startX = b.x + b.w * 0.1;
          const startY = b.y + b.h * 0.15;
          return (
            <div
              key={c.name}
              className="absolute left-0 top-0"
              style={{
                animation: `sk-cursor 1.5s var(--ease) ${300 + i * 160}ms both`,
                ["--sx" as string]: `${startX}px`,
                ["--sy" as string]: `${startY}px`,
                ["--tx" as string]: `${b.w * c.tx}px`,
                ["--ty" as string]: `${b.h * c.ty}px`,
              }}
            >
              <svg viewBox="0 0 18 20" className="size-4" aria-hidden>
                <path
                  d="M1.5 1.5v15l4.2-3.9 3 6.4 2.6-1.2-3-6.3h6z"
                  fill="var(--ink)"
                  stroke="var(--paper)"
                  strokeWidth="1.4"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="ml-3 mt-1 inline-block rounded-full bg-ink px-2 py-0.5 font-mono text-[9px] text-paper">
                {c.name}
              </span>
            </div>
          );
        })}
      </div>

      <span
        className="sk-scan pointer-events-none absolute inset-x-0 top-0 h-px bg-ink shadow-[0_0_18px_2px_rgba(10,10,9,0.35)]"
        style={
          { "--out": new URLSearchParams(location.search).has("intro") ? "12s" : "1.9s" } as React.CSSProperties
        }
      />

      <span className="absolute bottom-6 left-1/2 -translate-x-1/2 font-mono text-[9px] uppercase tracking-[0.2em] text-muted">
        Click to skip
      </span>
      <span className="sr-only" style={{ width: w }} />
    </div>
  );
}
