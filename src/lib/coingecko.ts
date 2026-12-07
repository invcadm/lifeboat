import { cache } from "./cache";

const BASE_URL = (
  process.env.COINGECKO_API_BASE ?? "https://pro-api.coingecko.com/api/v3"
).replace(/\/+$/, "");
const API_KEY = process.env.COINGECKO_API_KEY;

/** HTTP failure from CoinGecko. 4xx (except 429) is not worth retrying. */
class HttpError extends Error {
  constructor(
    readonly status: number,
    body: string,
  ) {
    super(`Coingecko ${status}${body ? `: ${body.slice(0, 200)}` : ""}`);
    this.name = "CoingeckoHttpError";
  }

  get retryable(): boolean {
    return this.status === 429 || this.status >= 500;
  }
}

export function hasApiKey(): boolean {
  return Boolean(API_KEY);
}

export function isFixtureMode(): boolean {
  return process.env.USE_FIXTURES === "1" || !API_KEY;
}

/** Token bucket: max 6 requests/second by default (Analyst allows 500 RPM). */
class RateLimiter {
  private tokens: number;
  private last: number;
  constructor(
    private capacity = 6,
    private refillPerSec = 6,
  ) {
    this.tokens = capacity;
    this.last = Date.now();
  }
  async acquire(): Promise<void> {
    for (;;) {
      const now = Date.now();
      const elapsed = (now - this.last) / 1000;
      this.tokens = Math.min(
        this.capacity,
        this.tokens + elapsed * this.refillPerSec,
      );
      this.last = now;
      if (this.tokens >= 1) {
        this.tokens -= 1;
        return;
      }
      const waitMs = Math.ceil(((1 - this.tokens) / this.refillPerSec) * 1000);
      await new Promise((r) => setTimeout(r, Math.max(waitMs, 20)));
    }
  }
}

const limiter = new RateLimiter();

async function fetchJson(
  path: string,
  ttlMs: number,
  params?: Record<string, string | number | undefined>,
): Promise<unknown> {
  // Canonical parameter order keeps cache keys stable across call sites.
  const entries = Object.entries(params ?? {})
    .filter(([, v]) => v !== undefined && v !== "")
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  const qs = new URLSearchParams();
  for (const [k, v] of entries) qs.set(k, String(v));
  const query = qs.toString();
  const url = `${BASE_URL}${path}${query ? `?${query}` : ""}`;
  const key = `cg:${path}:${query}`;

  return cache.wrap<unknown>(key, ttlMs, async () => {
    let lastErr: unknown;
    for (let attempt = 0; attempt < 3; attempt++) {
      await limiter.acquire();
      try {
        const res = await fetch(url, {
          headers: {
            accept: "application/json",
            ...(API_KEY ? { "x-cg-pro-api-key": API_KEY } : {}),
          },
          signal: AbortSignal.timeout(20_000),
        });
        if (!res.ok) {
          throw new HttpError(res.status, await res.text());
        }
        return (await res.json()) as unknown;
      } catch (err) {
        lastErr = err;
        const retryable = !(err instanceof HttpError) || err.retryable;
        if (!retryable || attempt === 2) break;
        await new Promise((r) => setTimeout(r, 1000 * 2 ** attempt));
      }
    }
    throw lastErr;
  });
}

/* ------------------------------ endpoint wrappers ------------------------------ */

// Path segments come from user input (mints) and must not inject URL syntax.
const seg = encodeURIComponent;

export function getOnchainToken(network: string, address: string) {
  return fetchJson(`/onchain/networks/${seg(network)}/tokens/${seg(address)}`, 5 * 60_000, {
    include: "top_pools",
  });
}

export function getTokenPools(network: string, address: string) {
  return fetchJson(
    `/onchain/networks/${seg(network)}/tokens/${seg(address)}/pools`,
    60_000,
  );
}

export function getPoolInfo(network: string, poolAddress: string) {
  return fetchJson(
    `/onchain/networks/${seg(network)}/pools/${seg(poolAddress)}/info`,
    2 * 60_000,
  );
}

export function getTokenHolders(network: string, address: string) {
  return fetchJson(
    `/onchain/networks/${seg(network)}/tokens/${seg(address)}/top_holders`,
    10 * 60_000,
  );
}

export function getPoolOhlcv(network: string, poolAddress: string) {
  return fetchJson(
    `/onchain/networks/${seg(network)}/pools/${seg(poolAddress)}/ohlcv/hour`,
    5 * 60_000,
    { aggregate: 1, limit: 168 },
  );
}

export function getMegafilter(
  params: Record<string, string | number | undefined>,
) {
  return fetchJson(`/onchain/pools/megafilter`, 60_000, {
    networks: "solana",
    ...params,
  });
}

export function getCoinMarkets(
  params: Record<string, string | number | undefined>,
) {
  return fetchJson(`/coins/markets`, 2 * 60_000, {
    vs_currency: "usd",
    ...params,
  });
}

export function getWalletBalances(
  network: string,
  address: string,
  params: Record<string, string | number | undefined> = {},
) {
  return fetchJson(`/onchain/wallets/${seg(address)}/balances`, 60_000, {
    networks: network,
    ...params,
  });
}

export function getSimplePrice(ids: string, vsCurrency = "usd") {
  return fetchJson(`/simple/price`, 30_000, {
    ids,
    vs_currencies: vsCurrency,
    include_last_updated_at: "true",
  });
}

export function getSimpleTokenPrice(
  platform: string,
  addresses: string[],
  vsCurrency = "usd",
) {
  return fetchJson(`/simple/token_price/${seg(platform)}`, 45_000, {
    contract_addresses: addresses.join(","),
    vs_currencies: vsCurrency,
    include_24hr_vol: "true",
    include_market_cap: "true",
  });
}
