"use client";

import { useEffect, useState } from "react";

/**
 * Display headline that resolves word by word out of blur. The full string is
 * rendered for crawlers and screen readers; only the visual spans animate.
 */
export function HeroTitle({
  lines,
  className = "",
}: {
  lines: Array<{ text: string; serif?: boolean; italic?: boolean }>;
  className?: string;
}) {
  const [on, setOn] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setOn(true));
    // Safety net in case the frame never lands.
    const fallback = window.setTimeout(() => setOn(true), 400);
    return () => {
      cancelAnimationFrame(id);
      window.clearTimeout(fallback);
    };
  }, []);

  let index = 0;

  return (
    <h1 className={className} data-words={on ? "in" : "out"}>
      <span className="sr-only">
        {lines.map((l) => l.text).join(" ")}
      </span>
      <span aria-hidden>
        {lines.map((line, li) => (
          <span key={line.text} className="block">
            {line.text.split(" ").map((word) => {
              const i = index++;
              return (
                <span
                  key={`${li}-${word}`}
                  className={`word ${line.serif ? "serif" : ""} ${
                    line.italic ? "italic" : ""
                  }`}
                  style={{ "--i": i } as React.CSSProperties}
                >
                  {word}
                  {" "}
                </span>
              );
            })}
          </span>
        ))}
      </span>
    </h1>
  );
}
