// components/FavoriteStations.tsx
'use client';

import { useFavorites } from '@/hooks/useFavorites';

interface FavoriteStationsProps {
  onSelectStation?: (stationId: string, stationName: string) => void;
}

export function FavoriteStations({ onSelectStation }: FavoriteStationsProps) {
  const { favorites, removeFavorite } = useFavorites();

  if (favorites.length === 0) {
    return null;
  }

  return (
    <div className="mb-4">
      <h3 className="text-sm font-semibold text-gray-700 mb-2">
        ⭐ 즐겨찾기 역
      </h3>
      <div className="flex flex-wrap gap-2">
        {favorites.map((fav) => (
          <div
            key={fav.stationId}
            className="inline-flex items-center bg-yellow-50 border border-yellow-200 rounded-full px-3 py-1"
          >
            <button
              onClick={() => onSelectStation?.(fav.stationId, fav.stationName)}
              className="text-sm font-medium text-yellow-800 hover:text-yellow-900"
            >
              {fav.stationName}역
            </button>
            <button
              onClick={() => removeFavorite(fav.stationId)}
              className="ml-2 text-yellow-500 hover:text-yellow-700 text-xs"
              title="즐겨찾기 해제"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
