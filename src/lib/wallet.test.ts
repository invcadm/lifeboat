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
});
