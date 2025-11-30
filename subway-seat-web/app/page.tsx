// app/page.tsx
'use client';

import { useEffect, useState, useRef } from 'react';
import { useSeatStore } from '@/store/seatStore';
import { SeatMap } from '@/components/SeatMap';
import { useGPS } from '@/hooks/useGPS';
import { useAutoExit } from '@/hooks/useAutoExit';
import { ExitPrompt } from '@/components/ExitPrompt';
import { Leaderboard } from '@/components/Leaderboard';
import { ShareButtons, GaveSeaatSharePrompt } from '@/components/ShareButtons';
import { ArrivingTrains } from '@/components/ArrivingTrains';
import { getStation, getLine, SUBWAY_LINES } from '@/lib/subwayData';
import { Direction } from '@/lib/types';

export default function Home() {
  const {
    selectedLine,
    selectedDirection,
    selectedCar,
    seats,
    loading,
    mySessionId,
    setSelectedLine,
    setSelectedDirection,
    setSelectedCar,
    fetchSeats,
    deleteSeat,
    updateMyLocation,
    setNearestStation,
    reserveSeat,
    thankSeat,
    setSelectedTrainNo,
    selectedTrainNo,
  } = useSeatStore();

  // 현재 선택된 노선 정보
  const currentLine = getLine(selectedLine);

  // GPS 훅 사용 (자동 위치 감시) - 모든 노선에서 가장 가까운 역 찾기
  const {
    nearestStation,
    distance,
    loading: gpsLoading,
    error: gpsError,
    refresh: refreshGPS,
    startWatching,
    isWatching,
  } = useGPS({ autoWatch: true }); // lineId 제거하여 모든 노선 검색

  // 자동 하차 감지 훅
  const {
    isMonitoring,
    isNearExitStation,
    distanceToExit,
    confirmExit,
    dismissExitPrompt,
    showExitPrompt,
  } = useAutoExit({ enabled: !!mySessionId });

  // 내 좌석의 하차역 이름 가져오기
  const mySeat = seats.find((s) => s.sessionId === mySessionId);
  const myExitStationName = mySeat
    ? getStation(mySeat.lineId, mySeat.exitStation)?.name || mySeat.exitStationName
    : '';

  // GPS 위치가 변경되면 store 업데이트
  useEffect(() => {
    if (nearestStation) {
      setNearestStation(nearestStation);

      // 좌석 등록한 사용자라면 서버에 현재 위치 업데이트
      if (mySessionId) {
        updateMyLocation(nearestStation.id);
      }
    }
  }, [nearestStation, mySessionId, setNearestStation, updateMyLocation]);

  // 페이지 로드 시 세션 및 사용자 선택 정보 복원
  useEffect(() => {
    const restoreSession = async () => {
      // 1. 저장된 선택 정보 복원 (노선/방향/호차/열차)
      const savedLine = localStorage.getItem('selectedLine');
      const savedDirection = localStorage.getItem('selectedDirection') as Direction | null;
      const savedCar = localStorage.getItem('selectedCar');
      const savedTrainNo = localStorage.getItem('selectedTrainNo');

      const restoredState: Partial<{
        selectedLine: string;
        selectedDirection: Direction;
        selectedCar: number;
        selectedTrainNo: string | null;
      }> = {};

      if (savedLine) restoredState.selectedLine = savedLine;
      if (savedDirection) restoredState.selectedDirection = savedDirection;
      if (savedCar) restoredState.selectedCar = parseInt(savedCar);
      if (savedTrainNo) restoredState.selectedTrainNo = savedTrainNo;

      if (Object.keys(restoredState).length > 0) {
        useSeatStore.setState(restoredState);
      }

      // 2. 세션 ID가 있으면 좌석 정보로 덮어쓰기 (좌석 등록 상태가 우선)
      const savedSessionId = localStorage.getItem('mySessionId');
      if (savedSessionId) {
        useSeatStore.setState({ mySessionId: savedSessionId });

        try {
          const response = await fetch(`/api/seats/${savedSessionId}`);
          if (response.ok) {
            const result = await response.json();
            if (result.success && result.data) {
              const mySeatData = result.data;
              // 내 좌석의 노선, 방향, 호차로 자동 이동
              useSeatStore.setState({
                selectedLine: mySeatData.lineId,
                selectedDirection: mySeatData.direction,
                selectedCar: mySeatData.carNumber,
              });
            }
          } else {
            // 좌석이 없으면 세션 정리
            localStorage.removeItem('mySessionId');
            useSeatStore.setState({ mySessionId: null });
          }
        } catch (error) {
          console.error('Failed to restore seat:', error);
        }
      }
    };

    restoreSession();
  }, []);

  // 노선/방향/호차 변경 시 좌석 데이터 로드
  useEffect(() => {
    fetchSeats();
  }, [selectedLine, selectedCar, selectedDirection, fetchSeats]);

  // 실시간 업데이트를 위한 폴링 (5초마다, 백그라운드에서 조용히)
  // 화면이 비활성화되면 폴링 중지, 다시 활성화되면 즉시 새로고침
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    const startPolling = () => {
      if (interval) clearInterval(interval);
      interval = setInterval(() => {
        fetchSeats(true); // silent=true: loading 상태 변경 없이 백그라운드에서 업데이트
      }, 5000);
    };

    const stopPolling = () => {
      if (interval) {
        clearInterval(interval);
        interval = null;
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopPolling();
      } else {
        // 탭이 다시 활성화되면 즉시 새로고침 후 폴링 재시작
        fetchSeats(true);
        startPolling();
      }
    };

    // 초기 폴링 시작
    startPolling();

    // visibility 이벤트 리스너
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      stopPolling();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [fetchSeats]);

  // 노선 변경 시 방향 자동 설정
  useEffect(() => {
    if (currentLine?.isCircular) {
      // 순환선: 내선/외선
      if (selectedDirection !== 'inner' && selectedDirection !== 'outer') {
        setSelectedDirection('inner');
      }
    } else {
      // 일반 노선: 상행/하행
      if (selectedDirection !== 'up' && selectedDirection !== 'down') {
        setSelectedDirection('up');
      }
    }
  }, [selectedLine, currentLine, selectedDirection, setSelectedDirection]);

  // 양보 완료 공유 프롬프트 상태
  const [showSharePrompt, setShowSharePrompt] = useState(false);
  const [lastSeatInfo, setLastSeatInfo] = useState<{
    carNumber: number;
    stationName: string;
    lineName: string;
  } | null>(null);

  // 수동 설정 모드 토글
  const [showManualSettings, setShowManualSettings] = useState(false);

  // 호차 선택 섹션 참조 (스크롤용)
  const carSectionRef = useRef<HTMLDivElement>(null);

  // 열차 선택 핸들러 (호차 선택으로 스크롤)
  const handleTrainSelect = (trainNo: string, direction: Direction, lineId: string) => {
    setSelectedTrainNo(trainNo);
    setSelectedDirection(direction);
    setSelectedLine(lineId);

    // 호차 선택 섹션으로 스크롤
    setTimeout(() => {
      carSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 100);
  };

  const handleDeleteMySeat = async () => {
    if (mySessionId && confirm('등록한 좌석 정보를 삭제하시겠습니까?')) {
      // 공유용 정보 저장
      if (mySeat) {
        setLastSeatInfo({
          carNumber: mySeat.carNumber,
          stationName: nearestStation?.name || mySeat.exitStationName,
          lineName: currentLine?.name || '2호선',
        });
      }
      await deleteSeat(mySessionId);
      // 공유 프롬프트 표시
      setShowSharePrompt(true);
    }
  };

  // 현재역 기준 곧 비는 좌석 (현재역 또는 다음역에서 하차)
  const soonAvailableSeats = nearestStation
    ? seats.filter((seat) => seat.urgency === 'high')
    : [];

  return (
    <main className="min-h-screen bg-gradient-to-b from-blue-50 to-white py-8 px-4">
      {/* 양보 완료 공유 프롬프트 */}
      {showSharePrompt && lastSeatInfo && (
        <GaveSeaatSharePrompt
          onClose={() => setShowSharePrompt(false)}
          seatInfo={lastSeatInfo}
        />
      )}

      {/* 자동 하차 감지 프롬프트 */}
      <ExitPrompt
        show={showExitPrompt}
        stationName={myExitStationName}
        distanceToExit={distanceToExit}
        onConfirm={confirmExit}
        onDismiss={dismissExitPrompt}
      />

      <div className="max-w-4xl mx-auto">
        {/* 헤더 */}
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            🚇 지하철 좌석 찾기
          </h1>
          <p className="text-gray-600 text-sm">
            실시간 좌석 정보를 공유하고 편하게 앉아가세요
          </p>
          <div className="mt-3 flex justify-center">
            <ShareButtons type="app" />
          </div>
        </div>

        {/* 리더보드 */}
        <div className="mb-6">
          <Leaderboard />
        </div>

        {/* GPS 현재 위치 표시 */}
        <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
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
                    {isWatching && (
                      <span className="ml-2 text-green-600">● 실시간 추적 중</span>
                    )}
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

        {/* 도착 예정 열차 목록 - GPS 바로 다음 배치 */}
        <div className="mb-6">
          <ArrivingTrains
            stationName={nearestStation?.name || null}
            onSelectTrain={handleTrainSelect}
            selectedTrainNo={selectedTrainNo}
          />
        </div>

        {/* 곧 비는 좌석 알림 */}
        {soonAvailableSeats.length > 0 && (
          <div className="mb-6 p-4 bg-green-50 border border-green-300 rounded-lg">
            <h3 className="font-bold text-green-800 mb-2">
              🔥 곧 비는 좌석 ({soonAvailableSeats.length}개)
            </h3>
            <div className="space-y-2">
              {soonAvailableSeats.slice(0, 3).map((seat) => (
                <div
                  key={seat.sessionId}
                  className="flex items-center justify-between bg-white p-3 rounded-lg"
                >
                  <div>
                    <span className="font-semibold">{seat.carNumber}호차</span>
                    <span className="text-gray-600 ml-2">
                      {seat.seatPosition.zone === 'door' && '문 근처'}
                      {seat.seatPosition.zone === 'middle' && '중간'}
                      {seat.seatPosition.zone === 'end' && '끝'}
                      {' / '}
                      {seat.seatPosition.side === 'left' ? '왼쪽' : '오른쪽'}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-green-600 font-semibold">
                      {seat.exitStationName}역 하차
                    </span>
                    <p className="text-sm text-gray-500">
                      약 {seat.estimatedMinutes}분 후
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 내 등록 정보 */}
        {mySessionId && mySeat && (
          <div className={`mb-6 p-4 rounded-lg ${
            isNearExitStation
              ? 'bg-yellow-50 border-2 border-yellow-400 animate-pulse'
              : 'bg-green-50 border border-green-200'
          }`}>
            <div className="flex justify-between items-center">
              <div>
                <p className={`font-semibold ${isNearExitStation ? 'text-yellow-800' : 'text-green-800'}`}>
                  {isNearExitStation ? '🚉 하차역 근처!' : '✅ 좌석 정보 등록됨'}
                </p>
                <p className={`text-sm ${isNearExitStation ? 'text-yellow-700' : 'text-green-600'}`}>
                  {isNearExitStation ? (
                    <>
                      {myExitStationName}역 도착 예정
                      {distanceToExit !== null && (
                        <span className="ml-1">(약 {distanceToExit}m)</span>
                      )}
                    </>
                  ) : (
                    <>
                      다른 사람들이 당신의 정보를 보고 있어요
                      {nearestStation && (
                        <span className="ml-2">
                          (현재 위치: {nearestStation.name}역)
                        </span>
                      )}
                    </>
                  )}
                </p>
                {isMonitoring && !isNearExitStation && (
                  <p className="text-xs text-gray-500 mt-1">
                    📡 자동 하차 감지 활성화됨 • 하차역: {myExitStationName}역
                  </p>
                )}
              </div>
              <button
                onClick={handleDeleteMySeat}
                className={`px-4 py-2 text-white rounded transition ${
                  isNearExitStation
                    ? 'bg-yellow-500 hover:bg-yellow-600'
                    : 'bg-red-500 hover:bg-red-600'
                }`}
              >
                {isNearExitStation ? '지금 내려요' : '하차 완료'}
              </button>
            </div>
          </div>
        )}

        {/* 액션 버튼 */}
        <div className="flex gap-4 mb-8">
          {mySessionId ? (
            <button
              onClick={handleDeleteMySeat}
              className="flex-1 py-4 bg-red-500 text-white rounded-lg text-center font-semibold hover:bg-red-600 transition shadow-lg"
            >
              🚪 내렸어요
            </button>
          ) : (
            <div className="flex-1 py-4 bg-blue-100 text-blue-700 rounded-lg text-center font-semibold border-2 border-dashed border-blue-300">
              👆 위 좌석을 클릭하여 등록하세요
            </div>
          )}
          <button
            onClick={() => fetchSeats()}
            className="flex-1 py-4 bg-gray-600 text-white rounded-lg font-semibold hover:bg-gray-700 transition shadow-lg"
          >
            🔄 새로고침
          </button>
        </div>

        {/* 수동 노선/방향 설정 (접을 수 있음) */}
        <div className="mb-4">
          <button
            onClick={() => setShowManualSettings(!showManualSettings)}
            className="w-full flex items-center justify-between px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 transition"
          >
            <span>
              {selectedTrainNo
                ? `현재: ${currentLine?.name || selectedLine} / ${
                    selectedDirection === 'inner' ? '내선' :
                    selectedDirection === 'outer' ? '외선' :
                    selectedDirection === 'up' ? '상행' : '하행'
                  }`
                : '노선/방향 수동 설정'}
            </span>
            <span className={`transition-transform ${showManualSettings ? 'rotate-180' : ''}`}>
              ▼
            </span>
          </button>

          {showManualSettings && (
            <div className="mt-3 p-4 bg-gray-50 rounded-lg border border-gray-200 space-y-4">
              {/* 노선 선택 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  노선 선택:
                </label>
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {SUBWAY_LINES.map((line) => (
                    <button
                      key={line.id}
                      onClick={() => {
                        setSelectedLine(line.id);
                        setSelectedTrainNo(null); // 수동 선택시 열차 선택 해제
                      }}
                      className={`px-4 py-2 rounded-lg font-semibold whitespace-nowrap transition ${
                        selectedLine === line.id
                          ? 'text-white'
                          : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                      }`}
                      style={{
                        backgroundColor: selectedLine === line.id ? line.color : undefined,
                      }}
                    >
                      {line.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* 방향 선택 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  방향 선택:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {currentLine?.isCircular ? (
                    <>
                      <button
                        onClick={() => setSelectedDirection('inner')}
                        className={`py-3 rounded-lg font-semibold transition ${
                          selectedDirection === 'inner'
                            ? 'bg-green-600 text-white'
                            : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        🔄 내선 (시계방향)
                      </button>
                      <button
                        onClick={() => setSelectedDirection('outer')}
                        className={`py-3 rounded-lg font-semibold transition ${
                          selectedDirection === 'outer'
                            ? 'bg-green-600 text-white'
                            : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        🔃 외선 (반시계)
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => setSelectedDirection('up')}
                        className={`py-3 rounded-lg font-semibold transition ${
                          selectedDirection === 'up'
                            ? 'bg-green-600 text-white'
                            : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        ⬆️ 상행 ({currentLine?.upTerminal || '상행'})
                      </button>
                      <button
                        onClick={() => setSelectedDirection('down')}
                        className={`py-3 rounded-lg font-semibold transition ${
                          selectedDirection === 'down'
                            ? 'bg-green-600 text-white'
                            : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        ⬇️ 하행 ({currentLine?.downTerminal || '하행'})
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 호차 선택 - 열차 모양 UI */}
        <div className="mb-6" ref={carSectionRef}>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-gray-700">
              호차 선택:
            </label>
            <span className="text-sm text-blue-600 font-semibold">
              {selectedCar}호차
            </span>
          </div>
          {selectedTrainNo && (
            <div className="mb-2 px-3 py-2 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-700">
              열차 {selectedTrainNo} 선택됨 - 호차를 선택하세요
            </div>
          )}
          <div className="bg-gray-100 rounded-lg p-2 overflow-x-auto">
            <div className="flex gap-1 min-w-max">
              {/* 앞 (기관실) */}
              <div className="w-6 h-10 bg-gray-400 rounded-l-full flex items-center justify-center">
                <span className="text-[8px] text-white">앞</span>
              </div>
              {/* 호차들 */}
              {Array.from({ length: 10 }, (_, i) => i + 1).map((num) => (
                <button
                  key={num}
                  onClick={() => setSelectedCar(num)}
                  className={`w-10 h-10 rounded text-sm font-bold transition-all ${
                    selectedCar === num
                      ? 'bg-blue-600 text-white scale-110 shadow-lg'
                      : 'bg-white text-gray-700 border border-gray-300 hover:bg-blue-50'
                  } ${mySeat?.carNumber === num ? 'ring-2 ring-green-500' : ''}`}
                >
                  {num}
                </button>
              ))}
              {/* 뒤 */}
              <div className="w-6 h-10 bg-gray-400 rounded-r-full flex items-center justify-center">
                <span className="text-[8px] text-white">뒤</span>
              </div>
            </div>
          </div>
          {mySeat && (
            <p className="text-xs text-green-600 mt-1 text-center">
              💺 내 좌석: {mySeat.carNumber}호차
            </p>
          )}
        </div>

        {/* 좌석 맵 */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">로딩 중...</p>
          </div>
        ) : (
          <SeatMap
            seats={seats}
            carNumber={selectedCar}
            lineId={selectedLine}
            currentStation={nearestStation?.name}
            nearestStationFromGPS={nearestStation}
            disabled={!selectedTrainNo}
          />
        )}

        {/* 통계 */}
        <div className="mt-8 text-center text-sm text-gray-500">
          <p>총 {seats.length}개의 좌석 정보</p>
          <p className="text-xs text-gray-400 mt-1 flex items-center justify-center gap-1">
            <span className="inline-block w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
            실시간 자동 업데이트
          </p>
        </div>
      </div>
    </main>
  );
}
