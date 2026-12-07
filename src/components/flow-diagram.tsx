"use client";

import { useEffect, useRef, useState } from "react";

const POOLS = ["Raydium", "Orca", "Meteora", "PumpSwap", "DLMM"];

/**
 * Pools converge on one router, which emits a single number. Rails draw on
 * entry, then a dashed pulse keeps flowing along them.
 */
export function FlowDiagram({ tone = "light" }: { tone?: "light" | "dark" }) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setOn(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const dark = tone === "dark";
  const strong = dark ? "var(--paper)" : "var(--ink)";
  const weak = dark ? "rgba(245,244,239,0.26)" : "var(--line)";
  const surface = dark ? "var(--ink)" : "var(--card)";
  const labelInk = dark ? "rgba(245,244,239,0.6)" : "var(--muted)";
  const onStrong = dark ? "var(--ink)" : "var(--paper)";

  const xs = POOLS.map((_, i) => 60 + i * 120);

  return (
    <div ref={ref} className="relative w-full">
      <svg
        viewBox="0 0 600 300"
        className="w-full"
        role="img"
        aria-label="Five liquidity pools converge on one router that outputs a single exit capacity number"
      >
        {xs.map((x, i) => {
          const d = `M${x} 88 V116 H300 V150`;
          return (
            <g key={POOLS[i]}>
              <path
                d={d}
                fill="none"
                stroke={weak}
                strokeWidth="1.25"
                pathLength={1}
                strokeDasharray={on ? "1 0" : "0 1"}
                style={{
                  transition: "stroke-dasharray 0.9s var(--ease-snap)",
                  transitionDelay: `${i * 90}ms`,
                }}
              />
              {on && i % 2 === 0 ? (
                <path
                  d={d}
                  fill="none"
                  stroke={strong}
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  pathLength={1}
                  className="flow-dash"
                  style={{ animationDelay: `${i * -0.42}s` }}
                />
              ) : null}
            </g>
          );
        })}

        <path
          d="M300 190 V238"
          fill="none"
          stroke={weak}
          strokeWidth="1.25"
          pathLength={1}
          strokeDasharray={on ? "1 0" : "0 1"}
          style={{
            transition: "stroke-dasharray 0.9s var(--ease-snap)",
            transitionDelay: "520ms",
          }}
        />
        {on ? (
          <path
            d="M300 190 V238"
            fill="none"
            stroke={strong}
            strokeWidth="1.5"
            strokeLinecap="round"
            pathLength={1}
            className="flow-dash"
            style={{ animationDelay: "-0.2s" }}
          />
        ) : null}

        {xs.map((x, i) => (
          <g
            key={`node-${POOLS[i]}`}
            style={{
              opacity: on ? 1 : 0,
              transform: on ? "scale(1)" : "scale(0.6)",
              transformOrigin: `${x}px 40px`,
              transition: "opacity .5s var(--ease), transform .5s var(--ease-snap)",
              transitionDelay: `${i * 90}ms`,
            }}
          >
            <circle
              cx={x}
              cy={40}
              r={19}
              fill={surface}
              stroke={strong}
              strokeWidth="1.25"
            />
            <text
              x={x}
              y={44}
              textAnchor="middle"
              fontSize="9"
              fontFamily="var(--font-geist-mono)"
              fill={strong}
            >
              {`0${i + 1}`}
            </text>
            <text
              x={x}
              y={76}
              textAnchor="middle"
              fontSize="9"
              fontFamily="var(--font-geist-mono)"
              fill={labelInk}
            >
              {POOLS[i]}
            </text>
          </g>
        ))}

        <g
          style={{
            opacity: on ? 1 : 0,
            transition: "opacity .6s var(--ease)",
            transitionDelay: "420ms",
          }}
        >
          <rect x={206} y={150} width={188} height={40} rx={20} fill={strong} />
          <text
            x={300}
            y={174}
            textAnchor="middle"
            fontSize="10"
            fontFamily="var(--font-geist-mono)"
            fill={onStrong}
            letterSpacing="0.08em"
          >
            EQUAL MARGINAL PRICE
          </text>
        </g>

        <g
          style={{
            opacity: on ? 1 : 0,
            transition: "opacity .6s var(--ease)",
            transitionDelay: "640ms",
          }}
        >
          <rect
            x={232}
            y={238}
            width={136}
            height={40}
            rx={4}
            fill={surface}
            stroke={strong}
            strokeWidth="1.25"
          />
          <text
            x={300}
            y={262}
            textAnchor="middle"
            fontSize="10"
            fontFamily="var(--font-geist-mono)"
            fill={strong}
            letterSpacing="0.08em"
          >
            EXIT CAPACITY
          </text>
        </g>
      </svg>
    </div>
  );
}
