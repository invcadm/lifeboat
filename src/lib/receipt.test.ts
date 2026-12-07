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

  it("sanitizes non-finite numbers for JSON", () => {
    const report = demoReport();
    const dirty = {
      ...report,
      spotPriceUsd: NaN,
      ecr: Infinity,
      crowdedExit: { top10HolderPct: NaN, top10Known: true, queueUsd: Infinity, squeeze: Infinity },
    };
    const snap = snapshotFromReport(dirty);
    expect(JSON.parse(JSON.stringify(snap))).toEqual(snap);
    expect(snap.crowded.squeeze).toBe(-1);
    expect(Number.isFinite(snap.spotPriceUsd)).toBe(true);
    expect(Number.isFinite(snap.ecr)).toBe(true);
  });

  it("canonicalizes undefined deterministically", () => {
    expect(canonicalize({ a: undefined, b: 1 })).toBe('{"b":1}');
    expect(canonicalize({ a: undefined, b: 1 })).toBe(canonicalize({ b: 1 }));
    expect(canonicalize([undefined, 1])).toBe("[null,1]");
    expect(canonicalize(undefined)).toBe("null");
  });

  it("canonicalizes special numbers like JSON", () => {
    expect(canonicalize(0)).toBe("0");
    expect(canonicalize(-0)).toBe("0");
    expect(canonicalize(NaN)).toBe("null");
    expect(canonicalize(Infinity)).toBe("null");
    expect(canonicalize(-Infinity)).toBe("null");
  });

  it("canonicalizes nested arrays and objects", () => {
    expect(canonicalize({ a: [3, { d: 4, c: [1, 2] }] })).toBe(
      '{"a":[3,{"c":[1,2],"d":4}]}',
    );
  });

  it("parses only well-formed memos", () => {
    const mint = fixtureTokens[0].mint;
    const digest = "a".repeat(64);
    const parsed = parseMemo(`lifeboat:v1:${mint}:${digest}:2026-12-07T12:00:00.000Z`);
    expect(parsed?.mint).toBe(mint);
    expect(parsed?.digest).toBe(digest);
    expect(parsed?.stampedAt).toBe("2026-12-07T12:00:00.000Z");

    const withOffset = parseMemo(`lifeboat:v1:${mint}:${digest}:2026-12-07T12:00:00+02:00`);
    expect(withOffset?.stampedAt).toBe("2026-12-07T12:00:00+02:00");

    expect(parseMemo(`lifeboat:v1:${mint}:${"A".repeat(64)}:t`)).toBeNull();
    expect(parseMemo(`lifeboat:v1:${mint}:${digest}:`)).toBeNull();
    expect(parseMemo(`lifeboat:v1:0OIl${"a".repeat(40)}:${digest}:t`)).toBeNull();
    expect(parseMemo(`nope:v1:${mint}:${digest}:t`)).toBeNull();
  });

  it("keeps the memo under the safe Solana memo limit", async () => {
    const receipt = await buildReceipt(demoReport());
    expect(Buffer.byteLength(receipt.memo, "utf8")).toBeLessThan(566);
  });
});
