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
  const gradeColor =
    grade === "A" || grade === "B"
      ? "#1D6B45"
      : grade === "C"
        ? "#B4770E"
        : "#D93F27";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#F4F1EA",
          color: "#12140F",
          padding: "52px 64px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", fontSize: 22, letterSpacing: 6 }}>
            <div style={{ width: 12, height: 12, borderRadius: 99, background: "#D93F27", marginRight: 12 }} />
            LIFEBOAT
          </div>
          <div style={{ fontSize: 16, letterSpacing: 4, color: "#6E7269" }}>
            EXIT CAPACITY REPORT
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", alignItems: "baseline", fontSize: 34 }}>
            <div style={{ fontWeight: 700 }}>{token.symbol}</div>
            <div style={{ marginLeft: 16, fontSize: 24, color: "#6E7269" }}>{token.name}</div>
          </div>
          <div style={{ marginTop: 18, fontSize: 18, letterSpacing: 3, color: "#6E7269" }}>
            EXITABLE BEFORE −20% IMPACT
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ fontSize: 110, fontWeight: 700, letterSpacing: -4 }}>
              {fmtUsd(capacity.at20Pct)}
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 96,
                height: 96,
                borderRadius: 99,
                border: `3px solid ${gradeColor}`,
                color: gradeColor,
                fontSize: 48,
                fontWeight: 700,
              }}
            >
              {grade}
            </div>
          </div>
          <div style={{ display: "flex", marginTop: 8, fontSize: 24, color: "#6E7269" }}>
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
            borderTop: "1px solid #DCD6C9",
            paddingTop: 20,
            fontSize: 16,
            letterSpacing: 2,
            color: "#6E7269",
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
