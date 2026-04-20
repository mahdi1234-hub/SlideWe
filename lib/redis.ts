import { Redis } from "@upstash/redis";

export const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});

const DAILY_TOKENS = parseInt(process.env.AI_DAILY_TOKENS || "10", 10);

function todayKey(userId: string) {
  const d = new Date();
  const day = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(
    2,
    "0"
  )}-${String(d.getUTCDate()).padStart(2, "0")}`;
  return `usage:${userId}:${day}`;
}

function secondsUntilUtcMidnight() {
  const now = new Date();
  const next = new Date(
    Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate() + 1,
      0,
      0,
      0,
      0
    )
  );
  return Math.max(60, Math.floor((next.getTime() - now.getTime()) / 1000));
}

export async function getUsage(userId: string) {
  const key = todayKey(userId);
  const used = (await redis.get<number>(key)) ?? 0;
  return {
    used,
    limit: DAILY_TOKENS,
    remaining: Math.max(0, DAILY_TOKENS - used),
    resetSeconds: secondsUntilUtcMidnight(),
  };
}

export async function consumeTokens(userId: string, amount = 1) {
  const key = todayKey(userId);
  const used = (await redis.get<number>(key)) ?? 0;
  if (used + amount > DAILY_TOKENS) {
    return {
      ok: false as const,
      used,
      limit: DAILY_TOKENS,
      remaining: Math.max(0, DAILY_TOKENS - used),
      resetSeconds: secondsUntilUtcMidnight(),
    };
  }
  const next = await redis.incrby(key, amount);
  if (next === amount) {
    await redis.expire(key, secondsUntilUtcMidnight());
  }
  return {
    ok: true as const,
    used: next,
    limit: DAILY_TOKENS,
    remaining: Math.max(0, DAILY_TOKENS - next),
    resetSeconds: secondsUntilUtcMidnight(),
  };
}
