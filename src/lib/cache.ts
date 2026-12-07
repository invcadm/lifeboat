type Entry<T> = { value: T; expiresAt: number; staleUntil: number };

/**
 * Tiny SWR cache with single-flight. One instance per server process.
 * Deliberately no external dependency so the demo runs offline.
 */
export class TtlCache {
  private store = new Map<string, Entry<unknown>>();
  private inflight = new Map<string, Promise<unknown>>();
  private maxEntries: number;

  constructor(maxEntries = 500) {
    this.maxEntries = maxEntries;
  }

  private now() {
    return Date.now();
  }

  /** Keep Map iteration order equal to least-recently-used order. */
  private touch(key: string, entry: Entry<unknown>) {
    this.store.delete(key);
    this.store.set(key, entry);
  }

  get<T>(key: string): T | undefined {
    const e = this.store.get(key) as Entry<T> | undefined;
    if (!e) return undefined;
    if (e.expiresAt > this.now()) {
      this.touch(key, e);
      return e.value;
    }
    // Past the stale window: reclaim the entry instead of keeping dead memory.
    if (e.staleUntil <= this.now()) this.store.delete(key);
    return undefined;
  }

  /** Returns stale value even after TTL, for serving during API failure. */
  getStale<T>(key: string): T | undefined {
    const e = this.store.get(key) as Entry<T> | undefined;
    if (!e) return undefined;
    if (e.staleUntil > this.now()) {
      this.touch(key, e);
      return e.value;
    }
    this.store.delete(key);
    return undefined;
  }

  set<T>(key: string, value: T, ttlMs: number, staleMs = ttlMs * 5): void {
    // Re-insert so an update refreshes recency and never evicts a different key.
    this.store.delete(key);
    if (this.store.size >= this.maxEntries) {
      const oldest = this.store.keys().next().value;
      if (oldest !== undefined) this.store.delete(oldest);
    }
    this.store.set(key, {
      value,
      expiresAt: this.now() + ttlMs,
      staleUntil: this.now() + ttlMs + staleMs,
    });
  }

  async wrap<T>(
    key: string,
    ttlMs: number,
    fn: () => Promise<T>,
  ): Promise<T> {
    const hit = this.get<T>(key);
    if (hit !== undefined) return hit;

    const pending = this.inflight.get(key) as Promise<T> | undefined;
    if (pending) return pending;

    const p = (async () => {
      try {
        // Defer fn by one microtask so `inflight` is populated before this
        // promise can settle. Otherwise a synchronously-throwing fn would run
        // its finally-delete first, then the rejected promise would be stored
        // in the map forever and poison every later call for this key.
        const value = await Promise.resolve().then(fn);
        this.set(key, value, ttlMs);
        return value;
      } catch (err) {
        const stale = this.getStale<T>(key);
        if (stale !== undefined) return stale;
        throw err;
      } finally {
        this.inflight.delete(key);
      }
    })();

    this.inflight.set(key, p);
    return p;
  }
}

export const cache = new TtlCache();
