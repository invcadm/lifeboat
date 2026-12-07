# Lifeboat

**Market cap is a rumor. Exit capacity is the truth.**

A Solana holder sees a $40M market cap on every site. Lifeboat asks a different question: how many dollars can actually leave that token before the price gives way? It routes a hypothetical sale across every pool the token trades in, applies each pool's reserves and fee, and reports the USD exitable before −5 / −10 / −20 / −35% average price impact.

Built for the **Long Tail** hackathon (Coingecko API × Superteam, Solana), Analytics, Data & Media track.

![Exit board](docs/exit-board.png)
![Token exit report](docs/token-report.png)
![Wallet exit check](docs/wallet.png)

---

## What it does

- **Exit report for any Solana mint** (demo dataset offline, live Coingecko onchain data with an API key).
- **Impact ladder**: exitable USD at −5%, −10%, −20%, −35%.
- **Exit Capacity Ratio (ECR)**: capacity@−20% ÷ market cap. The one number to remember.
- **Exit curve**: USD out vs price impact, with optimal multi-pool routing.
- **Crowded-exit heuristic**: top-10 holders' queue vs available capacity.
- **Grade A–F** from ECR and crowding.
- **Share card** (OG image) and JSON API for every report.
- **CLMM honesty**: concentrated-liquidity pools are shown as a pessimistic/optimistic ECR range, never as fake precision.

## Quickstart

```bash
npm install
cp .env.example .env   # no key needed: fixtures are the default without a key
npm run dev
```

Open http://localhost:3000. Try the symbol `DEMO` or any mint from the Exit Board.

With a Coingecko Pro key:

```bash
# .env
COINGECKO_API_KEY=cg-pro-your-key
USE_FIXTURES=0
```

`USE_FIXTURES=1` forces the bundled demo dataset (offline, no key, stable for demos).

## Scripts

| Command | What |
|---|---|
| `npm run dev` | Next.js dev server |
| `npm run build` | Production build + type check + lint |
| `npm start` | Production server |
| `npm run lint` | ESLint |
| `npm test` | Vitest: exit simulator, routing, capacity, scoring, wallet assessment, receipt digest |

## Architecture

```
Browser (Next.js App Router)
 ├─ /                      Exit Board, hero stat, search
 ├─ /token/[mint]          Exit report, ladder, curve, pools, share
 ├─ /wallet                Wallet connect, SPL balances, personal exit check
 ├─ /methodology           Formulas, data sources, limits
 ├─ /api/exit/[mint]       JSON report
 ├─ /api/wallet/[owner]    Wallet holdings + per-position exit assessment
 ├─ /api/receipt/[mint]    Canonical snapshot + SHA-256 digest + memo
 ├─ /api/memo/prepare      Recent blockhash for the receipt transaction
 ├─ /api/memo/verify/[sig] Read a stamped memo back from Solana
 └─ /api/og/exit/[mint]    1200×630 share card (next/og)

lib/
 ├─ exit.ts       pure math: allocation, sale simulation, capacity, ECR, grade, curve
 ├─ report.ts     token resolution (fixtures or Coingecko) -> ExitReport
 ├─ coingecko.ts  rate-limited, cached Pro API client
 ├─ cache.ts      SWR + single-flight in-memory cache
 ├─ fixtures.ts   demo dataset (8 Solana tokens)
 ├─ helius.ts     Solana JSON-RPC client
 ├─ wallet.ts     position assessment + wallet summary
 ├─ receipt.ts    canonical snapshot, SHA-256 digest, memo build/parse
 └─ json.ts       safe accessors for untrusted API JSON
```

The exit engine is pure TypeScript with no network dependency, which is why it is unit tested.

## How Coingecko API is used

| Endpoint | Powers |
|---|---|
| `GET /onchain/networks/solana/tokens/{mint}` | Token identity, price, market cap, FDV |
| `GET /onchain/networks/solana/tokens/{mint}/pools` | Every pool, its reserves and age → the entire exit simulation |
| `GET /onchain/networks/solana/tokens/{mint}/holders` | Top-10 concentration → crowded-exit heuristic |
| `GET /onchain/wallets/{address}/balances` | SPL balances for the wallet dashboard |
| `GET /simple/price` | SOL reference price |

`coingecko.ts` also exposes helpers for pool info/OHLCV, megafilter, coins markets and batched token prices; they are not wired into the current UI.

**Data by CoinGecko.** Attribution is also shown in the UI, per the attribution guide.

## How Solana is used

- The entire dataset is **Solana onchain** pool and token data (network id `solana`).
- **Wallet dashboard** (`/wallet`): connect Phantom (or any injected Solana provider), read SPL balances from Coingecko's onchain wallet endpoint plus the SOL balance over Helius RPC (`getBalance`), then simulate exiting each position into its real pools. Reading a wallet is read-only: no custody, and no transaction is sent.
- A bundled demo portfolio (`/wallet` → "Try demo portfolio") shows the flow without a wallet.
- **Onchain receipt**: the report is canonicalized to deterministic JSON, SHA-256 hashed, and stamped in a Solana Memo transaction (`lifeboat:v1:<mint>:<digest>:<timestamp>`) signed by the user's wallet. The snapshot can be downloaded, and anyone can re-hash it and compare with the memo; `/api/memo/verify/<signature>` reads the memo back from chain. This makes a shared report tamper-evident.
- The product is read-only: no custody, no transactions beyond the optional memo, no program.

## Methodology (short)

For a pool with token reserve `T`, USD quote reserve `Q` and fee `f`, selling `Δ` tokens yields:

```
Δ'  = Δ · (1 − f)
out = Q · Δ' / (T + Δ')
impact = 1 − (out / Δ) / (Q / T)
```

A sale is split across pools so every pool ends at the same marginal price (bisection on λ):

```
Δ' = sqrt(Q · T · f / λ) − T
```

Capacity at impact `L` is the largest USD out whose impact stays within `L`. `ECR = capacity@20% / market cap`. Full detail at `/methodology`.

### Assumptions & limits

- Quote reserve assumed to be 50% of pool reserve when the API exposes only `reserve_in_usd`.
- CLMM pools approximated as constant product with a 0.5×–1× depth range.
- Default fee 30 bps when the API does not expose the fee tier.
- Estimates, not quotes: no MEV, priority fees or cross-venue routing. Not financial advice.

## Demo dataset

Eight fictional Solana tokens with realistic pool structures, so the app runs without a key. Clearly labeled "Demo dataset" in the UI. The Exit Board is a sample board; any mint can be searched for live data when a key is configured.

## Roadmap

- [x] Exit simulator + multi-pool routing + tests
- [x] Exit Board, token report, impact ladder, exit curve, share card, JSON API
- [x] Methodology page
- [x] Wallet connect + SPL balances → personal exit dashboard
- [x] Onchain memo receipt for shared reports
- [ ] Blink "Check exit"

## License

MIT
