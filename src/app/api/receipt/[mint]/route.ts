import { NextResponse } from "next/server";
import { buildReceipt } from "@/lib/receipt";
import { getExitReport } from "@/lib/report";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ mint: string }> },
) {
  const { mint } = await params;
  try {
    const report = await getExitReport(decodeURIComponent(mint));
    const receipt = await buildReceipt(report);
    return NextResponse.json(receipt, {
      headers: { "cache-control": "no-store" },
    });
  } catch {
    return NextResponse.json({ error: "Token not found" }, { status: 404 });
  }
}
