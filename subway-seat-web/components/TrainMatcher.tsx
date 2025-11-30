// components/TrainMatcher.tsx
'use client';

import { useState, useEffect } from 'react';
import { useSeatStore } from '@/store/seatStore';

interface Train {
  trainNo: string;
  currentStation: string;
  destinationStation: string;
  direction: 'inner' | 'outer';
  status: string;
}

interface TrainMatcherProps {
  onTrainSelect: (trainNo: string | null) => void;
}

export function TrainMatcher({ onTrainSelect }: TrainMatcherProps) {
  const { selectedLine, selectedDirection, nearestStation } = useSeatStore();
  const [trains, setTrains] = useState<Train[]>([]);
  const [selectedTrain, setSelectedTrain] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const fetchTrains = async () => {
      try {
        const response = await fetch(`/api/realtime/trains?lineId=${selectedLine}`);
        const result = await response.json();

        if (result.success) {
          // 현재 위치 근처 열차 필터링
          const filteredTrains = result.data.trains.filter(
            (t: Train) => t.direction === selectedDirection
          );
          setTrains(filteredTrains);
        }
      } catch (error) {
        console.error('Failed to fetch trains:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTrains();
    const interval = setInterval(fetchTrains, 30000);
    return () => clearInterval(interval);
  }, [selectedLine, selectedDirection]);

  // 현재 위치 근처 열차 찾기
  const nearbyTrains = nearestStation
    ? trains.filter(t => t.currentStation === nearestStation.name)
    : [];

  const handleTrainSelect = (trainNo: string) => {
    if (selectedTrain === trainNo) {
      setSelectedTrain(null);
      onTrainSelect(null);
    } else {
      setSelectedTrain(trainNo);
      onTrainSelect(trainNo);
    }
  };

  if (!expanded) {
    return (
      <button
        onClick={() => setExpanded(true)}
        className="w-full py-2 px-4 bg-purple-100 text-purple-700 rounded-lg text-sm hover:bg-purple-200 transition flex items-center justify-center gap-2"
      >
        🚃 내가 탄 열차 선택하기
        {selectedTrain && (
          <span className="bg-purple-600 text-white px-2 py-0.5 rounded text-xs">
            {selectedTrain}열차
          </span>
        )}
      </button>
    );
  }

  return (
    <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
      <div className="flex justify-between items-center mb-3">
        <h3 className="font-bold text-purple-800 text-sm">
          🚃 내가 탄 열차 선택
        </h3>
        <button
          onClick={() => setExpanded(false)}
          className="text-purple-600 hover:text-purple-800 text-sm"
        >
          접기
        </button>
      </div>

      <p className="text-xs text-purple-600 mb-3">
        같은 열차에 탄 사람들끼리 좌석 정보를 공유할 수 있어요.
        <br />
        열차 번호는 객차 내 안내판이나 앱에서 확인하세요.
      </p>

      {loading ? (
        <div className="text-center py-2 text-purple-600">
          <span className="animate-pulse">열차 정보 로딩 중...</span>
        </div>
      ) : (
        <>
          {/* 현재 위치 근처 열차 */}
          {nearbyTrains.length > 0 && (
            <div className="mb-3">
              <p className="text-xs text-purple-700 mb-2 font-semibold">
                📍 {nearestStation?.name}역 근처 열차
              </p>
              <div className="flex flex-wrap gap-2">
                {nearbyTrains.map(train => (
                  <button
                    key={train.trainNo}
                    onClick={() => handleTrainSelect(train.trainNo)}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition ${
                      selectedTrain === train.trainNo
                        ? 'bg-purple-600 text-white'
                        : 'bg-white text-purple-700 border border-purple-300 hover:bg-purple-100'
                    }`}
                  >
                    <div>{train.trainNo}열차</div>
                    <div className="text-[10px] opacity-75">
                      {train.status} • {train.destinationStation}행
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 전체 열차 목록 */}
          <div>
            <p className="text-xs text-purple-700 mb-2">
              {nearbyTrains.length > 0 ? '다른 열차' : '운행 중인 열차'}
            </p>
            <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto">
              {trains
                .filter(t => !nearbyTrains.find(n => n.trainNo === t.trainNo))
                .slice(0, 10)
                .map(train => (
                  <button
                    key={train.trainNo}
                    onClick={() => handleTrainSelect(train.trainNo)}
                    className={`px-2 py-1 rounded text-xs font-medium transition ${
                      selectedTrain === train.trainNo
                        ? 'bg-purple-600 text-white'
                        : 'bg-white text-purple-600 border border-purple-200 hover:bg-purple-100'
                    }`}
                  >
                    {train.trainNo} ({train.currentStation})
                  </button>
                ))}
            </div>
          </div>

          {/* 직접 입력 */}
          <div className="mt-3 pt-3 border-t border-purple-200">
            <p className="text-xs text-purple-600 mb-2">
              또는 열차 번호 직접 입력:
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="예: 2191"
                className="flex-1 px-3 py-2 border border-purple-300 rounded text-sm focus:outline-none focus:border-purple-500"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    const value = (e.target as HTMLInputElement).value;
                    if (value) {
                      handleTrainSelect(value);
                    }
                  }
                }}
              />
              <button
                onClick={() => {
                  setSelectedTrain(null);
                  onTrainSelect(null);
                }}
                className="px-3 py-2 bg-gray-200 text-gray-600 rounded text-sm hover:bg-gray-300"
              >
                초기화
              </button>
            </div>
          </div>
        </>
      )}

      {selectedTrain && (
        <div className="mt-3 p-2 bg-purple-600 text-white rounded text-center text-sm">
          <strong>{selectedTrain}</strong>열차 선택됨 - 같은 열차 승객과 연결됩니다
        </div>
      )}
    </div>
  );
}
