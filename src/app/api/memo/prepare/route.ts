import { NextResponse } from "next/server";
import { solanaRpc } from "@/lib/helius";

export async function GET() {
  try {
    const result = await solanaRpc<{
      value: { blockhash: string; lastValidBlockHeight: number };
    }>("getLatestBlockhash", [{ commitment: "confirmed" }]);
    return NextResponse.json(result.value, {
      headers: { "cache-control": "no-store" },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "RPC unavailable" },
      { status: 502 },
    );
  }
}
