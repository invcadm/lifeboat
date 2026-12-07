import { NextResponse } from "next/server";
import { fixtureTokens } from "@/lib/fixtures";

export const dynamic = "force-static";

/** Token directory for the command palette. No external calls. */
export async function GET() {
  return NextResponse.json(
    fixtureTokens.map((t) => ({
      mint: t.mint,
      symbol: t.symbol,
      name: t.name,
    })),
    { headers: { "cache-control": "public, max-age=300" } },
  );
}
