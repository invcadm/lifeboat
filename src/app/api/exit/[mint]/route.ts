import { NextResponse } from "next/server";
import { getExitReport } from "@/lib/report";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ mint: string }> },
) {
  const { mint } = await params;
  try {
    const report = await getExitReport(decodeURIComponent(mint));
    // JSON has no Infinity: be explicit instead of letting stringify emit null.
    const payload = {
      ...report,
      crowdedExit: {
        ...report.crowdedExit,
        squeeze: Number.isFinite(report.crowdedExit.squeeze)
          ? report.crowdedExit.squeeze
          : null,
      },
    };
    return NextResponse.json(payload, {
      headers: { "cache-control": "public, s-maxage=60, stale-while-revalidate=300" },
    });
  } catch {
    return NextResponse.json({ error: "Token not found" }, { status: 404 });
  }
}
