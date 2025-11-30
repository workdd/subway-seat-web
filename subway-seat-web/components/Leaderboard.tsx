// components/Leaderboard.tsx
'use client';

import { useState, useEffect } from 'react';

interface LeaderboardEntry {
  odiseyId: string;
  thanksCount: number;
  giveCount: number;
}

interface Stats {
  today: {
    totalSeats: number;
    totalThanks: number;
  };
  leaderboard: LeaderboardEntry[];
}

export function Leaderboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch('/api/stats');
        const result = await response.json();
        if (result.success) {
          setStats(result.data);
        }
      } catch (error) {
        console.error('Failed to fetch stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
    const interval = setInterval(fetchStats, 60000); // 1분마다 갱신
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 animate-pulse">
        <div className="h-4 bg-yellow-200 rounded w-1/2 mb-2"></div>
        <div className="h-3 bg-yellow-100 rounded w-3/4"></div>
      </div>
    );
  }

  if (!stats) return null;

  const topGiver = stats.leaderboard[0];

  return (
    <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-lg overflow-hidden">
      {/* 헤더 - 항상 표시 */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full p-3 flex justify-between items-center hover:bg-yellow-100/50 transition"
      >
        <div className="flex items-center gap-2">
          <span className="text-2xl">🏆</span>
          <div className="text-left">
            <div className="font-bold text-yellow-800 text-sm">오늘의 양보왕</div>
            {topGiver ? (
              <div className="text-xs text-yellow-600">
                {maskId(topGiver.odiseyId)} · 감사 {topGiver.thanksCount}회
              </div>
            ) : (
              <div className="text-xs text-yellow-600">
                아직 없어요 - 첫 양보왕이 되어보세요!
              </div>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-xs text-gray-500">오늘 총</div>
            <div className="font-bold text-orange-600">
              {stats.today.totalThanks}번의 감사 💛
            </div>
          </div>
          <span className={`text-gray-400 transition ${expanded ? 'rotate-180' : ''}`}>
            ▼
          </span>
        </div>
      </button>

      {/* 확장된 리더보드 */}
      {expanded && (
        <div className="border-t border-yellow-200 p-3 bg-white/50">
          <div className="text-xs text-gray-500 mb-2">TOP 10 양보러</div>
          {stats.leaderboard.length === 0 ? (
            <div className="text-center py-4 text-gray-500">
              <div className="text-3xl mb-2">🌟</div>
              <div className="text-sm">아직 기록이 없어요</div>
              <div className="text-xs">좌석을 양보하고 첫 번째 양보왕이 되어보세요!</div>
            </div>
          ) : (
            <div className="space-y-2">
              {stats.leaderboard.map((entry, index) => (
                <div
                  key={entry.odiseyId}
                  className={`flex items-center justify-between p-2 rounded ${
                    index === 0
                      ? 'bg-yellow-100'
                      : index === 1
                      ? 'bg-gray-100'
                      : index === 2
                      ? 'bg-orange-50'
                      : 'bg-white'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-lg">
                      {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}`}
                    </span>
                    <span className="font-medium text-sm">{maskId(entry.odiseyId)}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <span className="text-yellow-600">💛 {entry.thanksCount}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ID 마스킹 (개인정보 보호)
function maskId(id: string): string {
  if (id.length <= 4) return '****';
  return id.slice(0, 4) + '****';
}
