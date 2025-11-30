// components/ExitPrompt.tsx
'use client';

import { useEffect, useState } from 'react';

interface ExitPromptProps {
  show: boolean;
  stationName: string;
  distanceToExit: number | null;
  onConfirm: () => void;
  onDismiss: () => void;
}

export function ExitPrompt({
  show,
  stationName,
  distanceToExit,
  onConfirm,
  onDismiss,
}: ExitPromptProps) {
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (show) {
      setIsAnimating(true);
    }
  }, [show]);

  if (!show) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div
        className={`bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 transform transition-all duration-300 ${
          isAnimating ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
        }`}
      >
        {/* 아이콘 */}
        <div className="text-center mb-4">
          <div className="w-20 h-20 mx-auto bg-green-100 rounded-full flex items-center justify-center mb-3 animate-pulse">
            <span className="text-4xl">🚉</span>
          </div>
          <h2 className="text-xl font-bold text-gray-900">하차역 도착!</h2>
        </div>

        {/* 정보 */}
        <div className="text-center mb-6">
          <p className="text-lg font-semibold text-green-600 mb-1">
            {stationName}역에 도착했습니다
          </p>
          {distanceToExit !== null && (
            <p className="text-sm text-gray-500">
              (약 {distanceToExit}m 거리)
            </p>
          )}
          <p className="text-gray-600 mt-3">
            좌석 정보를 삭제하시겠습니까?
          </p>
        </div>

        {/* 버튼 */}
        <div className="flex gap-3">
          <button
            onClick={onDismiss}
            className="flex-1 py-3 px-4 bg-gray-100 hover:bg-gray-200 rounded-xl font-semibold text-gray-700 transition"
          >
            아직이에요
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 py-3 px-4 bg-green-600 hover:bg-green-700 rounded-xl font-semibold text-white transition"
          >
            네, 내려요!
          </button>
        </div>

        {/* 안내 */}
        <p className="text-center text-xs text-gray-400 mt-4">
          내리면 다른 승객이 좌석을 확인할 수 있어요
        </p>
      </div>
    </div>
  );
}
