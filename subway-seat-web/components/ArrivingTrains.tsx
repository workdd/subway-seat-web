// components/ArrivingTrains.tsx
'use client';

import { useState, useEffect } from 'react';
import { Direction } from '@/lib/types';

interface ArrivalInfo {
  stationName: string;
  destination: string;
  direction: string;
  updnLine: string; // 상행/하행/내선/외선
  message: string;
  detailMessage: string;
  arrivalSeconds: number;
  trainNo: string;
  subwayId: string;
  lineId: string;
  lineName: string;
  updatedAt: string;
}

interface ArrivingTrainsProps {
  stationName: string | null;
  onSelectTrain: (trainNo: string, direction: Direction, lineId: string) => void;
  selectedTrainNo?: string | null;
}

// 노선별 색상
const lineColors: Record<string, string> = {
  'line-1': '#0052A4',
  'line-2': '#00A84D',
  'line-3': '#EF7C1C',
  'line-4': '#00A5DE',
  'line-5': '#996CAC',
  'line-6': '#CD7C2F',
  'line-7': '#747F00',
  'line-8': '#E6186C',
  'line-arex': '#0090D2',
  'line-sinbundang': '#D4003B',
};

export function ArrivingTrains({ stationName, onSelectTrain, selectedTrainNo }: ArrivingTrainsProps) {
  const [arrivals, setArrivals] = useState<ArrivalInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    if (!stationName) return;

    const fetchArrivals = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(`/api/realtime/arrivals?station=${encodeURIComponent(stationName)}`);
        const result = await response.json();

        if (result.success) {
          setArrivals(result.data.arrivals);
        } else {
          setError('도착 정보를 불러올 수 없습니다');
        }
      } catch (err) {
        setError('네트워크 오류');
      } finally {
        setLoading(false);
      }
    };

    fetchArrivals();
    // 30초마다 갱신
    const interval = setInterval(fetchArrivals, 30000);
    return () => clearInterval(interval);
  }, [stationName]);

  // updnLine으로 Direction 타입 변환
  const parseDirection = (updnLine: string, lineId: string): Direction => {
    // 2호선은 내선/외선
    if (lineId === 'line-2') {
      if (updnLine === '내선' || updnLine.includes('내선')) return 'inner';
      return 'outer';
    }
    // 다른 노선은 상행/하행
    if (updnLine === '상행' || updnLine.includes('상행')) return 'up';
    return 'down';
  };

  const handleSelectTrain = (arrival: ArrivalInfo) => {
    const direction = parseDirection(arrival.updnLine, arrival.lineId);
    onSelectTrain(arrival.trainNo, direction, arrival.lineId);
  };

  // 도착 시간 포맷 - API 메시지를 그대로 활용
  const formatArrivalTime = (message: string): string => {
    // API에서 오는 메시지 그대로 사용 (예: "곧 도착", "[2]번째 전역", "전역 출발" 등)
    return message || '정보 없음';
  };

  // 도착 시간에 따른 스타일 - 빨강 대신 친근한 색상
  const getArrivalStyle = (seconds: number, message: string): {
    bgColor: string;
    textColor: string;
    borderColor: string;
    emoji: string;
    pulse: boolean;
  } => {
    const minutes = Math.ceil(seconds / 60);
    const stationMatch = message.match(/\[(\d+)\]번째\s*전역/);
    const stationCount = stationMatch ? parseInt(stationMatch[1]) : null;

    // 곧 도착 또는 1정거장 전
    if (seconds <= 30 || message === '곧 도착' || stationCount === 1) {
      return {
        bgColor: 'bg-emerald-50',
        textColor: 'text-emerald-600',
        borderColor: 'border-emerald-200',
        emoji: '🚃',
        pulse: true
      };
    }
    // 2-3정거장 전 또는 2-3분
    if ((stationCount && stationCount <= 3) || minutes <= 3) {
      return {
        bgColor: 'bg-sky-50',
        textColor: 'text-sky-600',
        borderColor: 'border-sky-200',
        emoji: '🚇',
        pulse: false
      };
    }
    // 그 외
    return {
      bgColor: 'bg-slate-50',
      textColor: 'text-slate-500',
      borderColor: 'border-slate-200',
      emoji: '🚈',
      pulse: false
    };
  };

  if (!stationName) {
    return (
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-center text-gray-500">
        <p>📍 현재 위치를 확인 중...</p>
      </div>
    );
  }

  if (loading && arrivals.length === 0) {
    return (
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-center gap-2">
          <div className="animate-spin h-4 w-4 border-2 border-blue-600 border-t-transparent rounded-full"></div>
          <span className="text-blue-700">도착 정보 로딩 중...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
        <p>⚠️ {error}</p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
      <div className="bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-3">
        <h3 className="text-white font-bold flex items-center gap-2">
          🚉 {stationName}역
        </h3>
        <p className="text-indigo-100 text-xs mt-0.5">
          탑승할 열차를 선택하세요
        </p>
      </div>

      {arrivals.length === 0 ? (
        <div className="p-4 text-center text-gray-500">
          <p>도착 예정 열차가 없습니다</p>
        </div>
      ) : (
        <div className="p-2 space-y-1.5">
          {(() => {
            // 상행/내선과 하행/외선으로 분류
            const upInner = arrivals.filter(a =>
              a.updnLine.includes('상행') || a.updnLine.includes('내선')
            );
            const downOuter = arrivals.filter(a =>
              a.updnLine.includes('하행') || a.updnLine.includes('외선')
            );

            // 기본: 각 방향 첫 번째만, 펼치면 전체
            const displayArrivals = showAll
              ? arrivals
              : [...upInner.slice(0, 1), ...downOuter.slice(0, 1)];

            const hiddenCount = arrivals.length - displayArrivals.length;

            return (
              <>
                {displayArrivals.map((arrival, index) => {
                  const isSelected = selectedTrainNo === arrival.trainNo;
                  const lineColor = lineColors[arrival.lineId] || '#666';
                  const arrivalStyle = getArrivalStyle(arrival.arrivalSeconds, arrival.message);
                  const timeDisplay = formatArrivalTime(arrival.message);

                  // detailMessage에서 역 이름 추출 (예: "신도림 출발" -> "신도림")
                  const getLocationInfo = (detail: string): string | null => {
                    if (!detail) return null;
                    // "XX역 출발", "XX역 도착", "XX 출발", "XX 도착" 패턴 매칭
                    const match = detail.match(/^(.+?)(역)?\s*(출발|도착|진입)$/);
                    if (match) {
                      return match[1] + (match[3] === '출발' ? ' 출발' : match[3] === '도착' ? ' 도착' : ' 진입');
                    }
                    // "전역 출발/도착" 형태는 그대로 표시하지 않음 (이미 message에서 처리)
                    if (detail.includes('전역')) return null;
                    return detail;
                  };

                  const locationInfo = getLocationInfo(arrival.detailMessage);

                  return (
                    <button
                      key={`${arrival.trainNo}-${index}`}
                      onClick={() => handleSelectTrain(arrival)}
                      className={`w-full rounded-lg transition-all ${
                        isSelected
                          ? 'bg-indigo-50 ring-2 ring-indigo-400'
                          : 'bg-gray-50 hover:bg-gray-100'
                      }`}
                    >
                      <div className="px-3 py-2">
                        <div className="flex items-center gap-2">
                          {/* 도착 시간 표시 - 컴팩트하게 */}
                          <div className={`flex-shrink-0 px-2 py-1 rounded ${arrivalStyle.bgColor} border ${arrivalStyle.borderColor} ${arrivalStyle.pulse ? 'animate-pulse' : ''}`}>
                            <span className={`text-sm font-bold ${arrivalStyle.textColor}`}>
                              {timeDisplay}
                            </span>
                          </div>

                          {/* 열차 정보 */}
                          <div className="flex-1 text-left min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              {/* 노선 뱃지 */}
                              <span
                                className="px-1.5 py-0.5 rounded text-[10px] font-bold text-white"
                                style={{ backgroundColor: lineColor }}
                              >
                                {arrival.lineName}
                              </span>
                              {/* 방향 뱃지 */}
                              <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${
                                arrival.updnLine.includes('내선') || arrival.updnLine.includes('상행')
                                  ? 'bg-teal-100 text-teal-700'
                                  : 'bg-amber-100 text-amber-700'
                              }`}>
                                {arrival.updnLine}
                              </span>
                              <span className="text-sm font-medium text-gray-900 truncate">
                                {arrival.destination}행
                              </span>
                            </div>
                            {/* 현재 위치 정보 - detailMessage에서 역 이름이 있을 때 표시 */}
                            {locationInfo && (
                              <div className="mt-0.5">
                                <span className="text-[10px] text-gray-500">
                                  📍 {locationInfo}
                                </span>
                              </div>
                            )}
                          </div>

                          {/* 선택 표시 */}
                          {isSelected && (
                            <div className="flex-shrink-0">
                              <div className="w-5 h-5 rounded-full bg-indigo-500 flex items-center justify-center">
                                <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                </svg>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}

                {/* 더보기/접기 버튼 */}
                {hiddenCount > 0 && !showAll && (
                  <button
                    onClick={() => setShowAll(true)}
                    className="w-full py-1.5 text-xs text-gray-500 hover:text-gray-700 hover:bg-gray-50 rounded transition"
                  >
                    +{hiddenCount}개 더보기
                  </button>
                )}
                {showAll && arrivals.length > 2 && (
                  <button
                    onClick={() => setShowAll(false)}
                    className="w-full py-1.5 text-xs text-gray-500 hover:text-gray-700 hover:bg-gray-50 rounded transition"
                  >
                    접기
                  </button>
                )}
              </>
            );
          })()}
        </div>
      )}

      {loading && arrivals.length > 0 && (
        <div className="px-4 py-2 bg-gray-50 text-xs text-gray-500 text-center border-t flex items-center justify-center gap-2">
          <div className="animate-spin h-3 w-3 border border-gray-400 border-t-transparent rounded-full"></div>
          업데이트 중...
        </div>
      )}
    </div>
  );
}
