import { ImageResponse } from "next/og";
import { fmtPct, fmtUsd } from "@/lib/format";
import { getExitReport } from "@/lib/report";

export const runtime = "nodejs";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ mint: string }> },
) {
  const { mint } = await params;
  let report;
  try {
    report = await getExitReport(decodeURIComponent(mint));
  } catch {
    return new Response("Not found", { status: 404 });
  }

  const { token, capacity, ecr, grade } = report;
  const strong = grade === "A" || grade === "B";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0A0A09",
          color: "#F5F4EF",
          padding: "52px 64px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", fontSize: 22, letterSpacing: 6 }}>
            <div style={{ width: 12, height: 12, borderRadius: 99, background: "#F5F4EF", marginRight: 12 }} />
            <div>LIFEBOAT</div>
          </div>
          <div style={{ display: "flex", fontSize: 15, letterSpacing: 4, color: "#F5F4EF99" }}>
            EXIT CAPACITY REPORT
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", alignItems: "baseline", fontSize: 34 }}>
            <div style={{ fontWeight: 700 }}>{token.symbol}</div>
            <div style={{ marginLeft: 16, fontSize: 22, color: "#F5F4EF80" }}>{token.name}</div>
          </div>
          <div style={{ display: "flex", marginTop: 20, fontSize: 16, letterSpacing: 3, color: "#F5F4EF80" }}>
            EXITABLE BEFORE −20% IMPACT
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", fontSize: 104, fontWeight: 700, letterSpacing: -4 }}>
              {fmtUsd(capacity.at20Pct)}
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 92,
                height: 92,
                border: "2px solid #F5F4EF",
                background: strong ? "#F5F4EF" : "transparent",
                color: strong ? "#0A0A09" : "#F5F4EF",
                fontSize: 46,
                fontWeight: 700,
              }}
            >
              {grade}
            </div>
          </div>
          <div style={{ display: "flex", marginTop: 10, fontSize: 22, color: "#F5F4EF99" }}>
            <div>ECR&nbsp;</div>
            <div>{fmtPct(ecr, 1)}</div>
            <div>&nbsp;of a&nbsp;</div>
            <div>{fmtUsd(token.marketCapUsd)}</div>
            <div>&nbsp;market cap</div>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            borderTop: "1px solid #F5F4EF33",
            paddingTop: 20,
            fontSize: 14,
            letterSpacing: 2,
            color: "#F5F4EF80",
          }}
        >
          <div>MARKET CAP IS A RUMOR. EXIT CAPACITY IS THE TRUTH.</div>
          <div>DATA BY COINGECKO</div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
