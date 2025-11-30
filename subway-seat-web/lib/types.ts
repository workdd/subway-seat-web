// lib/types.ts

export interface SubwayLine {
  id: string;              // 'line-2'
  name: string;            // '2호선'
  color: string;           // '#00A84D'
  isCircular?: boolean;    // 순환선 여부 (2호선만 true)
  stations: Station[];
  // 일반 노선의 종점 정보 (방향 표시용)
  upTerminal?: string;     // 상행 종점 (예: '소요산')
  downTerminal?: string;   // 하행 종점 (예: '인천')
}

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface Station {
  id: string;              // 'station-201'
  name: string;            // '시청'
  order: number;           // 노선 내 순서
  coordinates: Coordinates; // GPS 좌표
}

export interface SeatPosition {
  zone: 'door' | 'middle' | 'end';
  side: 'left' | 'right';
  seatIndex?: number;  // 해당 구역 내 좌석 번호 (0부터 시작)
}

// 노선 방향
// - 순환선 (2호선): inner(내선/시계방향) / outer(외선/반시계방향)
// - 일반 노선: up(상행) / down(하행)
export type Direction = 'inner' | 'outer' | 'up' | 'down';

// 방향 레이블 (UI 표시용)
export const DIRECTION_LABELS: Record<Direction, string> = {
  inner: '내선 (시계방향)',
  outer: '외선 (반시계방향)',
  up: '상행',
  down: '하행',
};

export interface SeatInfo {
  sessionId: string;       // UUID
  lineId: string;          // 'line-2'
  direction: Direction;    // 내선/외선
  carNumber: number;       // 1-10
  seatPosition: SeatPosition;
  currentStation: string;  // 'station-201' (탑승역)
  exitStation: string;     // 'station-205'
  exitStationName: string; // '강남'
  stopsUntilExit: number;  // 4
  estimatedMinutes: number;// 10
  urgency: 'high' | 'medium' | 'low';  // 🟢🟡🔵
  createdAt: number;       // timestamp
  expiresAt: number;       // timestamp (2시간 후)
  // GPS 기반 실시간 위치 추적
  lastKnownStation?: string;     // 마지막으로 감지된 역
  lastLocationUpdate?: number;   // 마지막 위치 업데이트 시간
  // 좌석 예약 기능
  reservedBy?: string;     // 예약한 사용자 세션 ID
  reservedAt?: number;     // 예약 시간
  // 감사 표시
  thanksCount?: number;    // 감사 횟수
  // 열차 번호 (같은 열차 승객 매칭용)
  trainNo?: string;        // '2191'
}

export interface CreateSeatRequest {
  lineId: string;
  direction: Direction;
  carNumber: number;
  seatPosition: SeatPosition;
  currentStation: string;
  exitStation: string;
  trainNo?: string;        // 열차 번호 (선택)
}

export interface GetSeatsResponse {
  lineId: string;
  carNumber: number;
  seats: SeatInfo[];
  totalSeats: number;
  updatedAt: number;
}
