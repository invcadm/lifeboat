import type { CSSProperties } from "react";

export interface StackLayer {
  label: string;
  value: string;
}

const defaults: StackLayer[] = [
  { label: "Market cap", value: "$40.0M" },
  { label: "Pool depth", value: "$3.5M" },
  { label: "Exitable @ −20%", value: "$346.4K" },
  { label: "What you keep", value: "0.9%" },
];

export function ExitStack({ layers = defaults }: { layers?: StackLayer[] }) {
  return (
    <div className="stack-scene relative mx-auto h-[340px] w-full max-w-[420px] select-none sm:h-[380px]">
      <div className="stack-float">
        <div className="stack">
          {layers.map((layer, i) => {
            const top = i === layers.length - 1;
            return (
              <div
                key={layer.label}
                className={`plate flex flex-col justify-between p-4 ${
                  top ? "bg-ink text-paper" : "bg-card text-ink"
                }`}
                style={{ "--z": i } as CSSProperties}
              >
                <div className="flex items-start justify-between">
                  <span className="font-mono text-[9px] tracking-[0.2em] uppercase">
                    {layer.label}
                  </span>
                  <span className="font-mono text-[9px] opacity-50">
                    0{i + 1}
                  </span>
                </div>
                <div className="flex items-end justify-between">
                  <span className="tnum font-mono text-2xl tracking-[-0.03em]">
                    {layer.value}
                  </span>
                  {top ? (
                    <span className="serif text-lg italic opacity-70">exit</span>
                  ) : (
                    <span className="h-px w-10 bg-current opacity-30" />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="absolute bottom-2 left-0 flex items-center gap-3 font-mono text-[9px] tracking-[0.16em] uppercase text-muted">
        <span className="h-px w-8 bg-ink" />
        depth, not price
      </div>
      <div className="absolute top-4 right-0 flex items-center gap-3 font-mono text-[9px] tracking-[0.16em] uppercase text-muted">
        <span>4 layers</span>
        <span className="h-px w-8 bg-ink" />
      </div>
    </div>
  );
}
