import { describe, expect, it } from "vitest";
import {
  buildReceipt,
  canonicalize,
  parseMemo,
  sha256Hex,
  snapshotFromReport,
} from "./receipt";
import { buildReport } from "./report";
import { fixtureTokenSummary, fixtureTokens } from "./fixtures";

function demoReport() {
  return buildReport(fixtureTokenSummary(fixtureTokens[0]));
}

describe("canonical receipt", () => {
  it("sorts object keys at every depth", () => {
    expect(canonicalize({ b: 1, a: { d: 2, c: 3 } })).toBe(
      '{"a":{"c":3,"d":2},"b":1}',
    );
    expect(canonicalize({ a: 1, b: 2 })).toBe(canonicalize({ b: 2, a: 1 }));
  });

  it("hashes deterministically", async () => {
    const a = await sha256Hex("lifeboat");
    const b = await sha256Hex("lifeboat");
    const c = await sha256Hex("lifeboats");
    expect(a).toBe(b);
    expect(a).not.toBe(c);
    expect(a).toMatch(/^[0-9a-f]{64}$/);
  });

  it("same report snapshot gives the same digest", async () => {
    const report = demoReport();
    const one = await buildReceipt(report);
    const two = await buildReceipt(report);
    expect(one.digest).toBe(two.digest);
  });

  it("changed data changes the digest", async () => {
    const report = demoReport();
    const before = await buildReceipt(report);
    const changed = { ...report, capacity: { ...report.capacity, at20Pct: report.capacity.at20Pct + 1 } };
    const after = await buildReceipt(changed);
    expect(after.digest).not.toBe(before.digest);
  });

  it("memo round-trips and fits in a transaction", async () => {
    const receipt = await buildReceipt(demoReport());
    expect(receipt.memo.length).toBeLessThan(500);
    const parsed = parseMemo(receipt.memo);
    expect(parsed?.mint).toBe(receipt.snapshot.mint);
    expect(parsed?.digest).toBe(receipt.digest);
    expect(parseMemo("lifeboat:v1:nope")).toBeNull();
  });

  it("snapshot is JSON-safe", () => {
    const snap = snapshotFromReport(demoReport());
    expect(JSON.parse(JSON.stringify(snap))).toEqual(snap);
  });
});
