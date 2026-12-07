import { describe, expect, it } from "vitest";
import {
  allocateTokens,
  buildCurve,
  capacityAtImpact,
  crowdedExit,
  ecr,
  gradeFor,
  portfolioSpotPrice,
  simulateSale,
  spotPrice,
  withQuoteScale,
} from "./exit";
import type { PoolInput } from "./types";

function pool(over: Partial<PoolInput> = {}): PoolInput {
  return {
    id: "p1",
    dex: "Raydium",
    clmm: false,
    quoteReserveUsd: 1_000_000,
    tokenReserve: 250_000_000,
    feeBps: 30,
    ...over,
  };
}

describe("spot price", () => {
  it("is quote reserve over token reserve", () => {
    expect(spotPrice(pool())).toBeCloseTo(0.004, 12);
    expect(portfolioSpotPrice([pool()])).toBeCloseTo(0.004, 12);
  });
});

describe("simulateSale", () => {
  it("matches the hand-computed constant-product result with fees", () => {
    // Q=1e6, T=2.5e8, f=0.997, sell 1e6 tokens -> Δ'=997,000
    // out = 1e6*997000/(250e6+997000) = 3972.15903...
    const s = simulateSale([pool()], 1_000_000);
    expect(s.usdOut).toBeCloseTo(3972.15903, 2);
    expect(s.avgPrice).toBeCloseTo(0.00397215903, 9);
    expect(s.impact).toBeCloseTo(0.00696024, 5);
  });

  it("charges fees: zero fee returns more than 30 bps fee", () => {
    const withFee = simulateSale([pool()], 1_000_000).usdOut;
    const noFee = simulateSale([pool({ feeBps: 0 })], 1_000_000).usdOut;
    expect(noFee).toBeGreaterThan(withFee);
  });

  it("routes across two pools better than one", () => {
    const one = simulateSale([pool()], 5_000_000).usdOut;
    const two = simulateSale([pool(), pool({ id: "p2" })], 5_000_000).usdOut;
    expect(two).toBeGreaterThan(one);
  });

  it("equalises marginal price across pools", () => {
    const pools = [pool(), pool({ id: "p2", quoteReserveUsd: 400_000, tokenReserve: 90_000_000 })];
    // Big enough that both pools are used.
    const alloc = allocateTokens(pools, 20_000_000);
    const marg = (p: PoolInput, tokensIn: number) => {
      const dp = tokensIn * (1 - p.feeBps / 10_000);
      return ((1 - p.feeBps / 10_000) * p.quoteReserveUsd * p.tokenReserve) /
        (p.tokenReserve + dp) ** 2;
    };
    const m1 = marg(pools[0], alloc[0].tokensIn);
    const m2 = marg(pools[1], alloc[1].tokensIn);
    expect(Math.abs(m1 - m2) / m1).toBeLessThan(1e-6);
  });

  it("is monotone: more tokens sold never returns less USD", () => {
    const a = simulateSale([pool()], 1_000_000).usdOut;
    const b = simulateSale([pool()], 1_100_000).usdOut;
    expect(b).toBeGreaterThan(a);
  });
});

describe("capacityAtImpact", () => {
  const pools = [pool(), pool({ id: "p2", quoteReserveUsd: 800_000, tokenReserve: 200_000_000 })];

  it("is monotone in the impact budget", () => {
    const c5 = capacityAtImpact(pools, 0.05);
    const c10 = capacityAtImpact(pools, 0.1);
    const c20 = capacityAtImpact(pools, 0.2);
    const c35 = capacityAtImpact(pools, 0.35);
    expect(c5).toBeLessThan(c10);
    expect(c10).toBeLessThan(c20);
    expect(c20).toBeLessThan(c35);
  });

  it("returns zero without pools", () => {
    expect(capacityAtImpact([], 0.2)).toBe(0);
  });

  it("reduces capacity when effective depth is haircut", () => {
    const clmmPools = [
      pool({ clmm: true }),
      pool({ id: "p2", clmm: true, quoteReserveUsd: 800_000, tokenReserve: 200_000_000 }),
    ];
    const base = capacityAtImpact(clmmPools, 0.2);
    const pess = capacityAtImpact(withQuoteScale(clmmPools, 0.5), 0.2);
    expect(pess).toBeLessThan(base);
  });
});

