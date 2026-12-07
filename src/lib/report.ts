import {
  allocateTokens,
  buildCurve,
  capacityAtImpact,
  capacityPointAtImpact,
  crowdedExit,
  ecr,
  gradeFor,
  portfolioSpotPrice,
  withQuoteScale,
} from "./exit";
import {
  getOnchainToken,
  getTokenHolders,
  getTokenPools,
  isFixtureMode,
} from "./coingecko";
import { fixtureTokenSummary, fixtureTokens, findFixtureToken } from "./fixtures";
import type { ExitReport, PoolInput, TokenSummary } from "./types";
import { asArray, asNumber, asObject, asString, atPath } from "./json";

const NETWORK = "solana";
const DEFAULT_FEE_BPS = 30;

function toPoolInput(raw: unknown, mint: string, fallbackPrice: number): PoolInput {
  const p = asObject(raw);
  const a = asObject(p.attributes);
  const baseId = asString(atPath(p, ["relationships", "base_token", "data", "id"]));
  const isBase = baseId.toLowerCase().endsWith(mint.toLowerCase());
  // Use the token's market price for every pool so depth and valuation share
  // one basis. Pool-level prices for the same token can disagree by 10x+ on
  // thin or concentrated pools; mixing them makes exit > value.
  const price =
    fallbackPrice > 0
      ? fallbackPrice
      : asNumber(isBase ? a.base_token_price_usd : a.quote_token_price_usd);
  const reserveUsd = asNumber(a.reserve_in_usd);
  const quoteReserveUsd = reserveUsd / 2;
  const dex = asString(a.dex_id ?? atPath(p, ["relationships", "dex", "data", "id"]), "dex");
  const name = asString(a.name, dex);
  const clmm =
    /clmm|whirlpool|concentrated|dlmm/i.test(name) || /orca|meteora/i.test(dex);
  const feePct = asNumber(a.pool_fee_percentage);
  return {
    id: asString(a.address ?? p.id, name),
    dex: dex.replace(/-/g, " "),
    clmm,
    quoteReserveUsd,
    tokenReserve: price > 0 ? quoteReserveUsd / price : 0,
    feeBps: feePct > 0 ? feePct * 100 : DEFAULT_FEE_BPS,
    volume24hUsd: asNumber(atPath(a, ["volume_usd", "h24"])) || undefined,
    createdAt: asString(a.pool_created_at) || undefined,
  };
}

function top10FromHolders(raw: unknown): number | undefined {
  // Defensive: the API shape has changed before. Accept several shapes.
  const candidates = [
    atPath(raw, ["data", "attributes", "holders"]),
    atPath(raw, ["data", "holders"]),
    atPath(raw, ["holders"]),
    atPath(raw, ["data"]),
  ];
  const holders = candidates.find((c) => Array.isArray(c));
  if (!Array.isArray(holders)) return undefined;

  const pcts = holders
    .map((h) =>
      asNumber(
        asObject(h).percentage ??
          atPath(h, ["attributes", "percentage"]) ??
          asObject(h).share,
        NaN,
      ),
    )
    .filter((n) => Number.isFinite(n))
    .sort((a, b) => b - a)
    .slice(0, 10);
  if (pcts.length === 0) return undefined;
  return Math.min(100, pcts.reduce((a, b) => a + b, 0));
}

async function loadFromApi(mint: string): Promise<TokenSummary> {
  // All three calls are independent: overlap them instead of paying latency 3x.
  const [tokenRaw, poolsRaw, holdersRaw] = await Promise.all([
    getOnchainToken(NETWORK, mint),
    getTokenPools(NETWORK, mint),
    getTokenHolders(NETWORK, mint).catch(() => null),
  ]);
  const attr = asObject(atPath(tokenRaw, ["data", "attributes"]));
  const address = asString(attr.address, mint);
  const price = asNumber(attr.price_usd);

  const seenPools = new Set<string>();
  const pools = asArray(atPath(poolsRaw, ["data"]))
    .map((p) => toPoolInput(p, address, price))
    .filter((p) => {
      if (p.quoteReserveUsd <= 0 || p.tokenReserve <= 0 || seenPools.has(p.id)) {
        return false;
      }
      seenPools.add(p.id);
      return true;
    })
    .sort((a, b) => b.quoteReserveUsd - a.quoteReserveUsd)
    .slice(0, 5);

  const top10Pct = holdersRaw ? top10FromHolders(holdersRaw) : undefined;
  // The assumption list promises an FDV fallback when circulating cap is absent.
  const marketCap = asNumber(attr.market_cap_usd) || asNumber(attr.fdv_usd);

  return {
    mint: address,
    symbol: asString(attr.symbol, "TOKEN").toUpperCase(),
    name: asString(attr.name, "Token"),
    priceUsd: price,
    marketCapUsd: marketCap,
    fdvUsd: asNumber(attr.fdv_usd) || marketCap,
    top10HolderPct: top10Pct ?? 0,
    top10HolderKnown: top10Pct !== undefined,
    holderCount: asNumber(atPath(attr, ["holders", "count"])) || undefined,
    imageUrl: asString(attr.image_url) || undefined,
    pools,
  };
}

