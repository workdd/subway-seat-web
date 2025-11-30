// components/RealtimeTrainInfo.tsx
'use client';

import { useState, useEffect } from 'react';
import { useSeatStore } from '@/store/seatStore';

interface Train {
  trainNo: string;
  currentStation: string;
  destinationStation: string;
  direction: 'inner' | 'outer';
  status: string;
  isExpress: boolean;
  isLastTrain: boolean;
  updatedAt: string;
}

export function RealtimeTrainInfo() {
  const { selectedLine, selectedDirection, nearestStation } = useSeatStore();
  const [trains, setTrains] = useState<Train[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDummy, setIsDummy] = useState(false);

  useEffect(() => {
    const fetchTrains = async () => {
      try {
        const response = await fetch(`/api/realtime/trains?lineId=${selectedLine}`);
        const result = await response.json();

        if (result.success) {
          // 선택한 방향의 열차만 필터링
          const filteredTrains = result.data.trains.filter(
            (t: Train) => t.direction === selectedDirection
          );
          setTrains(filteredTrains);
          setIsDummy(result.data.isDummy);
        }
      } catch (error) {
        console.error('Failed to fetch trains:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTrains();

    // 30초마다 갱신
    const interval = setInterval(fetchTrains, 30000);
    return () => clearInterval(interval);
  }, [selectedLine, selectedDirection]);

  if (loading) {
    return (
      <div className="bg-gray-800 text-white p-3 rounded-lg">
        <div className="animate-pulse">열차 정보 로딩 중...</div>
      </div>
    );
  }

  // 현재 위치 기준 가까운 열차 찾기
  const nearbyTrains = nearestStation
    ? trains.filter(t => {
        // 같은 역이거나 인근 역에 있는 열차
        return t.currentStation === nearestStation.name;
      })
    : [];

  return (
    <div className="bg-gray-800 text-white p-3 rounded-lg">
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-bold text-sm flex items-center gap-1">
          🚇 실시간 열차 현황
          {isDummy && (
            <span className="text-xs text-yellow-400">(테스트 데이터)</span>
          )}
        </h3>
        <span className="text-xs text-gray-400">
          {selectedDirection === 'inner' ? '내선' : '외선'}
        </span>
      </div>

      {nearbyTrains.length > 0 && nearestStation && (
        <div className="bg-green-900/50 rounded p-2 mb-2">
          <div className="text-green-400 text-xs mb-1">
            📍 {nearestStation.name}역 근처 열차
          </div>
          {nearbyTrains.map(train => (
            <div key={train.trainNo} className="flex justify-between items-center">
              <span className="text-sm">
                {train.trainNo}열차 ({train.destinationStation}행)
              </span>
              <span className="text-green-300 text-xs">{train.status}</span>
            </div>
          ))}
        </div>
      )}

      <div className="space-y-1 max-h-32 overflow-y-auto">
        {trains.slice(0, 5).map(train => (
          <div
            key={train.trainNo}
            className="flex justify-between items-center text-xs bg-gray-700/50 rounded px-2 py-1"
          >
            <div className="flex items-center gap-2">
              <span className="text-gray-300">{train.trainNo}</span>
              <span className="font-medium">{train.currentStation}</span>
              {train.isExpress && (
                <span className="bg-red-500 text-white px-1 rounded text-[10px]">급행</span>
              )}
              {train.isLastTrain && (
                <span className="bg-purple-500 text-white px-1 rounded text-[10px]">막차</span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-gray-400">→ {train.destinationStation}</span>
              <span className={`
                ${train.status === '도착' ? 'text-green-400' : ''}
                ${train.status === '출발' ? 'text-blue-400' : ''}
                ${train.status === '진입' ? 'text-yellow-400' : ''}
              `}>
                {train.status}
              </span>
            </div>
          </div>
        ))}
      </div>

      {trains.length === 0 && (
        <div className="text-gray-400 text-sm text-center py-2">
          운행 중인 열차가 없습니다
        </div>
      )}

      <div className="text-[10px] text-gray-500 mt-2 text-right">
        30초마다 자동 갱신
      </div>
    </div>
  );
}
