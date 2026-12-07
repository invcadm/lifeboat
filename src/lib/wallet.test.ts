import { describe, expect, it } from "vitest";
import { assessHolding, buildDemoWallet, summarizeWallet, unassessedHolding } from "./wallet";
import { fixtureTokenSummary, fixtureTokens } from "./fixtures";

describe("wallet assessment", () => {
  it("never reports more exit value than position value", () => {
    for (const token of fixtureTokens) {
      const holding = assessHolding(fixtureTokenSummary(token), 1_000_000);
      expect(holding.exitUsd).not.toBeNull();
      expect(holding.exitUsd!).toBeLessThanOrEqual(holding.valueUsd + 1e-6);
      expect(holding.impactPct!).toBeGreaterThanOrEqual(0);
    }
  });

  it("builds a demo wallet with a non-negative haircut", () => {
    const wallet = buildDemoWallet();
    expect(wallet.holdings.length).toBeGreaterThan(0);
    expect(wallet.haircut).toBeGreaterThanOrEqual(0);
    expect(wallet.haircut).toBeLessThan(1);
    expect(wallet.totalExitUsd).toBeLessThanOrEqual(wallet.assessedValueUsd + 1e-6);
  });

  it("keeps unassessed holdings out of the assessed total", () => {
    const assessed = assessHolding(fixtureTokenSummary(fixtureTokens[0]), 1_000_000);
    const unknown = unassessedHolding({ mint: "unknown", amount: 100, priceUsd: 2 });
    const wallet = summarizeWallet({ owner: "x", isDemo: false, holdings: [assessed, unknown] });
    expect(wallet.unassessedCount).toBe(1);
    expect(wallet.unassessedValueUsd).toBeCloseTo(200, 6);
    expect(wallet.assessedValueUsd).toBeCloseTo(assessed.valueUsd, 6);
  });

  it("counts an assessed holding with no exit value as unassessed", () => {
    const base = assessHolding(fixtureTokenSummary(fixtureTokens[0]), 1_000_000);
    const half = { ...base, exitUsd: null };
    const wallet = summarizeWallet({ owner: "x", isDemo: false, holdings: [half] });
    expect(wallet.unassessedCount).toBe(1);
    expect(wallet.unassessedValueUsd).toBeCloseTo(half.valueUsd, 6);
    expect(wallet.assessedValueUsd).toBe(0);
    expect(wallet.totalValueUsd).toBeCloseTo(half.valueUsd, 6);
  });

  it("keeps the haircut within [0, 1] even if exit exceeds the mark", () => {
    const base = assessHolding(fixtureTokenSummary(fixtureTokens[0]), 1_000_000);
    const premium = { ...base, valueUsd: 100, exitUsd: 150 };
    const wallet = summarizeWallet({ owner: "x", isDemo: false, holdings: [premium] });
    expect(wallet.haircut).toBeGreaterThanOrEqual(0);
    expect(wallet.haircut).toBeLessThanOrEqual(1);
  });

  it("handles empty and SOL-only wallets", () => {
    const empty = summarizeWallet({ owner: "x", isDemo: false, holdings: [] });
    expect(empty.haircut).toBe(0);
    expect(empty.totalValueUsd).toBe(0);
    expect(empty.totalExitUsd).toBe(0);

    const solOnly = summarizeWallet({
      owner: "x",
      isDemo: false,
      holdings: [],
      solBalance: 2,
      solValueUsd: 360,
    });
    expect(solOnly.haircut).toBe(0);
    expect(solOnly.assessedValueUsd).toBe(360);
    expect(solOnly.totalExitUsd).toBe(360);
    expect(solOnly.unassessedCount).toBe(0);
  });

  it("treats stable mints as cash", () => {
    const usdc = {
      ...fixtureTokenSummary(fixtureTokens[0]),
      mint: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
      symbol: "USDC",
      priceUsd: 1,
    };
    const holding = assessHolding(usdc, 500);
    expect(holding.exitUsd).toBe(500);
    expect(holding.impactPct).toBe(0);
    expect(holding.grade).toBe("A");
  });

  it("handles zero-amount holdings", () => {
    const holding = assessHolding(fixtureTokenSummary(fixtureTokens[0]), 0);
    expect(holding.valueUsd).toBe(0);
    expect(holding.exitUsd).toBe(0);
    expect(holding.impactPct).toBe(0);
  });
});
