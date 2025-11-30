// hooks/useGPS.ts
'use client';

import { useState, useEffect, useCallback } from 'react';
import { Station, Coordinates } from '@/lib/types';
import {
  getCurrentPosition,
  findNearestStation,
  watchPosition,
  clearWatch,
} from '@/lib/gps';

interface UseGPSOptions {
  lineId?: string;
  autoWatch?: boolean; // 자동으로 위치 변경 감시
  watchInterval?: number; // 위치 업데이트 간격 (ms)
}

interface UseGPSReturn {
  position: Coordinates | null;
  nearestStation: Station | null;
  distance: number | null; // 가장 가까운 역까지의 거리 (m)
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  startWatching: () => void;
  stopWatching: () => void;
  isWatching: boolean;
}

export function useGPS(options: UseGPSOptions = {}): UseGPSReturn {
  const { lineId, autoWatch = false } = options;

  const [position, setPosition] = useState<Coordinates | null>(null);
  const [nearestStation, setNearestStation] = useState<Station | null>(null);
  const [distance, setDistance] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [watchId, setWatchId] = useState<number | null>(null);
  const [isWatching, setIsWatching] = useState(false);

  // 위치 업데이트 시 가장 가까운 역 계산
  const updateNearestStation = useCallback(
    (coords: Coordinates) => {
      const result = findNearestStation(coords.lat, coords.lng, lineId);
      if (result) {
        setNearestStation(result.station);
        setDistance(Math.round(result.distance));
      }
    },
    [lineId]
  );

  // 현재 위치 가져오기
  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const coords = await getCurrentPosition();
      setPosition(coords);
      updateNearestStation(coords);
    } catch (err) {
      setError(err instanceof Error ? err.message : '위치를 가져올 수 없습니다.');
    } finally {
      setLoading(false);
    }
  }, [updateNearestStation]);

  // 위치 감시 시작
  const startWatching = useCallback(() => {
    if (watchId !== null) return;

    const id = watchPosition(
      (coords) => {
        setPosition(coords);
        updateNearestStation(coords);
        setError(null);
      },
      (err) => {
        setError(err.message);
      }
    );

    if (id !== null) {
      setWatchId(id);
      setIsWatching(true);
    }
  }, [watchId, updateNearestStation]);

  // 위치 감시 중지
  const stopWatching = useCallback(() => {
    if (watchId !== null) {
      clearWatch(watchId);
      setWatchId(null);
      setIsWatching(false);
    }
  }, [watchId]);

  // 초기 로드 및 자동 감시
  useEffect(() => {
    refresh();

    if (autoWatch) {
      startWatching();
    }

    return () => {
      if (watchId !== null) {
        clearWatch(watchId);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // lineId 변경 시 가장 가까운 역 재계산
  useEffect(() => {
    if (position) {
      updateNearestStation(position);
    }
  }, [lineId, position, updateNearestStation]);

  return {
    position,
    nearestStation,
    distance,
    loading,
    error,
    refresh,
    startWatching,
    stopWatching,
    isWatching,
  };
}
