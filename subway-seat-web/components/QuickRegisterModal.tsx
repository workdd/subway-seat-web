// components/QuickRegisterModal.tsx
'use client';

import { useState, useEffect } from 'react';
import { SeatPosition, Direction, Station } from '@/lib/types';
import { useSeatStore } from '@/store/seatStore';
import { getLine, getRecommendedDirection, SUBWAY_LINES } from '@/lib/subwayData';

interface QuickRegisterModalProps {
  show: boolean;
  onClose: () => void;
  seatPosition: SeatPosition;
  carNumber: number;
  lineId: string;
  currentStationFromGPS?: Station | null; // 페이지에서 전달받은 GPS 위치
}

export function QuickRegisterModal({
  show,
  onClose,
  seatPosition,
  carNumber,
  lineId,
  currentStationFromGPS,
}: QuickRegisterModalProps) {
  const { registerSeat, mySessionId, selectedDirection } = useSeatStore();

  const [currentStation, setCurrentStation] = useState('');
  const [exitStation, setExitStation] = useState('');
  const [direction, setDirection] = useState<Direction>(selectedDirection || 'inner');
  const [loading, setLoading] = useState(false);

  // lineId가 변경될 때마다 해당 노선의 역 목록을 직접 가져옴
  const line = getLine(lineId);
  const stations = line?.stations || [];
  const isCircular = line?.isCircular ?? false;

  // GPS로 찾은 역 이름으로 현재 노선의 같은 이름 역 찾기
  const findStationByName = (name: string) => {
    return stations.find(s => s.name === name);
  };

  // GPS에서 전달받은 역 정보로 현재 노선의 역 매핑
  const mappedStation = currentStationFromGPS ? findStationByName(currentStationFromGPS.name) : null;

  // 노선이 변경되면 역 선택 리셋하고 GPS 역으로 다시 매핑
  // stations도 의존성에 추가하여 새 노선의 역 목록이 준비된 후 실행
  useEffect(() => {
    // 새 노선의 역 목록으로 GPS 역 찾기
    const newLine = getLine(lineId);
    const newStations = newLine?.stations || [];

    setCurrentStation('');
    setExitStation('');

    if (currentStationFromGPS && newStations.length > 0) {
      const newMappedStation = newStations.find(s => s.name === currentStationFromGPS.name);
      if (newMappedStation) {
        setCurrentStation(newMappedStation.id);
      }
    }
  }, [lineId, currentStationFromGPS]);

  // GPS로 감지된 현재역 자동 설정 (현재 선택된 노선 기준)
  useEffect(() => {
    if (mappedStation && !currentStation) {
      setCurrentStation(mappedStation.id);
    }
  }, [mappedStation]);

  // 선택된 방향으로 초기화
  useEffect(() => {
    if (selectedDirection) {
      setDirection(selectedDirection);
    }
  }, [selectedDirection]);

  // 하차역 선택 시 최적 방향 자동 추천
  useEffect(() => {
    if (currentStation && exitStation && isCircular) {
      const recommended = getRecommendedDirection(lineId, currentStation, exitStation);
      setDirection(recommended);
    }
  }, [lineId, currentStation, exitStation, isCircular]);

  // 현재역 이후의 역만 하차역으로 선택 가능
  const availableExitStations = stations.filter((station) => {
    if (!currentStation) return true;
    return station.id !== currentStation;
  });

  const handleSubmit = async () => {
    if (!currentStation || !exitStation) {
      alert('현재역과 하차역을 선택해주세요');
      return;
    }

    setLoading(true);
    try {
      await registerSeat({
        lineId,
        direction,
        carNumber,
        seatPosition,
        currentStation,
        exitStation,
      });
      // store에서 자동으로 호차/방향 전환 및 fetchSeats 호출됨
      onClose();
    } catch (error) {
      alert('등록에 실패했습니다. 다시 시도해주세요.');
    } finally {
      setLoading(false);
    }
  };

  if (!show) return null;

  // 이미 등록한 좌석이 있으면 안내
  if (mySessionId) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">알림</h2>
          <p className="text-gray-600 mb-6">
            이미 등록한 좌석이 있습니다. 기존 좌석을 삭제한 후 다시 시도해주세요.
          </p>
          <button
            onClick={onClose}
            className="w-full py-3 bg-gray-200 hover:bg-gray-300 rounded-xl font-semibold transition"
          >
            닫기
          </button>
        </div>
      </div>
    );
  }

  const positionLabel = {
    door: '🚪 문 근처',
    middle: '중간',
    end: '끝',
  }[seatPosition.zone];

  const sideLabel = seatPosition.side === 'left' ? '왼쪽' : '오른쪽';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
        {/* 헤더 */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-900">빠른 좌석 등록</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl"
          >
            ×
          </button>
        </div>

        {/* 선택된 좌석 정보 */}
        <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-800">
            <span
              className="inline-block px-2 py-0.5 rounded text-xs font-bold text-white mr-2"
              style={{ backgroundColor: line?.color || '#666' }}
            >
              {line?.name || lineId}
            </span>
            <strong>{carNumber}호차</strong> • {positionLabel} • {sideLabel}
          </p>
        </div>

        {/* 현재역 표시 (GPS 감지 시 고정, 미감지 시 선택) */}
        <div className="mb-4">
          <label className="block text-sm font-medium mb-2">
            현재역 (탑승역):
          </label>
          {mappedStation ? (
            // GPS로 감지되어 현재 노선에 매핑된 경우 - 수정 불가
            <div className="w-full p-3 bg-blue-50 border border-blue-300 rounded-lg flex items-center gap-2">
              <span className="text-blue-600">📍</span>
              <span className="font-semibold text-blue-800">{mappedStation.name}역</span>
              <span className="text-xs text-blue-500 ml-auto">GPS 자동 감지</span>
            </div>
          ) : (
            // GPS 미감지 또는 현재 노선에 없는 경우 - 선택 가능
            <>
              {currentStationFromGPS && (
                <p className="text-xs text-amber-600 mb-2">
                  ⚠️ GPS 위치 ({currentStationFromGPS.name}역)가 {line?.name || '이 노선'}에 없습니다. 직접 선택해주세요.
                </p>
              )}
              <select
                value={currentStation}
                onChange={(e) => setCurrentStation(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg"
              >
                <option value="">선택하세요</option>
                {stations.map((station) => (
                  <option key={station.id} value={station.id}>
                    {station.name}
                  </option>
                ))}
              </select>
            </>
          )}
        </div>

        {/* 하차역 선택 */}
        <div className="mb-4">
          <label className="block text-sm font-medium mb-2">
            하차 예정역:
          </label>
          <select
            value={exitStation}
            onChange={(e) => setExitStation(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg"
          >
            <option value="">선택하세요</option>
            {availableExitStations.map((station) => (
              <option key={station.id} value={station.id}>
                {station.name}
              </option>
            ))}
          </select>
        </div>

        {/* 방향 선택 - 순환선인 경우에만 */}
        {isCircular && (
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">
              진행 방향:
              {currentStation && exitStation && (
                <span className="ml-2 text-green-600 text-xs">(자동 추천)</span>
              )}
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setDirection('inner')}
                className={`py-2 rounded-lg font-semibold text-sm transition ${
                  direction === 'inner'
                    ? 'bg-green-600 text-white'
                    : 'bg-gray-100 hover:bg-gray-200'
                }`}
              >
                🔄 내선
              </button>
              <button
                type="button"
                onClick={() => setDirection('outer')}
                className={`py-2 rounded-lg font-semibold text-sm transition ${
                  direction === 'outer'
                    ? 'bg-green-600 text-white'
                    : 'bg-gray-100 hover:bg-gray-200'
                }`}
              >
                🔃 외선
              </button>
            </div>
          </div>
        )}

        {/* 버튼 */}
        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 py-3 bg-gray-200 hover:bg-gray-300 rounded-xl font-semibold transition"
          >
            취소
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading || !currentStation || !exitStation}
            className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold transition disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {loading ? '등록 중...' : '🪑 앉았어요!'}
          </button>
        </div>
      </div>
    </div>
  );
}
