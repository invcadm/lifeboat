<div align="center">

# Lifeboat

**Market cap is a rumor. Exit capacity is the truth.**

How many dollars can actually leave a Solana token before the price gives way.

[![Long Tail 2026](https://img.shields.io/badge/Long_Tail_2026-Analytics-0a0a09?style=flat-square&labelColor=f6f5f0&color=0a0a09)](https://superteam.fun/earn/hackathon/long-tail)
[![Data by CoinGecko](https://img.shields.io/badge/Data_by-CoinGecko-0a0a09?style=flat-square&labelColor=f6f5f0&color=0a0a09)](https://www.coingecko.com)
[![Built on Solana](https://img.shields.io/badge/Built_on-Solana-0a0a09?style=flat-square&labelColor=f6f5f0&color=0a0a09)](https://solana.com)
[![MIT](https://img.shields.io/badge/License-MIT-0a0a09?style=flat-square&labelColor=f6f5f0&color=0a0a09)](#license)

**[Live app →](https://lifeboat-hellojarvas19s-projects.vercel.app)**

<img src="docs/exit-board.jpg" alt="Lifeboat exit board" width="100%" />

</div>

---

## The problem

A token shows a $40M market cap on every site. That number is price × supply.

It says nothing about how much cash the market will absorb at that price. A wallet holding 60% of a thin pool is rich on paper and trapped in practice. Every dashboard shows the price. None show the door.

**Lifeboat measures the door.**

---

## What it does

- **Exit capacity** — the USD that can leave a token before −5 / −10 / −20 / −35% average impact, across every pool it trades in.
- **Exit Capacity Ratio (ECR)** — capacity@−20% ÷ market cap. One number you can repeat.
- **Crowded exit** — the insider queue versus available capacity.
- **Wallet check** — connect, and every position is marked at what it would realize, not what it quotes.
- **Onchain receipt** — the report is hashed and stamped in a Solana memo, so a shared number can't be edited after the fact.

No custody. No transactions beyond the optional memo. Estimates, not quotes.

---

## The 3D read

The hero is the argument: four plates stacked in perspective.

> Market cap → pool depth → exitable → what you keep

Each plate is the same token at a different level of honesty. The stack tilts toward you on hover, because that is the whole thesis — the number you were shown is only the top layer.

<table>
<tr>
<td width="50%"><img src="docs/design-intro.jpg" alt="Blueprint intro" /></td>
<td width="50%"><img src="docs/design-method.jpg" alt="Pools converge into one number" /></td>
</tr>
<tr>
<td><sub><b>Blueprint intro.</b> First visit draws the page as a technical sketch — rails, measured blocks, cursors — then the sheet lifts.</sub></td>
<td><sub><b>Five pools in, one number out.</b> Rails draw on entry, then a dashed pulse keeps flowing.</sub></td>
</tr>
</table>

<img src="docs/token-report.jpg" alt="Token exit report" width="100%" />

The visual language is monochrome and editorial on purpose: paper, ink, and data. No gradient. No glow. Instrument Sans for voice, Instrument Serif for emphasis, IBM Plex Mono for every figure.

<img src="docs/wallet.jpg" alt="Wallet exit check" width="100%" />

---

## Quickstart

```bash
npm install
cp .env.example .env     # optional: without a key it runs on the demo dataset
npm run dev
```

Open http://localhost:3000 and try `DEMO`.

With live data:

```env
COINGECKO_API_KEY=your_pro_key
USE_FIXTURES=0
HELIUS_RPC_URL=https://mainnet.helius-rpc.com/?api-key=...
```

`USE_FIXTURES=1` forces the bundled dataset — no key, no network, stable for demos.

---

## How it works

```
Browser
 ├─ /                 exit board, search, ⌘K
 ├─ /token/[mint]     exit report, ladder, curve, pools, share, stamp
 └─ /wallet           connect, read balances, assess each position

Server
 ├─ lib/exit.ts       pure math: allocation, sale simulation, capacity, ECR
 ├─ lib/report.ts     token → ExitReport
 ├─ lib/coingecko.ts  rate-limited Pro client (6 rps, SWR cache, retries)
 └─ api/*             exit · wallet · receipt · memo · og
```

The exit engine is pure TypeScript with no network dependency, which is why it is unit tested.

### CoinGecko API

| Endpoint | Powers |
|---|---|
| `/onchain/networks/solana/tokens/{mint}` | identity, price, market cap |
| `…/tokens/{mint}/pools` | every pool, reserves, age → the simulation |
| `…/tokens/{mint}/top_holders` | top-10 concentration → crowded exit |
| `…/pools/{pool}/info` · `ohlcv` | fee tier, price context |
| `/onchain/wallets/{owner}/balances` | wallet holdings in one call |
| `/simple/price` · `/simple/token_price` | USD marks |

### Solana

- All depth data is Solana onchain (`solana` network id).
- Wallet balances over Helius RPC (`getBalance`) plus CoinGecko's SPL balances.
- Receipts are Memo program transactions: `lifeboat:v1:<mint>:<sha256>:<timestamp>`, signed by the user. `/api/memo/verify/<signature>` reads it back from chain.

### The math

For a pool with token reserve `T`, quote reserve `Q` and fee `f`, selling `Δ`:

```
Δ' = Δ · (1 − f)
out = Q · Δ' / (T + Δ')
impact = 1 − (out / Δ) / (Q / T)
```

A sale splits so every pool ends at the same marginal price (bisection on λ):

```
Δ' = √(Q · T · f / λ) − T
```

Capacity is the largest USD out inside an impact budget. `ECR = capacity@−20% / market cap`.

---

## Scripts

| Command | |
|---|---|
| `npm run dev` | dev server |
| `npm run build` | production build + type check + lint |
| `npm test` | 45 tests: simulation, routing, capacity, wallet, receipts |
| `npm run lint` | ESLint |

---

## Limits

- Estimates, not quotes. No MEV, priority fees or cross-venue routing.
- Reserves are a snapshot; 50/50 USD split assumed when only total reserve is exposed.
- Concentrated liquidity is approximated as constant product with a 0.5×–1× depth range.
- Holder concentration uses the top 40 holders on Solana.
- Not financial advice.

---

<div align="center">
<sub>Data by CoinGecko · Built on Solana · MIT</sub>
</div>

## License

MIT