describe("degenerate inputs", () => {
  it("ignores pools without usable reserves when pricing", () => {
    const valid = pool();
    expect(
      portfolioSpotPrice([valid, pool({ id: "neg", quoteReserveUsd: -1_000_000 })]),
    ).toBeCloseTo(spotPrice(valid), 12);
    expect(
      portfolioSpotPrice([valid, pool({ id: "zeroT", tokenReserve: 0 })]),
    ).toBeCloseTo(spotPrice(valid), 12);
    expect(portfolioSpotPrice([pool({ quoteReserveUsd: 0 })])).toBe(0);
    expect(spotPrice(pool({ quoteReserveUsd: -5 }))).toBe(0);
  });

  it("does not propagate NaN from a bad pool", () => {
    const sale = simulateSale([pool({ quoteReserveUsd: NaN })], 1_000);
    expect(sale.impact).toBe(0);
    expect(sale.usdOut).toBe(0);
    expect(sale.avgPrice).toBe(0);
  });

  it("rejects non-finite sale sizes", () => {
    expect(simulateSale([pool()], Infinity)).toEqual({
      tokensIn: 0,
      usdOut: 0,
      avgPrice: 0,
      impact: 0,
    });
    expect(allocateTokens([pool()], NaN)).toEqual([]);
    expect(allocateTokens([], 1_000)).toEqual([]);
  });

  it("handles fee extremes without NaN", () => {
    for (const feeBps of [0, 100, 10_000, 20_000, NaN]) {
      const sale = simulateSale([pool({ feeBps })], 1_000_000);
      expect(Number.isFinite(sale.usdOut)).toBe(true);
      expect(sale.usdOut).toBeGreaterThanOrEqual(0);
      expect(Number.isFinite(sale.impact)).toBe(true);
      expect(sale.impact).toBeGreaterThanOrEqual(0);
      expect(sale.impact).toBeLessThanOrEqual(1);
    }
    expect(simulateSale([pool({ feeBps: 10_000 })], 1_000_000).usdOut).toBe(0);
    // A negative fee is nonsense; it must not pay the seller more than no fee.
    expect(simulateSale([pool({ feeBps: -100 })], 1_000_000).usdOut).toBe(
      simulateSale([pool({ feeBps: 0 })], 1_000_000).usdOut,
    );
    const alloc = allocateTokens([pool({ feeBps: NaN })], 1_000);
    expect(alloc.every((a) => Number.isFinite(a.tokensIn) && Number.isFinite(a.usdOut))).toBe(true);
  });
});

describe("allocation invariants", () => {
  const pools = [
    pool(),
    pool({ id: "p2", quoteReserveUsd: 800_000, tokenReserve: 200_000_000 }),
  ];

  it("conserves the requested token amount", () => {
    for (const total of [1, 1_000, 5_000_000, 5_000_000_000]) {
      const alloc = allocateTokens(pools, total);
      expect(alloc.reduce((s, a) => s + a.tokensIn, 0)).toBeCloseTo(total, 6);
    }
  });

  it("never returns more USD than the pools hold", () => {
    const reserve = pools.reduce((s, p) => s + p.quoteReserveUsd, 0);
    for (const total of [5_000_000, 1e12, 1e18]) {
      const sale = simulateSale(pools, total);
      expect(sale.usdOut).toBeLessThanOrEqual(reserve + 1e-6);
      expect(sale.impact).toBeLessThanOrEqual(1);
    }
    expect(capacityAtImpact(pools, 1)).toBeLessThanOrEqual(reserve + 1e-6);
  });
});

describe("buildCurve", () => {
  it("returns no points without usable pools", () => {
    expect(buildCurve([])).toEqual([]);
    expect(buildCurve([pool({ quoteReserveUsd: 0 })])).toEqual([]);
    expect(buildCurve([pool({ tokenReserve: 0 })])).toEqual([]);
  });

  it("is monotone and bounded by the pool reserve", () => {
    const curve = buildCurve([pool()], 10);
    expect(curve).toHaveLength(10);
    for (let i = 1; i < curve.length; i++) {
      expect(curve[i].impactPct).toBeGreaterThanOrEqual(curve[i - 1].impactPct);
      expect(curve[i].usdOut).toBeGreaterThanOrEqual(curve[i - 1].usdOut);
    }
    expect(curve[curve.length - 1].usdOut).toBeLessThanOrEqual(1_000_000);
  });
});

describe("capacity edge cases", () => {
  it("returns zero for non-positive impact budgets", () => {
    expect(capacityAtImpact([pool()], 0)).toBe(0);
    expect(capacityAtImpact([pool()], -0.2)).toBe(0);
  });

  it("stays monotone for a shallow pool", () => {
    const shallow = [pool({ quoteReserveUsd: 1_000, tokenReserve: 1_000_000 })];
    const [c5, c10, c20, c35] = [0.05, 0.1, 0.2, 0.35].map((f) =>
      capacityAtImpact(shallow, f),
    );
    expect(c5).toBeLessThanOrEqual(c10);
    expect(c10).toBeLessThanOrEqual(c20);
    expect(c20).toBeLessThanOrEqual(c35);
    expect(c35).toBeGreaterThan(0);
  });
});

describe("crowdedExit", () => {
  it("reports an infinite squeeze when nothing can exit", () => {
    const c = crowdedExit(60, 1_000_000, 0);
    expect(c.queueUsd).toBe(600_000);
    // Infinity is correct in-memory but becomes null in JSON: serializers
    // must map it (the receipt snapshot uses -1).
    expect(c.squeeze).toBe(Infinity);
  });

  it("computes a finite squeeze when there is capacity", () => {
    expect(crowdedExit(60, 1_000_000, 300_000).squeeze).toBeCloseTo(2, 12);
  });
});

describe("scoring", () => {
  it("computes ECR", () => {
    expect(ecr(400_000, 40_000_000)).toBeCloseTo(0.01, 12);
  });

  it("grades A only when capacity and squeeze are good", () => {
    expect(gradeFor(0.12, 0.4)).toBe("A");
    expect(gradeFor(0.12, 0.9)).toBe("B");
    expect(gradeFor(0.03, 0.2)).toBe("C");
    expect(gradeFor(0.005, 0.2)).toBe("F");
    expect(gradeFor(0.5, 3)).toBe("F");
  });
});
