// app/register/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSeatStore } from '@/store/seatStore';
import { SUBWAY_LINES, getLine, getRecommendedDirection } from '@/lib/subwayData';
import { SeatPosition, Direction } from '@/lib/types';
import { useGPS } from '@/hooks/useGPS';
import { useFavorites } from '@/hooks/useFavorites';
import { FavoriteStations } from '@/components/FavoriteStations';

export default function RegisterPage() {
  const router = useRouter();
  const { registerSeat } = useSeatStore();

  const [step, setStep] = useState(1);
  const [lineId, setLineId] = useState('line-2');
  const [direction, setDirection] = useState<Direction>('inner');
  const [carNumber, setCarNumber] = useState(4);
  const [seatPosition, setSeatPosition] = useState<SeatPosition>({
    zone: 'door',
    side: 'left',
  });
  const [currentStation, setCurrentStation] = useState('');
  const [exitStation, setExitStation] = useState('');
  const [loading, setLoading] = useState(false);

  // GPS 훅 사용
  const {
    nearestStation,
    distance,
    loading: gpsLoading,
    error: gpsError,
    refresh: refreshGPS,
  } = useGPS({ lineId });

  // 즐겨찾기 훅
  const { isFavorite, toggleFavorite } = useFavorites();

  const selectedLine = getLine(lineId);
  const stations = selectedLine?.stations || [];

  // GPS로 감지된 역을 현재역으로 자동 설정
  useEffect(() => {
    if (nearestStation && !currentStation) {
      setCurrentStation(nearestStation.id);
    }
  }, [nearestStation, currentStation]);

  // 현재역 이후의 역만 하차역으로 선택 가능
  const availableExitStations = stations.filter((station) => {
    if (!currentStation) return true;
    const currentIndex = stations.findIndex((s) => s.id === currentStation);
    const stationIndex = stations.findIndex((s) => s.id === station.id);
    // 순환선이므로 현재역 이후 역들 표시
    return stationIndex !== currentIndex;
  });

  // 하차역 선택 시 최적 방향 자동 추천
  useEffect(() => {
    if (currentStation && exitStation) {
      const recommended = getRecommendedDirection(lineId, currentStation, exitStation);
      setDirection(recommended);
    }
  }, [lineId, currentStation, exitStation]);

  const handleSubmit = async () => {
    if (!currentStation || !exitStation) {
      alert('모든 항목을 선택해주세요');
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

      alert('좌석 정보가 등록되었습니다! 🎉');
      router.push('/');
    } catch (error) {
      alert('등록에 실패했습니다. 다시 시도해주세요.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-blue-50 to-white py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* 헤더 */}
        <div className="mb-8">
          <button
            onClick={() => router.back()}
            className="text-blue-600 hover:text-blue-800 mb-4"
          >
            ← 뒤로가기
          </button>
          <h1 className="text-3xl font-bold text-gray-900">좌석 정보 등록</h1>
          <p className="text-gray-600 mt-2">Step {step} / 3</p>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6">
          {/* Step 1: 노선 선택 + GPS 현재역 */}
          {step === 1 && (
            <div>
              <h2 className="text-xl font-semibold mb-4">어느 노선인가요?</h2>

              {/* GPS 상태 표시 */}
              <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    {gpsLoading ? (
                      <p className="text-blue-600">
                        <span className="animate-pulse">📍</span> 위치 확인 중...
                      </p>
                    ) : gpsError ? (
                      <p className="text-red-600">⚠️ {gpsError}</p>
                    ) : nearestStation ? (
                      <div>
                        <p className="font-semibold text-blue-800">
                          📍 현재 위치: {nearestStation.name}역
                        </p>
                        <p className="text-sm text-blue-600">
                          (약 {distance}m 거리)
                        </p>
                      </div>
                    ) : (
                      <p className="text-gray-600">위치 정보 없음</p>
                    )}
                  </div>
                  <button
                    onClick={refreshGPS}
                    disabled={gpsLoading}
                    className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded hover:bg-blue-200 disabled:opacity-50"
                  >
                    다시 찾기
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                {SUBWAY_LINES.map((line) => (
                  <button
                    key={line.id}
                    onClick={() => {
                      setLineId(line.id);
                      setCurrentStation(''); // 노선 변경 시 현재역 초기화
                    }}
                    className="w-full py-4 px-6 text-left border-2 border-gray-300 rounded-lg hover:border-blue-500 transition"
                    style={{
                      borderColor: lineId === line.id ? line.color : undefined,
                      backgroundColor:
                        lineId === line.id ? `${line.color}10` : undefined,
                    }}
                  >
                    <span className="font-semibold">{line.name}</span>
                    <span className="text-sm text-gray-600 ml-2">
                      ({line.stations.length}개 역)
                    </span>
                  </button>
                ))}
              </div>

              <button
                onClick={() => setStep(2)}
                className="w-full mt-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                다음
              </button>
            </div>
          )}

          {/* Step 2: 호차 + 좌석 위치 선택 */}
          {step === 2 && (
            <div>
              <h2 className="text-xl font-semibold mb-4">
                호차와 좌석 위치를 선택하세요
              </h2>

              {/* 호차 선택 */}
              <div className="mb-6">
                <label className="block text-sm font-medium mb-2">
                  몇 호차에 계시나요?
                </label>
                <div className="grid grid-cols-5 gap-3">
                  {Array.from({ length: 10 }, (_, i) => i + 1).map((num) => (
                    <button
                      key={num}
                      onClick={() => setCarNumber(num)}
                      className={`py-4 rounded-lg font-semibold transition ${
                        carNumber === num
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-100 hover:bg-gray-200'
                      }`}
                    >
                      {num}
                    </button>
                  ))}
                </div>
                <p className="text-sm text-gray-600 mt-2">
                  💡 문 근처 번호판을 확인하세요
                </p>
              </div>

              {/* 좌석 위치 */}
              <div className="mb-6">
                <label className="block text-sm font-medium mb-2">
                  좌석 위치:
                </label>
                <div className="grid grid-cols-3 gap-3 mb-4">
                  {(['door', 'middle', 'end'] as const).map((zone) => (
                    <button
                      key={zone}
                      onClick={() => setSeatPosition({ ...seatPosition, zone })}
                      className={`py-3 rounded-lg font-semibold transition ${
                        seatPosition.zone === zone
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-100 hover:bg-gray-200'
                      }`}
                    >
                      {zone === 'door' && '🚪 문 근처'}
                      {zone === 'middle' && '중간'}
                      {zone === 'end' && '끝'}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {(['left', 'right'] as const).map((side) => (
                    <button
                      key={side}
                      onClick={() => setSeatPosition({ ...seatPosition, side })}
                      className={`py-3 rounded-lg font-semibold transition ${
                        seatPosition.side === side
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-100 hover:bg-gray-200'
                      }`}
                    >
                      {side === 'left' ? '⬅️ 왼쪽' : '➡️ 오른쪽'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setStep(1)}
                  className="flex-1 py-3 bg-gray-200 rounded-lg hover:bg-gray-300 transition"
                >
                  이전
                </button>
                <button
                  onClick={() => setStep(3)}
                  className="flex-1 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  다음
                </button>
              </div>
            </div>
          )}

          {/* Step 3: 현재역/하차역/방향 선택 */}
          {step === 3 && (
            <div>
              <h2 className="text-xl font-semibold mb-4">어디서 내리시나요?</h2>

              {/* 즐겨찾기 역 빠른 선택 */}
              <FavoriteStations
                onSelectStation={(stationId) => {
                  if (availableExitStations.some((s) => s.id === stationId)) {
                    setExitStation(stationId);
                  }
                }}
              />

              {/* 현재역 (GPS로 자동 감지 + 수동 변경 가능) */}
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">
                  현재 역 (탑승역):
                  {nearestStation && (
                    <span className="ml-2 text-blue-600 text-xs">
                      📍 GPS 감지됨
                    </span>
                  )}
                </label>
                <select
                  value={currentStation}
                  onChange={(e) => setCurrentStation(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg"
                >
                  <option value="">선택하세요</option>
                  {stations.map((station) => (
                    <option key={station.id} value={station.id}>
                      {station.name}
                      {nearestStation?.id === station.id ? ' (현재 위치)' : ''}
                    </option>
                  ))}
                </select>
              </div>

              {/* 하차역 */}
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">
                  하차 예정역:
                </label>
                <div className="flex gap-2">
                  <select
                    value={exitStation}
                    onChange={(e) => setExitStation(e.target.value)}
                    className="flex-1 p-3 border border-gray-300 rounded-lg"
                  >
                    <option value="">선택하세요</option>
                    {availableExitStations.map((station) => (
                      <option key={station.id} value={station.id}>
                        {station.name}
                        {isFavorite(station.id) ? ' ⭐' : ''}
                      </option>
                    ))}
                  </select>
                  {exitStation && (
                    <button
                      type="button"
                      onClick={() => {
                        const station = stations.find((s) => s.id === exitStation);
                        if (station) {
                          toggleFavorite(lineId, station.id, station.name);
                        }
                      }}
                      className={`px-4 py-2 rounded-lg transition ${
                        isFavorite(exitStation)
                          ? 'bg-yellow-400 text-yellow-900'
                          : 'bg-gray-100 hover:bg-yellow-100 text-gray-600'
                      }`}
                      title={isFavorite(exitStation) ? '즐겨찾기 해제' : '즐겨찾기 추가'}
                    >
                      {isFavorite(exitStation) ? '⭐' : '☆'}
                    </button>
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  ⭐ 자주 가는 역은 즐겨찾기에 추가하세요
                </p>
              </div>

              {/* 방향 선택 - 순환선인 경우에만 표시 */}
              {selectedLine?.isCircular && (
                <div className="mb-6">
                  <label className="block text-sm font-medium mb-2">
                    진행 방향:
                    {currentStation && exitStation && (
                      <span className="ml-2 text-green-600 text-xs">
                        (자동 추천됨)
                      </span>
                    )}
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => setDirection('inner')}
                      className={`py-3 rounded-lg font-semibold transition ${
                        direction === 'inner'
                          ? 'bg-green-600 text-white'
                          : 'bg-gray-100 hover:bg-gray-200'
                      }`}
                    >
                      🔄 내선 (시계방향)
                    </button>
                    <button
                      onClick={() => setDirection('outer')}
                      className={`py-3 rounded-lg font-semibold transition ${
                        direction === 'outer'
                          ? 'bg-green-600 text-white'
                          : 'bg-gray-100 hover:bg-gray-200'
                      }`}
                    >
                      🔃 외선 (반시계)
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    💡 내선: 시청→을지로→성수→잠실→강남 방향
                  </p>
                </div>
              )}

              {/* 선택 요약 */}
              {currentStation && exitStation && (
                <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-sm text-green-800">
                    <strong>요약:</strong>{' '}
                    {stations.find((s) => s.id === currentStation)?.name}역 →{' '}
                    {stations.find((s) => s.id === exitStation)?.name}역
                    {selectedLine?.isCircular && (
                      <span className="ml-2">
                        ({direction === 'inner' ? '내선' : '외선'})
                      </span>
                    )}
                  </p>
                </div>
              )}

              <div className="flex gap-3">
                <button
                  onClick={() => setStep(2)}
                  className="flex-1 py-3 bg-gray-200 rounded-lg hover:bg-gray-300 transition"
                >
                  이전
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={loading || !currentStation || !exitStation}
                  className="flex-1 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                  {loading ? '등록 중...' : '✓ 등록하기'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
