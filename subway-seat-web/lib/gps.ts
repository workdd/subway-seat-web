// lib/gps.ts
import { Station, Coordinates } from './types';
import { SUBWAY_LINES } from './subwayData';

/**
 * Haversine 공식을 사용하여 두 GPS 좌표 간의 거리를 계산 (미터 단위)
 */
export function calculateDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371000; // 지구 반지름 (미터)
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(deg: number): number {
  return deg * (Math.PI / 180);
}

/**
 * 주어진 좌표에서 가장 가까운 역을 찾음
 */
export function findNearestStation(
  lat: number,
  lng: number,
  lineId?: string
): { station: Station; distance: number } | null {
  const lines = lineId
    ? SUBWAY_LINES.filter((l) => l.id === lineId)
    : SUBWAY_LINES;

  let nearest: { station: Station; distance: number } | null = null;

  for (const line of lines) {
    for (const station of line.stations) {
      const distance = calculateDistance(
        lat,
        lng,
        station.coordinates.lat,
        station.coordinates.lng
      );

      if (!nearest || distance < nearest.distance) {
        nearest = { station, distance };
      }
    }
  }

  return nearest;
}

/**
 * 브라우저 Geolocation API를 사용하여 현재 위치를 가져옴
 */
export function getCurrentPosition(): Promise<Coordinates> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation이 지원되지 않는 브라우저입니다.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
      },
      (error) => {
        let message: string;
        switch (error.code) {
          case error.PERMISSION_DENIED:
            message = '위치 권한이 거부되었습니다.';
            break;
          case error.POSITION_UNAVAILABLE:
            message = '위치 정보를 사용할 수 없습니다.';
            break;
          case error.TIMEOUT:
            message = '위치 요청 시간이 초과되었습니다.';
            break;
          default:
            message = '알 수 없는 오류가 발생했습니다.';
        }
        reject(new Error(message));
      },
      {
        enableHighAccuracy: false, // 배터리 절약을 위해 balanced 모드
        timeout: 10000,
        maximumAge: 60000, // 1분간 캐시된 위치 사용 가능
      }
    );
  });
}

/**
 * 위치 변경 감시 시작
 */
export function watchPosition(
  onUpdate: (coords: Coordinates) => void,
  onError: (error: Error) => void
): number | null {
  if (!navigator.geolocation) {
    onError(new Error('Geolocation이 지원되지 않는 브라우저입니다.'));
    return null;
  }

  return navigator.geolocation.watchPosition(
    (position) => {
      onUpdate({
        lat: position.coords.latitude,
        lng: position.coords.longitude,
      });
    },
    (error) => {
      let message: string;
      switch (error.code) {
        case error.PERMISSION_DENIED:
          message = '위치 권한이 거부되었습니다.';
          break;
        case error.POSITION_UNAVAILABLE:
          message = '위치 정보를 사용할 수 없습니다.';
          break;
        case error.TIMEOUT:
          message = '위치 요청 시간이 초과되었습니다.';
          break;
        default:
          message = '알 수 없는 오류가 발생했습니다.';
      }
      onError(new Error(message));
    },
    {
      enableHighAccuracy: false,
      timeout: 15000,
      maximumAge: 30000, // 30초간 캐시된 위치 사용
    }
  );
}

/**
 * 위치 감시 중지
 */
export function clearWatch(watchId: number): void {
  if (navigator.geolocation) {
    navigator.geolocation.clearWatch(watchId);
  }
}

/**
 * 역 근처인지 확인 (기본 500m 반경)
 */
export function isNearStation(
  userLat: number,
  userLng: number,
  station: Station,
  radiusMeters: number = 500
): boolean {
  const distance = calculateDistance(
    userLat,
    userLng,
    station.coordinates.lat,
    station.coordinates.lng
  );
  return distance <= radiusMeters;
}
