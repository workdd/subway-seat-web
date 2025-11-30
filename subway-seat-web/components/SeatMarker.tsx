// components/SeatMarker.tsx
'use client';

import { SeatInfo } from '@/lib/types';
import { useState } from 'react';
import { getStation } from '@/lib/subwayData';
import { useSeatStore } from '@/store/seatStore';

interface SeatMarkerProps {
  seat: SeatInfo;
  compact?: boolean;
  vertical?: boolean;
}

export function SeatMarker({ seat, compact = false, vertical = false }: SeatMarkerProps) {
  const [showTooltip, setShowTooltip] = useState(false);
  const { reserveSeat, thankSeat, mySessionId } = useSeatStore();

  const colorClass = {
    high: 'bg-green-500',
    medium: 'bg-yellow-500',
    low: 'bg-blue-500',
  }[seat.urgency];

  const isMySeaat = seat.sessionId === mySessionId;

  // 마지막 위치 정보
  const lastStation = seat.lastKnownStation
    ? getStation(seat.lineId, seat.lastKnownStation)
    : null;

  // 위치 업데이트 시간 (분 전)
  const getTimeAgo = () => {
    if (!seat.lastLocationUpdate) return null;
    const minutes = Math.floor((Date.now() - seat.lastLocationUpdate) / 60000);
    if (minutes < 1) return '방금 전';
    return `${minutes}분 전`;
  };

  const handleReserve = (e: React.MouseEvent) => {
    e.stopPropagation();
    reserveSeat(seat.sessionId);
  };

  const handleThanks = (e: React.MouseEvent) => {
    e.stopPropagation();
    thankSeat(seat.sessionId);
  };

  // Compact 모드 (좌석 형태)
  if (compact) {
    const sizeClass = vertical ? 'w-11 h-10' : 'w-10 h-12';
    return (
      <div className="relative">
        <button
          className={`${sizeClass} ${colorClass} rounded-md border-2 border-white/40 shadow-md hover:scale-105 transition-all cursor-pointer flex flex-col items-center justify-center ${
            seat.reservedBy ? 'ring-2 ring-purple-400' : ''
          } ${isMySeaat ? 'ring-2 ring-white animate-pulse' : ''}`}
          onMouseEnter={() => setShowTooltip(true)}
          onMouseLeave={() => setShowTooltip(false)}
          onClick={() => setShowTooltip(!showTooltip)}
        >
          {isMySeaat ? (
            <span className="text-white text-sm font-bold">나</span>
          ) : seat.reservedBy ? (
            <span className="text-sm">🙋</span>
          ) : seat.urgency === 'high' ? (
            <span className="text-sm">🔥</span>
          ) : (
            <span className="text-white text-xs font-bold">{seat.stopsUntilExit}</span>
          )}
        </button>

        {showTooltip && (
          <div className="absolute z-20 bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-48 p-2 bg-gray-900 text-white text-xs rounded-lg shadow-xl">
            <div className="font-bold mb-1">
              🚉 {seat.exitStationName}역 하차
            </div>
            <div className="text-gray-300 mb-1">
              {seat.stopsUntilExit === 0
                ? '🔥 이번 역!'
                : seat.stopsUntilExit === 1
                ? '🔥 다음 역!'
                : `${seat.stopsUntilExit}정거장 후 (약 ${seat.estimatedMinutes}분)`}
            </div>

            {lastStation && (
              <div className="text-gray-400 text-[10px]">
                📍 현위치: {lastStation.name}역
              </div>
            )}

            {seat.reservedBy && (
              <div className="text-purple-400 text-[10px] mt-1">
                🙋 누군가 기다리는 중
              </div>
            )}

            {!isMySeaat && (
              <div className="mt-2 pt-2 border-t border-gray-700 flex gap-1">
                {!seat.reservedBy && (
                  <button
                    onClick={handleReserve}
                    className="flex-1 py-1 bg-purple-600 hover:bg-purple-700 rounded text-[10px] transition"
                  >
                    갈게요
                  </button>
                )}
                <button
                  onClick={handleThanks}
                  className="flex-1 py-1 bg-yellow-600 hover:bg-yellow-700 rounded text-[10px] transition"
                >
                  고마워요
                </button>
              </div>
            )}

            <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-900"></div>
          </div>
        )}
      </div>
    );
  }

  // 기본 모드 (큰 사이즈)
  return (
    <div className="relative">
      <button
        className={`w-12 h-12 ${colorClass} rounded shadow hover:scale-110 transition-transform cursor-pointer flex items-center justify-center ${
          seat.reservedBy ? 'ring-2 ring-purple-500' : ''
        } ${isMySeaat ? 'ring-2 ring-white animate-pulse' : ''}`}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        onClick={() => setShowTooltip(!showTooltip)}
      >
        {isMySeaat ? (
          <span className="text-white font-bold">나</span>
        ) : seat.reservedBy ? (
          <span className="text-white text-lg">🙋</span>
        ) : seat.urgency === 'high' ? (
          <span className="text-white text-lg">🔥</span>
        ) : null}
      </button>

      {showTooltip && (
        <div className="absolute z-10 bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-56 p-3 bg-gray-900 text-white text-xs rounded shadow-lg">
          <div className="font-bold mb-1 text-sm">
            🚉 하차 예정: {seat.exitStationName}역
          </div>
          <div className="mb-1">
            {seat.stopsUntilExit === 0
              ? '🔥 이번 역 하차!'
              : seat.stopsUntilExit === 1
              ? '🔥 다음 역 하차!'
              : `${seat.stopsUntilExit}정거장 후`}
          </div>
          <div className="text-gray-300">약 {seat.estimatedMinutes}분 후</div>

          {/* 방향 표시 */}
          <div className="text-gray-400 text-[10px] mt-1">
            {seat.direction === 'inner' ? '내선' : '외선'}
          </div>

          {/* 실시간 위치 정보 */}
          {lastStation && (
            <div className="mt-2 pt-2 border-t border-gray-700">
              <div className="text-gray-400">
                📍 현재 위치: {lastStation.name}역
              </div>
              {getTimeAgo() && (
                <div className="text-gray-500 text-[10px]">
                  ({getTimeAgo()} 업데이트)
                </div>
              )}
            </div>
          )}

          {/* 예약 상태 */}
          {seat.reservedBy && (
            <div className="mt-2 pt-2 border-t border-gray-700">
              <div className="text-purple-400">🙋 누군가 기다리고 있어요</div>
            </div>
          )}

          {/* 감사 횟수 */}
          {(seat.thanksCount ?? 0) > 0 && (
            <div className="text-yellow-400 mt-1">
              💛 {seat.thanksCount}명이 감사 표시
            </div>
          )}

          {/* 액션 버튼 */}
          {!isMySeaat && (
            <div className="mt-3 pt-2 border-t border-gray-700 flex gap-2">
              {!seat.reservedBy && (
                <button
                  onClick={handleReserve}
                  className="flex-1 py-1.5 bg-purple-600 hover:bg-purple-700 rounded text-white text-[10px] font-semibold transition"
                >
                  🙋 갈게요
                </button>
              )}
              <button
                onClick={handleThanks}
                className="flex-1 py-1.5 bg-yellow-600 hover:bg-yellow-700 rounded text-white text-[10px] font-semibold transition"
              >
                💛 고마워요
              </button>
            </div>
          )}

          <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-900"></div>
        </div>
      )}
    </div>
  );
}
