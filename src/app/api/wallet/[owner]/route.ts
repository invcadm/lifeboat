import { NextResponse } from "next/server";
import {
  getSimplePrice,
  getWalletBalances,
} from "@/lib/coingecko";
import { asArray, asNumber, asObject, asString, atPath } from "@/lib/json";
import { getTokenSummary } from "@/lib/report";
import {
  assessHolding,
  buildDemoWallet,
  summarizeWallet,
  unassessedHolding,
  type WalletHolding,
} from "@/lib/wallet";

export const runtime = "nodejs";

const WSOL = "So11111111111111111111111111111111111111112";
const OWNER_RE = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

async function rpc<T>(method: string, params: unknown[]): Promise<T> {
  const url = process.env.HELIUS_RPC_URL;
  if (!url) throw new Error("HELIUS_RPC_URL is not configured");
  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) throw new Error(`Solana RPC HTTP ${res.status}`);
  const json = (await res.json()) as {
    result?: T;
    error?: { message?: string };
  };
  if (json.error) throw new Error(json.error.message ?? "Solana RPC error");
  if (json.result === undefined) throw new Error("Empty Solana RPC result");
  return json.result;
}

interface WalletBalance {
  mint: string;
  symbol: string;
  amount: number;
  priceUsd: number;
  valueUsd: number;
}

function parseWalletBalances(raw: unknown): WalletBalance[] {
  const balances = asArray(atPath(raw, ["data", "attributes", "balances"]));
  return balances
    .map((b) => {
      const o = asObject(b);
      const amount = asNumber(o.balance);
      const priceUsd = asNumber(o.price_usd);
      return {
        mint: asString(o.address),
        symbol: asString(o.symbol),
        amount,
        priceUsd,
        valueUsd: asNumber(o.value_usd) || amount * priceUsd,
      };
    })
    .filter((b) => b.mint && b.amount > 0);
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ owner: string }> },
) {
  const { owner } = await params;
  const decoded = decodeURIComponent(owner);

  if (decoded === "demo") {
    return NextResponse.json(buildDemoWallet());
  }
  if (!OWNER_RE.test(decoded)) {
    return NextResponse.json(
      { error: "Invalid Solana wallet address" },
      { status: 400 },
    );
  }

  try {
    const [balancesRaw, lamports] = await Promise.all([
      getWalletBalances("solana", decoded, { per_page: 100, sort: "value_usd_desc" }),
      rpc<{ value: number }>("getBalance", [decoded]),
    ]);

    let solPrice = 0;
    try {
      const raw = await getSimplePrice("solana", "usd");
      solPrice = asNumber(atPath(raw, ["solana", "usd"]));
    } catch {
      // SOL still counts as a holding, just valued at 0 if pricing fails.
    }

    const solBalance = lamports.value / 1e9;
    const candidates = parseWalletBalances(balancesRaw)
      .filter((b) => b.mint !== WSOL && b.valueUsd >= 0.5)
      .sort((a, b) => b.valueUsd - a.valueUsd)
      .slice(0, 25);

    const ASSESS_SLOTS = 4;
    const toAssess = candidates.slice(0, ASSESS_SLOTS);
    const rest = candidates.slice(ASSESS_SLOTS);

    const settled = await Promise.allSettled(
      toAssess.map(async (c) => {
        const token = await getTokenSummary(c.mint);
        if (token.pools.length === 0) throw new Error("No pools");
        if (!token.priceUsd) token.priceUsd = c.priceUsd;
        return assessHolding(token, c.amount);
      }),
    );

    const holdings: WalletHolding[] = [];
    settled.forEach((r, i) => {
      const c = toAssess[i];
      holdings.push(
        r.status === "fulfilled"
          ? r.value
          : unassessedHolding({
              mint: c.mint,
              amount: c.amount,
              priceUsd: c.priceUsd,
              symbol: c.symbol,
            }),
      );
    });
    for (const c of rest) {
      holdings.push(
        unassessedHolding({
          mint: c.mint,
          amount: c.amount,
          priceUsd: c.priceUsd,
          symbol: c.symbol,
        }),
      );
    }

    const report = summarizeWallet({
      owner: decoded,
      isDemo: false,
      holdings,
      solBalance,
      solValueUsd: solBalance * solPrice,
    });
    return NextResponse.json(report, {
      headers: { "cache-control": "private, max-age=30" },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Wallet lookup failed" },
      { status: 502 },
    );
  }
}
