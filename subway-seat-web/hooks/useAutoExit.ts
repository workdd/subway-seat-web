// hooks/useAutoExit.ts
'use client';

import { useEffect, useRef, useCallback, useState } from 'react';
import { useSeatStore } from '@/store/seatStore';
import { useGPS } from './useGPS';
import { calculateDistance } from '@/lib/gps';
import { getStation } from '@/lib/subwayData';

interface UseAutoExitOptions {
  enabled?: boolean;
  checkInterval?: number; // 확인 간격 (ms)
  proximityThreshold?: number; // 역 근접 인식 거리 (m)
}

interface UseAutoExitReturn {
  isMonitoring: boolean;
  isNearExitStation: boolean;
  distanceToExit: number | null;
  startMonitoring: () => void;
  stopMonitoring: () => void;
  confirmExit: () => Promise<void>;
  dismissExitPrompt: () => void;
  showExitPrompt: boolean;
}

export function useAutoExit(options: UseAutoExitOptions = {}): UseAutoExitReturn {
  const {
    enabled = true,
    checkInterval = 5000, // 5초마다 체크
    proximityThreshold = 200, // 200m 이내
  } = options;

  const { mySessionId, deleteSeat, seats } = useSeatStore();
  const { position, startWatching, stopWatching, isWatching } = useGPS({
    autoWatch: false,
  });

  const [isMonitoring, setIsMonitoring] = useState(false);
  const [isNearExitStation, setIsNearExitStation] = useState(false);
  const [distanceToExit, setDistanceToExit] = useState<number | null>(null);
  const [showExitPrompt, setShowExitPrompt] = useState(false);
  const checkIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const hasPromptedRef = useRef(false);

  // 내 좌석 정보 가져오기
  const getMySeat = useCallback(() => {
    if (!mySessionId) return null;
    return seats.find((s) => s.sessionId === mySessionId) || null;
  }, [mySessionId, seats]);

  // 하차역 도착 확인
  const checkExitStation = useCallback(() => {
    if (!position || !mySessionId) return;

    const mySeat = getMySeat();
    if (!mySeat) return;

    // 하차역 좌표 가져오기
    const exitStation = getStation(mySeat.lineId, mySeat.exitStation);
    if (!exitStation?.coordinates) return;

    // 하차역까지 거리 계산
    const distance = calculateDistance(
      position.lat,
      position.lng,
      exitStation.coordinates.lat,
      exitStation.coordinates.lng
    );

    const isNear = distance <= proximityThreshold;

    setDistanceToExit(Math.round(distance));
    setIsNearExitStation(isNear);

    // 하차역에 가까워졌고, 아직 프롬프트를 보여주지 않았다면
    if (isNear && !hasPromptedRef.current) {
      hasPromptedRef.current = true;
      setShowExitPrompt(true);
    }
  }, [position, mySessionId, getMySeat, proximityThreshold]);

  // 모니터링 시작
  const startMonitoring = useCallback(() => {
    if (!enabled || !mySessionId || isMonitoring) return;

    setIsMonitoring(true);
    hasPromptedRef.current = false;
    startWatching();

    // 주기적으로 하차역 도착 확인
    checkIntervalRef.current = setInterval(checkExitStation, checkInterval);
  }, [enabled, mySessionId, isMonitoring, startWatching, checkExitStation, checkInterval]);

  // 모니터링 중지
  const stopMonitoring = useCallback(() => {
    setIsMonitoring(false);
    stopWatching();

    if (checkIntervalRef.current) {
      clearInterval(checkIntervalRef.current);
      checkIntervalRef.current = null;
    }
  }, [stopWatching]);

  // 하차 확인 (좌석 정보 삭제)
  const confirmExit = useCallback(async () => {
    if (!mySessionId) return;

    try {
      await deleteSeat(mySessionId);
      setShowExitPrompt(false);
      stopMonitoring();
    } catch (error) {
      console.error('Failed to confirm exit:', error);
    }
  }, [mySessionId, deleteSeat, stopMonitoring]);

  // 하차 프롬프트 무시
  const dismissExitPrompt = useCallback(() => {
    setShowExitPrompt(false);
    // 10초 후 다시 프롬프트 가능
    setTimeout(() => {
      hasPromptedRef.current = false;
    }, 10000);
  }, []);

  // 위치 변경 시 하차역 체크
  useEffect(() => {
    if (isMonitoring && position) {
      checkExitStation();
    }
  }, [position, isMonitoring, checkExitStation]);

  // 세션 ID가 있으면 자동으로 모니터링 시작
  useEffect(() => {
    if (enabled && mySessionId && !isMonitoring) {
      startMonitoring();
    }

    return () => {
      stopMonitoring();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mySessionId, enabled]);

  return {
    isMonitoring,
    isNearExitStation,
    distanceToExit,
    startMonitoring,
    stopMonitoring,
    confirmExit,
    dismissExitPrompt,
    showExitPrompt,
  };
}
