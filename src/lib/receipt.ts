import type { ExitReport } from "./types";

export const MEMO_PREFIX = "lifeboat:v1";

export interface ReceiptSnapshot {
  v: 1;
  mint: string;
  symbol: string;
  name: string;
  generatedAt: string;
  spotPriceUsd: number;
  marketCapUsd: number;
  capacity: {
    at5Pct: number;
    at10Pct: number;
    at20Pct: number;
    at35Pct: number;
    at20PctPessimistic: number;
    at20PctOptimistic: number;
  };
  ecr: number;
  grade: string;
  crowded: {
    top10HolderPct: number;
    top10Known: boolean;
    queueUsd: number;
    squeeze: number;
  };
  pools: Array<{
    id: string;
    dex: string;
    reserveUsd: number;
    feeBps: number;
    clmm: boolean;
  }>;
  assumptions: string[];
}

export interface ParsedMemo {
  mint: string;
  digest: string;
  stampedAt: string;
  raw: string;
}

const usd = (n: number) => (Number.isFinite(n) ? Number(n.toFixed(2)) : 0);
const ratio = (n: number) =>
  Number.isFinite(n) ? Number(n.toPrecision(8)) : 0;
const price = (n: number) =>
  Number.isFinite(n) ? Number(n.toPrecision(10)) : 0;

export function snapshotFromReport(report: ExitReport): ReceiptSnapshot {
  const { token, capacity, crowdedExit } = report;
  return {
    v: 1,
    mint: token.mint,
    symbol: token.symbol,
    name: token.name,
    generatedAt: report.generatedAt,
    spotPriceUsd: price(report.spotPriceUsd),
    marketCapUsd: usd(token.marketCapUsd),
    capacity: {
      at5Pct: usd(capacity.at5Pct),
      at10Pct: usd(capacity.at10Pct),
      at20Pct: usd(capacity.at20Pct),
      at35Pct: usd(capacity.at35Pct),
      at20PctPessimistic: usd(capacity.at20PctPessimistic),
      at20PctOptimistic: usd(capacity.at20PctOptimistic),
    },
    ecr: ratio(report.ecr),
    grade: report.grade,
    crowded: {
      top10HolderPct: ratio(crowdedExit.top10HolderPct),
      top10Known: crowdedExit.top10Known,
      queueUsd: usd(crowdedExit.queueUsd),
      squeeze: Number.isFinite(crowdedExit.squeeze)
        ? Number(crowdedExit.squeeze.toPrecision(8))
        : -1,
    },
    pools: report.poolTable.map((p) => ({
      id: p.id,
      dex: p.dex,
      reserveUsd: usd(p.reserveUsd),
      feeBps: p.feeBps,
      clmm: p.clmm,
    })),
    assumptions: report.assumptions,
  };
}

/** Deterministic JSON: object keys sorted at every depth. */
export function canonicalize(value: unknown): string {
  if (Array.isArray(value)) {
    // Match JSON.stringify: undefined array slots become null.
    return `[${value.map((v) => canonicalize(v === undefined ? null : v)).join(",")}]`;
  }
  if (value !== null && typeof value === "object") {
    const obj = value as Record<string, unknown>;
    // Match JSON.stringify: keys holding undefined are omitted entirely.
    return `{${Object.keys(obj)
      .sort()
      .filter((k) => obj[k] !== undefined)
      .map((k) => `${JSON.stringify(k)}:${canonicalize(obj[k])}`)
      .join(",")}}`;
  }
  return JSON.stringify(value) ?? "null";
}

export async function sha256Hex(text: string): Promise<string> {
  const data = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(digest)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function buildReceipt(report: ExitReport) {
  const snapshot = snapshotFromReport(report);
  const canonicalJson = canonicalize(snapshot);
  const digest = await sha256Hex(canonicalJson);
  const memo = `${MEMO_PREFIX}:${snapshot.mint}:${digest}:${snapshot.generatedAt}`;
  return { snapshot, canonicalJson, digest, memo };
}

export function parseMemo(memo: string): ParsedMemo | null {
  const m = memo.match(
    /^lifeboat:v1:([1-9A-HJ-NP-Za-km-z]{32,44}):([0-9a-f]{64}):(.+)$/,
  );
  if (!m) return null;
  return { mint: m[1], digest: m[2], stampedAt: m[3], raw: memo };
}
