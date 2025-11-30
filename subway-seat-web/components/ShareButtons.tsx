// components/ShareButtons.tsx
'use client';

import { useState } from 'react';

interface ShareButtonsProps {
  type: 'seat_available' | 'gave_seat' | 'app';
  seatInfo?: {
    carNumber: number;
    stationName: string;
    lineName: string;
  };
}

export function ShareButtons({ type, seatInfo }: ShareButtonsProps) {
  const [copied, setCopied] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const getShareText = () => {
    const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';

    switch (type) {
      case 'seat_available':
        return {
          title: '지금 자리 났어요!',
          text: `🚇 ${seatInfo?.lineName} ${seatInfo?.carNumber}호차\n📍 ${seatInfo?.stationName}역 근처\n\n곧 비는 좌석이 있어요!`,
          url: baseUrl,
        };
      case 'gave_seat':
        return {
          title: '좌석 양보했어요',
          text: `🎉 방금 ${seatInfo?.lineName}에서 좌석을 양보했어요!\n\n지하철 좌석 찾기 앱으로 서로 양보해요 💛`,
          url: baseUrl,
        };
      case 'app':
      default:
        return {
          title: '지하철 좌석 찾기',
          text: '🚇 곧 비는 좌석을 미리 확인하세요!\n실시간 지하철 좌석 정보 공유 서비스',
          url: baseUrl,
        };
    }
  };

  const shareData = getShareText();

  // 네이티브 공유 (모바일)
  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: shareData.title,
          text: shareData.text,
          url: shareData.url,
        });
      } catch (error) {
        // 사용자가 취소한 경우
        console.log('Share cancelled');
      }
    } else {
      setShowModal(true);
    }
  };

  // 카카오톡 공유
  const handleKakaoShare = () => {
    const kakaoUrl = `https://sharer.kakao.com/talk/friends/picker/link?url=${encodeURIComponent(
      shareData.url
    )}&text=${encodeURIComponent(shareData.text)}`;

    // 카카오톡 앱 스킴 시도
    const kakaoScheme = `kakaotalk://msg/text/${encodeURIComponent(
      shareData.text + '\n\n' + shareData.url
    )}`;

    // 모바일인지 확인
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);

    if (isMobile) {
      window.location.href = kakaoScheme;
      // 앱이 없으면 웹 공유 페이지로
      setTimeout(() => {
        window.open(kakaoUrl, '_blank');
      }, 500);
    } else {
      window.open(kakaoUrl, '_blank', 'width=600,height=400');
    }
  };

  // 트위터 공유
  const handleTwitterShare = () => {
    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
      shareData.text
    )}&url=${encodeURIComponent(shareData.url)}`;
    window.open(twitterUrl, '_blank', 'width=600,height=400');
  };

  // 링크 복사
  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareData.text + '\n\n' + shareData.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  return (
    <>
      <button
        onClick={handleNativeShare}
        className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition text-sm font-medium"
      >
        <span>📤</span>
        <span>공유하기</span>
      </button>

      {/* 공유 모달 (네이티브 공유 미지원 시) */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50 p-4">
          <div className="bg-white rounded-t-2xl sm:rounded-2xl w-full max-w-sm overflow-hidden">
            <div className="p-4 border-b">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-lg">공유하기</h3>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  ×
                </button>
              </div>
            </div>

            <div className="p-4">
              {/* 공유 미리보기 */}
              <div className="bg-gray-50 rounded-lg p-3 mb-4 text-sm text-gray-700">
                {shareData.text}
              </div>

              {/* 공유 버튼들 */}
              <div className="grid grid-cols-3 gap-3">
                <button
                  onClick={handleKakaoShare}
                  className="flex flex-col items-center gap-2 p-3 rounded-lg hover:bg-yellow-50 transition"
                >
                  <div className="w-12 h-12 bg-yellow-400 rounded-xl flex items-center justify-center text-2xl">
                    💬
                  </div>
                  <span className="text-xs text-gray-600">카카오톡</span>
                </button>

                <button
                  onClick={handleTwitterShare}
                  className="flex flex-col items-center gap-2 p-3 rounded-lg hover:bg-blue-50 transition"
                >
                  <div className="w-12 h-12 bg-black rounded-xl flex items-center justify-center text-2xl text-white">
                    𝕏
                  </div>
                  <span className="text-xs text-gray-600">X (트위터)</span>
                </button>

                <button
                  onClick={handleCopyLink}
                  className="flex flex-col items-center gap-2 p-3 rounded-lg hover:bg-gray-100 transition"
                >
                  <div className="w-12 h-12 bg-gray-200 rounded-xl flex items-center justify-center text-2xl">
                    {copied ? '✓' : '🔗'}
                  </div>
                  <span className="text-xs text-gray-600">
                    {copied ? '복사됨!' : '링크 복사'}
                  </span>
                </button>
              </div>
            </div>

            <div className="p-4 border-t">
              <button
                onClick={() => setShowModal(false)}
                className="w-full py-3 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition"
              >
                닫기
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// 양보 완료 후 공유 유도 컴포넌트
export function GaveSeaatSharePrompt({
  onClose,
  seatInfo,
}: {
  onClose: () => void;
  seatInfo: { carNumber: number; stationName: string; lineName: string };
}) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden text-center">
        <div className="p-6">
          <div className="text-6xl mb-4">🎉</div>
          <h3 className="text-xl font-bold text-gray-800 mb-2">
            좌석 양보 완료!
          </h3>
          <p className="text-gray-600 mb-6">
            당신의 작은 배려가 누군가에게 큰 힘이 돼요
          </p>

          <ShareButtons type="gave_seat" seatInfo={seatInfo} />

          <p className="text-xs text-gray-400 mt-4">
            친구들에게 공유하고 함께 양보 문화를 만들어요
          </p>
        </div>

        <button
          onClick={onClose}
          className="w-full py-4 border-t text-gray-500 hover:bg-gray-50 transition"
        >
          닫기
        </button>
      </div>
    </div>
  );
}
