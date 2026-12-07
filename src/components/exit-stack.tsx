import type { CSSProperties } from "react";

export interface StackLayer {
  label: string;
  value: string;
}

const defaults: StackLayer[] = [
  { label: "Market cap", value: "$40.0M" },
  { label: "Pool depth", value: "$3.5M" },
  { label: "Exitable", value: "$346K" },
  { label: "You keep", value: "0.9%" },
];

export function ExitStack({ layers = defaults }: { layers?: StackLayer[] }) {
  return (
    <div className="stack-scene relative mx-auto h-[320px] w-full max-w-[400px] select-none sm:h-[360px]">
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
                  <span className="font-mono text-[9px] tracking-[0.18em] uppercase">
                    {layer.label}
                  </span>
                  <span className="font-mono text-[9px] opacity-45">
                    0{i + 1}
                  </span>
                </div>
                <div className="flex items-end justify-between">
                  {top ? (
                    <>
                      <span className="tnum font-mono text-[22px] tracking-[-0.03em]">
                        {layer.value}
                      </span>
                      <span className="serif text-base italic opacity-60">
                        exit
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="h-px w-16 bg-current opacity-20" />
                      <span className="h-px w-6 bg-current opacity-20" />
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
