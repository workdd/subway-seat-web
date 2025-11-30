// app/api/stats/route.ts
// 통계 및 리더보드 API
import { NextResponse } from 'next/server';
import { redis } from '@/lib/redis';

// 인메모리 통계 저장소 (Redis 없을 때)
declare global {
  // eslint-disable-next-line no-var
  var __statsStore: Map<string, any> | undefined;
}

if (!globalThis.__statsStore) {
  globalThis.__statsStore = new Map();
}

const statsStore = globalThis.__statsStore;

export async function GET() {
  try {
    // 오늘의 양보왕 (감사 받은 횟수 기준)
    let topGivers: { odiseyId: string; thanksCount: number; giveCount: number }[] = [];
    let todayStats = { totalSeats: 0, totalThanks: 0 };

    if (redis) {
      // Redis에서 통계 조회
      const stats = await redis.get('stats:today');
      const leaderboard = await redis.zrange('leaderboard:thanks', 0, 9, { rev: true, withScores: true });

      if (stats) {
        todayStats = stats as typeof todayStats;
      }

      if (leaderboard) {
        topGivers = leaderboard.map((item: any) => ({
          odiseyId: item.member,
          thanksCount: item.score,
          giveCount: 0,
        }));
      }
    } else {
      // 인메모리에서 조회
      const stats = statsStore.get('stats:today');
      if (stats) {
        todayStats = stats;
      }

      // 리더보드 정렬
      const users = Array.from(statsStore.entries())
        .filter(([key]) => key.startsWith('user:'))
        .map(([key, value]) => ({
          odiseyId: key.replace('user:', ''),
          thanksCount: value.thanksCount || 0,
          giveCount: value.giveCount || 0,
        }))
        .sort((a, b) => b.thanksCount - a.thanksCount)
        .slice(0, 10);

      topGivers = users;
    }

    return NextResponse.json({
      success: true,
      data: {
        today: todayStats,
        leaderboard: topGivers,
        updatedAt: Date.now(),
      },
    });
  } catch (error) {
    console.error('Stats API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch stats' },
      { status: 500 }
    );
  }
}

// 통계 업데이트 (내부 호출용)
export async function POST(request: Request) {
  try {
    const { odiseyId, action } = await request.json();

    if (!odiseyId || !action) {
      return NextResponse.json(
        { error: 'Missing odiseyId or action' },
        { status: 400 }
      );
    }

    if (redis) {
      // Redis 업데이트
      if (action === 'thanks') {
        await redis.zincrby('leaderboard:thanks', 1, odiseyId);
        await redis.hincrby('stats:today', 'totalThanks', 1);
      } else if (action === 'give') {
        await redis.hincrby(`user:${odiseyId}`, 'giveCount', 1);
        await redis.hincrby('stats:today', 'totalSeats', 1);
      }
    } else {
      // 인메모리 업데이트
      const userKey = `user:${odiseyId}`;
      const userData = statsStore.get(userKey) || { thanksCount: 0, giveCount: 0 };
      const todayStats = statsStore.get('stats:today') || { totalSeats: 0, totalThanks: 0 };

      if (action === 'thanks') {
        userData.thanksCount += 1;
        todayStats.totalThanks += 1;
      } else if (action === 'give') {
        userData.giveCount += 1;
        todayStats.totalSeats += 1;
      }

      statsStore.set(userKey, userData);
      statsStore.set('stats:today', todayStats);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Stats update error:', error);
    return NextResponse.json(
      { error: 'Failed to update stats' },
      { status: 500 }
    );
  }
}
