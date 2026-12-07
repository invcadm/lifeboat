import { describe, expect, it } from "vitest";
import { fixtureTokens } from "./fixtures";

const BASE58 = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

describe("demo dataset", () => {
  it("uses valid, unique Solana-style mint addresses", () => {
    const mints = fixtureTokens.map((t) => t.mint);
    expect(new Set(mints).size).toBe(mints.length);
    for (const mint of mints) expect(mint).toMatch(BASE58);
  });

  it("uses unique pool ids and positive reserves", () => {
    const ids = fixtureTokens.flatMap((t) => t.pools.map((p) => p.id));
    expect(new Set(ids).size).toBe(ids.length);
    for (const token of fixtureTokens) {
      expect(token.priceUsd).toBeGreaterThan(0);
      expect(token.marketCapUsd).toBeGreaterThan(0);
      for (const pool of token.pools) expect(pool.reserveUsd).toBeGreaterThan(0);
    }
  });
});
