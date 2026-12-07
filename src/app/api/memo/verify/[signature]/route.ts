import { NextResponse } from "next/server";
import { solanaRpc } from "@/lib/helius";
import { asArray, atPath } from "@/lib/json";
import { parseMemo } from "@/lib/receipt";

const SIGNATURE_RE = /^[1-9A-HJ-NP-Za-km-z]{64,88}$/;

interface ParsedTransaction {
  slot: number;
  blockTime: number | null;
  transaction: { message: { instructions: unknown[] } };
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ signature: string }> },
) {
  const { signature } = await params;
  if (!SIGNATURE_RE.test(signature)) {
    return NextResponse.json({ error: "Invalid transaction signature" }, { status: 400 });
  }

  try {
    const tx = await solanaRpc<ParsedTransaction | null>("getTransaction", [
      signature,
      { encoding: "jsonParsed", maxSupportedTransactionVersion: 0, commitment: "confirmed" },
    ]);
    if (!tx) {
      return NextResponse.json(
        { error: "Transaction not found or not confirmed yet" },
        { status: 404 },
      );
    }

    const memos: string[] = [];
    for (const ix of asArray(atPath(tx, ["transaction", "message", "instructions"]))) {
      const parsed = atPath(ix, ["parsed"]);
      if (typeof parsed === "string") memos.push(parsed);
    }
    const memo = memos.find((m) => m.startsWith("lifeboat:v1")) ?? null;

    return NextResponse.json({
      signature,
      slot: tx.slot,
      blockTime: tx.blockTime,
      memo,
      parsed: memo ? parseMemo(memo) : null,
      solscan: `https://solscan.io/tx/${signature}`,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Verification failed";
    const notFound = /not found|could not find|invalid param/i.test(message);
    return NextResponse.json(
      { error: message },
      { status: notFound ? 404 : 502 },
    );
  }
}
