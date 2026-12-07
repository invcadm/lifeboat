import { NextResponse } from "next/server";
import { getExitReport } from "@/lib/report";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ mint: string }> },
) {
  const { mint } = await params;
  try {
    const report = await getExitReport(decodeURIComponent(mint));
    return NextResponse.json(report, {
      headers: { "cache-control": "public, s-maxage=60, stale-while-revalidate=300" },
    });
  } catch {
    return NextResponse.json({ error: "Token not found" }, { status: 404 });
  }
}
