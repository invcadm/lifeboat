import { describe, expect, it } from "vitest";
import {
  allocateTokens,
  capacityAtImpact,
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
