// lib/redis.ts
import { Redis } from '@upstash/redis';

// Allow build to succeed without Redis credentials
const hasRedisCredentials =
  process.env.UPSTASH_REDIS_REST_URL &&
  process.env.UPSTASH_REDIS_REST_TOKEN;

export const redis = hasRedisCredentials
  ? new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL!,
      token: process.env.UPSTASH_REDIS_REST_TOKEN!,
    })
  : null;

// 개발용 인메모리 스토리지 (Redis 없을 때 사용)
// globalThis를 사용하여 모든 API 라우트에서 동일한 Map을 공유
type InMemoryStore = Map<string, { data: any[]; expiresAt: number }>;

declare global {
  // eslint-disable-next-line no-var
  var __seatStore: InMemoryStore | undefined;
}

// 전역 스토어 초기화 (한 번만 생성됨)
if (!globalThis.__seatStore) {
  globalThis.__seatStore = new Map();
}

const inMemoryStore = globalThis.__seatStore;

// Helper functions
export async function getSeatsByCarKey(
  lineId: string,
  carNumber: number
): Promise<any[]> {
  const key = `seats:${lineId}:car${carNumber}`;

  if (redis) {
    const data = await redis.get(key);
    return data ? (data as any[]) : [];
  }

  // 인메모리 폴백
  const stored = inMemoryStore.get(key);
  if (stored && stored.expiresAt > Date.now()) {
    return stored.data;
  }
  inMemoryStore.delete(key);
  return [];
}

export async function setSeatsByCarKey(
  lineId: string,
  carNumber: number,
  seats: any[]
): Promise<void> {
  const key = `seats:${lineId}:car${carNumber}`;

  if (redis) {
    // TTL: 2시간 (7200초)
    await redis.setex(key, 7200, seats);
    return;
  }

  // 인메모리 폴백 (2시간 TTL)
  inMemoryStore.set(key, {
    data: seats,
    expiresAt: Date.now() + 2 * 60 * 60 * 1000,
  });
}
