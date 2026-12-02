import { after } from "next/server";
import { createClient } from "redis";

// Longest any cached value may live. Nothing in the cache is ever older than this.
export const MAX_TTL = 24 * 60 * 60;

const connect = (url: string) =>
  createClient({
    url,
    socket: {
      connectTimeout: 2_000,
      // Give up after 3 tries so a dead Redis fails fast instead of hanging the request.
      reconnectStrategy: (retries) =>
        retries >= 3 ? new Error("redis unreachable") : 200 * (retries + 1),
    },
    // Fail fast while reconnecting instead of queueing commands until Redis is back.
    disableOfflineQueue: true,
  })
    .on("error", (err) => console.error("[redis]", err.message))
    .on("end", () => {
      client = undefined;
    })
    .connect();

// One connection per server instance, reused across requests. Reset on failure so the next call retries.
let client: ReturnType<typeof connect> | undefined;

export function redis(): NonNullable<typeof client> {
  const url = process.env.REDIS_URL;
  if (!url) return Promise.reject(new Error("REDIS_URL not configured"));
  const pending = (client ??= connect(url).catch((err: unknown) => {
    client = undefined;
    throw err;
  }));
  return pending;
}

type Entry<T> = { v: T; fresh: number };

// Loads already running in this instance, so 50 requests for one key make one call, not 50.
const inFlight = new Map<string, Promise<unknown>>();

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Read-through cache with cache-stampede protection.
 *
 * - Each value is fresh for 80-90% of ttl, then stale until ttl (hard expiry, capped at 24h).
 * - Stale: serve the old copy now and refresh once in the background (one instance wins a lock).
 * - Missing: one caller loads it under a lock; the others wait briefly for its result.
 * - Redis down or unset: just call fn. The site never breaks because of the cache.
 *
 * keep decides which results are worth storing (skip errors and empty results).
 */
export async function cached<T>(
  key: string,
  ttlSeconds: number,
  fn: () => Promise<T>,
  keep: (value: T) => boolean = (v) => v != null,
): Promise<T> {
  const k = `cache:${key}`;
  const ttl = Math.min(ttlSeconds, MAX_TTL);

  let r: Awaited<ReturnType<typeof redis>>;
  let entry: Entry<T> | null = null;
  try {
    r = await redis();
    const raw = await r.get(k);
    entry = raw ? (JSON.parse(raw) as Entry<T>) : null;
  } catch (err) {
    console.warn("[redis] read skipped", k, (err as Error).message);
    return fn();
  }

  const lock = `lock:${k}`;
  const takeLock = () =>
    r.set(lock, "1", { NX: true, EX: 30 }).then(
      (ok) => ok === "OK",
      () => false,
    );

  const load = async (): Promise<T> => {
    try {
      const value = await fn();
      if (keep(value)) {
        // Fresh window gets random jitter so keys set together do not all go stale together.
        const fresh = Date.now() + ttl * 1000 * (0.8 + Math.random() * 0.1);
        const stored: Entry<T> = { v: value, fresh };
        await r
          .set(k, JSON.stringify(stored), { EX: ttl })
          .catch((err) =>
            console.warn("[redis] write skipped", k, err.message),
          );
      }
      return value;
    } finally {
      await r.del(lock).catch(() => {});
    }
  };

  const once = (): Promise<T> => {
    let p = inFlight.get(k) as Promise<T> | undefined;
    if (!p) {
      p = load().finally(() => inFlight.delete(k));
      inFlight.set(k, p);
    }
    return p;
  };

  if (entry && Date.now() < entry.fresh) return entry.v;

  if (entry) {
    // Stale: answer with the old copy; refresh after the response is sent.
    if (!inFlight.has(k) && (await takeLock())) {
      const refresh = () =>
        once().then(
          () => {},
          (err) => console.warn("[redis] refresh failed", k, err),
        );
      try {
        after(refresh);
      } catch {
        void refresh(); // outside a request (e.g. build): run it without after()
      }
    }
    return entry.v;
  }

  // Missing: only the lock holder calls fn; others poll for its result for up to 3s.
  if (inFlight.has(k) || (await takeLock())) return once();
  for (let i = 0; i < 10; i++) {
    await sleep(300);
    const raw = await r.get(k).catch(() => null);
    if (raw) return (JSON.parse(raw) as Entry<T>).v;
  }
  return fn();
}

// Drop every cached entry. Used by /api/revalidate after content changes.
export async function clearCache(): Promise<number> {
  const r = await redis();
  let removed = 0;
  for await (const keys of r.scanIterator({ MATCH: "cache:*", COUNT: 200 })) {
    if (keys.length) removed += await r.del(keys);
  }
  return removed;
}
