// hooks/useFavorites.ts
'use client';

import { useState, useEffect, useCallback } from 'react';

interface FavoriteStation {
  lineId: string;
  stationId: string;
  stationName: string;
  addedAt: number;
}

interface UseFavoritesReturn {
  favorites: FavoriteStation[];
  addFavorite: (lineId: string, stationId: string, stationName: string) => void;
  removeFavorite: (stationId: string) => void;
  isFavorite: (stationId: string) => boolean;
  toggleFavorite: (lineId: string, stationId: string, stationName: string) => void;
}

const STORAGE_KEY = 'favoriteStations';

export function useFavorites(): UseFavoritesReturn {
  const [favorites, setFavorites] = useState<FavoriteStation[]>([]);

  // 로컬 스토리지에서 즐겨찾기 로드
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setFavorites(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Failed to load favorites:', error);
    }
  }, []);

  // 즐겨찾기 저장
  const saveFavorites = useCallback((newFavorites: FavoriteStation[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newFavorites));
      setFavorites(newFavorites);
    } catch (error) {
      console.error('Failed to save favorites:', error);
    }
  }, []);

  // 즐겨찾기 추가
  const addFavorite = useCallback(
    (lineId: string, stationId: string, stationName: string) => {
      if (favorites.some((f) => f.stationId === stationId)) return;

      const newFavorites = [
        ...favorites,
        {
          lineId,
          stationId,
          stationName,
          addedAt: Date.now(),
        },
      ];
      saveFavorites(newFavorites);
    },
    [favorites, saveFavorites]
  );

  // 즐겨찾기 제거
  const removeFavorite = useCallback(
    (stationId: string) => {
      const newFavorites = favorites.filter((f) => f.stationId !== stationId);
      saveFavorites(newFavorites);
    },
    [favorites, saveFavorites]
  );

  // 즐겨찾기 여부 확인
  const isFavorite = useCallback(
    (stationId: string) => {
      return favorites.some((f) => f.stationId === stationId);
    },
    [favorites]
  );

  // 즐겨찾기 토글
  const toggleFavorite = useCallback(
    (lineId: string, stationId: string, stationName: string) => {
      if (isFavorite(stationId)) {
        removeFavorite(stationId);
      } else {
        addFavorite(lineId, stationId, stationName);
      }
    },
    [isFavorite, removeFavorite, addFavorite]
  );

  return {
    favorites,
    addFavorite,
    removeFavorite,
    isFavorite,
    toggleFavorite,
  };
}