export async function getTokenSummary(query: string): Promise<TokenSummary> {
  const fixture = findFixtureToken(query);
  if (fixture) return fixtureTokenSummary(fixture);
  if (isFixtureMode()) {
    throw new Error(`Unknown token in demo dataset: ${query}`);
  }
  return loadFromApi(query);
}

export function buildReport(token: TokenSummary): ExitReport {
  const pools = token.pools.filter(
    (p) => p.quoteReserveUsd > 0 && p.tokenReserve > 0,
  );
  const anyClmm = pools.some((p) => p.clmm);

  const cap5 = capacityAtImpact(pools, 0.05);
  const cap10 = capacityAtImpact(pools, 0.1);
  const cap20 = capacityAtImpact(pools, 0.2);
  const cap35 = capacityAtImpact(pools, 0.35);

  const cap20Pess = anyClmm
    ? capacityAtImpact(withQuoteScale(pools, 0.5), 0.2)
    : cap20;
  const cap20Opt = anyClmm
    ? capacityAtImpact(withQuoteScale(pools, 1.0), 0.2)
    : cap20;

  const ecrBase = ecr(cap20, token.marketCapUsd);
  const crowd = crowdedExit(token.top10HolderPct, token.marketCapUsd, cap20);
  // Pool share of the 20%-impact capacity, from the optimal allocation.
  const at20 = capacityPointAtImpact(pools, 0.2);
  const alloc = new Map<string, number>();
  for (const a of allocateTokens(pools, at20.tokensIn)) {
    alloc.set(a.poolId, a.usdOut);
  }

  const poolTable = pools.map((p) => ({
    id: p.id,
    dex: p.dex,
    reserveUsd: p.quoteReserveUsd * 2,
    feeBps: p.feeBps,
    clmm: p.clmm,
    shareOfCapacity: at20.usdOut > 0 ? (alloc.get(p.id) ?? 0) / at20.usdOut : 0,
  }));

  return {
    token,
    spotPriceUsd: portfolioSpotPrice(pools),
    capacity: {
      at5Pct: cap5,
      at10Pct: cap10,
      at20Pct: cap20,
      at35Pct: cap35,
      at20PctPessimistic: cap20Pess,
      at20PctOptimistic: cap20Opt,
    },
    ecr: ecrBase,
    ecrRange: [
      ecr(cap20Pess, token.marketCapUsd),
      ecr(cap20Opt, token.marketCapUsd),
    ],
    crowdedExit: {
      ...crowd,
      top10Known: token.top10HolderKnown !== false,
    },
    grade: gradeFor(ecrBase, crowd.squeeze),
    curve: buildCurve(pools),
    poolTable,
    generatedAt: new Date().toISOString(),
    assumptions: [
      "Quote reserve assumed to be 50% of pool reserve when only total reserve_in_usd is exposed.",
      "Concentrated-liquidity pools are approximated as constant product; the range shows 0.5×–1× effective depth.",
      "Default fee 30 bps where the API does not expose the pool fee tier.",
      "Exit capacity is an estimate, not a quote: no MEV, priority fees or routing beyond these pools.",
      "Top-10 holder share comes from CoinGecko (top 40 holders max on Solana).",
      "When holder concentration is unavailable, the crowded-exit gauge is hidden rather than shown as safe.",
      "ECR uses circulating market cap; falls back to FDV when circulating cap is unavailable.",
    ],
  };
}

export async function getExitReport(query: string): Promise<ExitReport> {
  const token = await getTokenSummary(query);
  return buildReport(token);
}

export function getBoard(): ExitReport[] {
  return fixtureTokens.map((t) => buildReport(fixtureTokenSummary(t)));
}
