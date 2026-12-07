export type JsonObject = Record<string, unknown>;

export function asObject(v: unknown): JsonObject {
  return v !== null && typeof v === "object" && !Array.isArray(v)
    ? (v as JsonObject)
    : {};
}

export function asArray(v: unknown): unknown[] {
  return Array.isArray(v) ? v : [];
}

export function asNumber(v: unknown, fallback = 0): number {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : fallback;
}

export function asString(v: unknown, fallback = ""): string {
  return typeof v === "string" ? v : fallback;
}

export function atPath(root: unknown, path: Array<string | number>): unknown {
  let cur = root;
  for (const key of path) {
    if (Array.isArray(cur) && typeof key === "number") {
      cur = cur[key];
    } else if (cur !== null && typeof cur === "object") {
      cur = (cur as JsonObject)[String(key)];
    } else {
      return undefined;
    }
  }
  return cur;
}
