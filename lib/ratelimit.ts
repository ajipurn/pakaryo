import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const hasUpstash = !!(
  process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
);
// ponytail: no Upstash env -> no rate limit. Local dev and self-host run fine
// without Redis; the hosted demo sets the env to get the abuse guard.
const redis = hasUpstash ? Redis.fromEnv() : null;

const PER_IP = Number(process.env.RATE_LIMIT_PER_IP ?? 5);
const GLOBAL_DAILY = Number(process.env.RATE_LIMIT_GLOBAL_DAILY ?? 500);

const ipLimiter = redis
  ? new Ratelimit({
      redis,
      limiter: Ratelimit.fixedWindow(PER_IP, "1 d"),
      prefix: "pakaryo:ip",
    })
  : null;

export type LimitResult = { ok: true } | { ok: false; reason: "ip" | "global" };

export function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  return fwd?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "anon";
}

/** Per-IP daily limit + global daily cap. Both failures route to the BYOK prompt. */
export async function checkRateLimit(ip: string): Promise<LimitResult> {
  if (!redis || !ipLimiter) return { ok: true };

  const ipRes = await ipLimiter.limit(ip);
  if (!ipRes.success) return { ok: false, reason: "ip" };

  // ponytail: global counter increments on every IP-allowed request (counts even
  // if the LLM call later fails). Good enough as a wallet backstop for v1.
  const day = new Date().toISOString().slice(0, 10);
  const key = `pakaryo:global:${day}`;
  const count = await redis.incr(key);
  if (count === 1) await redis.expire(key, 60 * 60 * 24);
  if (count > GLOBAL_DAILY) return { ok: false, reason: "global" };

  return { ok: true };
}
