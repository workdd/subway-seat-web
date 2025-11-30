// components/SeatMap.tsx
'use client';

import { useState } from 'react';
import { SeatInfo, SeatPosition, Station } from '@/lib/types';
import { SeatMarker } from './SeatMarker';
import { QuickRegisterModal } from './QuickRegisterModal';

interface SeatMapProps {
  seats: SeatInfo[];
  carNumber: number;
  lineId: string;
  currentStation?: string;
  nearestStationFromGPS?: Station | null; // GPS로 찾은 가장 가까운 역
  disabled?: boolean; // 열차 미선택 시 비활성화
}

export function SeatMap({ seats, carNumber, lineId, currentStation, nearestStationFromGPS, disabled = false }: SeatMapProps) {
  const [showModal, setShowModal] = useState(false);
  const [selectedPosition, setSelectedPosition] = useState<SeatPosition | null>(null);
  // 모달을 열 때의 lineId를 캡처 (비동기 state 업데이트 문제 해결)
  const [capturedLineId, setCapturedLineId] = useState<string>(lineId);

  // 특정 위치의 좌석 가져오기 (seatIndex로 정확히 매칭)
  const getSeatAtPosition = (zone: string, side: string, seatIndex: number): SeatInfo | undefined => {
    return seats.find(
      s => s.seatPosition.zone === zone &&
           s.seatPosition.side === side &&
           s.seatPosition.seatIndex === seatIndex
    );
  };

  // 빈 좌석 클릭 핸들러 - seatIndex 포함, lineId도 캡처
  const handleEmptySeatClick = (zone: 'door' | 'middle' | 'end', side: 'left' | 'right', seatIndex: number) => {
    if (disabled) return; // 비활성화 시 클릭 무시
    setSelectedPosition({ zone, side, seatIndex });
    setCapturedLineId(lineId); // 클릭 시점의 lineId 캡처
    setShowModal(true);
  };

  const urgencyCounts = {
    high: seats.filter(s => s.urgency === 'high').length,
    medium: seats.filter(s => s.urgency === 'medium').length,
    low: seats.filter(s => s.urgency === 'low').length,
  };

  // 좌석 구역별 개수
  const seatCounts = {
    door: 3,
    middle: 7,
    end: 3,
  };

  // 좌석 렌더링 - 각 좌석을 인덱스별로 렌더링
  const renderSeats = (zone: 'door' | 'middle' | 'end', side: 'left' | 'right') => {
    const count = seatCounts[zone];
    return Array.from({ length: count }).map((_, idx) => {
      const seat = getSeatAtPosition(zone, side, idx);

      if (seat) {
        return <SeatMarker key={seat.sessionId} seat={seat} compact vertical />;
      }

      return (
        <button
          key={`empty-${zone}-${side}-${idx}`}
          onClick={() => handleEmptySeatClick(zone, side, idx)}
          disabled={disabled}
          className={`w-11 h-10 rounded-md border-2 transition-all flex items-center justify-center shadow-sm text-sm ${
            disabled
              ? 'bg-gray-200 border-gray-300 text-gray-300 cursor-not-allowed'
              : 'bg-[#E8E4D9] border-[#D4CFC0] hover:bg-blue-200 hover:border-blue-400 cursor-pointer text-gray-400 hover:text-blue-600'
          }`}
        >
          {disabled ? '' : '+'}
        </button>
      );
    });
  };

  return (
    <div className="w-full max-w-sm mx-auto">
      {/* 비활성화 안내 */}
      {disabled && (
        <div className="mb-3 p-3 bg-amber-50 border border-amber-200 rounded-lg text-center">
          <p className="text-amber-700 text-sm font-medium">
            ⬆️ 먼저 탑승할 열차를 선택해주세요
          </p>
        </div>
      )}

      {/* 빠른 등록 모달 */}
      {selectedPosition && (
        <QuickRegisterModal
          show={showModal}
          onClose={() => {
            setShowModal(false);
            setSelectedPosition(null);
          }}
          seatPosition={selectedPosition}
          carNumber={carNumber}
          lineId={capturedLineId}
          currentStationFromGPS={nearestStationFromGPS}
        />
      )}

      {/* 호차 헤더 */}
      <div className="bg-gray-700 text-white px-4 py-2 rounded-t-xl flex justify-between items-center">
        <span className="font-bold">{carNumber}호차</span>
        {currentStation && (
          <span className="text-sm text-gray-300">📍 {currentStation}</span>
        )}
      </div>

      {/* 지하철 객차 내부 - 한국식 레이아웃 */}
      <div className="bg-[#F0EDE5] border-x-8 border-gray-500 relative">
        <div className="flex">

          {/* 왼쪽 좌석 (벽면) */}
          <div className="w-16 bg-[#D5D0C3] flex flex-col items-center py-3 gap-1">
            {/* 문 근처 좌석 */}
            <div className="flex flex-col gap-1">
              {renderSeats('door', 'left')}
            </div>

            {/* 문 */}
            <div className="w-full h-14 bg-yellow-400 flex items-center justify-center my-2 rounded">
              <span className="text-base font-bold text-yellow-900">문</span>
            </div>

            {/* 중간 좌석 */}
            <div className="flex flex-col gap-1">
              {renderSeats('middle', 'left')}
            </div>

            {/* 문 */}
            <div className="w-full h-14 bg-yellow-400 flex items-center justify-center my-2 rounded">
              <span className="text-base font-bold text-yellow-900">문</span>
            </div>

            {/* 끝 좌석 */}
            <div className="flex flex-col gap-1">
              {renderSeats('end', 'left')}
            </div>
          </div>

          {/* 중앙 통로 */}
          <div className="flex-1 bg-[#E8E5DC] flex flex-col items-center justify-center py-6 min-w-[80px]">
            <div className="text-center space-y-2">
              <div className="text-gray-500 text-sm">👆</div>
              <div className="text-gray-500 text-xs">좌석을 눌러</div>
              <div className="text-gray-500 text-xs">등록하세요</div>
              <div className="text-gray-400 text-xs mt-4">[ 통로 ]</div>
            </div>
          </div>

          {/* 오른쪽 좌석 (벽면) */}
          <div className="w-16 bg-[#D5D0C3] flex flex-col items-center py-3 gap-1">
            {/* 문 근처 좌석 */}
            <div className="flex flex-col gap-1">
              {renderSeats('door', 'right')}
            </div>

            {/* 문 */}
            <div className="w-full h-14 bg-yellow-400 flex items-center justify-center my-2 rounded">
              <span className="text-base font-bold text-yellow-900">문</span>
            </div>

            {/* 중간 좌석 */}
            <div className="flex flex-col gap-1">
              {renderSeats('middle', 'right')}
            </div>

            {/* 문 */}
            <div className="w-full h-14 bg-yellow-400 flex items-center justify-center my-2 rounded">
              <span className="text-base font-bold text-yellow-900">문</span>
            </div>

            {/* 끝 좌석 */}
            <div className="flex flex-col gap-1">
              {renderSeats('end', 'right')}
            </div>
          </div>
        </div>
      </div>

      {/* 하단 - 범례 */}
      <div className="bg-gray-100 px-3 py-3 rounded-b-xl border-t">
        <div className="flex flex-wrap gap-3 justify-center text-xs">
          <div className="flex items-center gap-1">
            <div className="w-4 h-4 bg-green-500 rounded"></div>
            <span>곧 하차 ({urgencyCounts.high})</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-4 h-4 bg-yellow-500 rounded"></div>
            <span>2-3역 ({urgencyCounts.medium})</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-4 h-4 bg-blue-500 rounded"></div>
            <span>4역+ ({urgencyCounts.low})</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-4 h-4 bg-[#E8E4D9] rounded border-2 border-[#D4CFC0]"></div>
            <span>빈자리</span>
          </div>
        </div>

        {urgencyCounts.high > 0 && (
          <div className="mt-2 text-center text-sm text-green-700 bg-green-50 rounded py-1.5">
            🎉 {urgencyCounts.high}명이 곧 내려요!
          </div>
        )}
      </div>
    </div>
  );
}
