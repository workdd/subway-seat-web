// lib/seoulMetroApi.ts
// 서울시 지하철 실시간 API 연동

import { Direction } from './types';

export interface TrainPosition {
  trainNo: string;           // 열차 번호
  statnId: string;           // 현재역 ID
  statnNm: string;           // 현재역 명
  statnTnm: string;          // 종착역 명
  updnLine: string;          // 상하행 구분 (0: 상행/내선, 1: 하행/외선)
  trainSttus: string;        // 열차 상태 (0: 진입, 1: 도착, 2: 출발)
  directAt: string;          // 급행 여부 (0: 일반, 1: 급행)
  lstcarAt: string;          // 막차 여부
  recptnDt: string;          // 수신 시각
}

export interface RealtimeArrival {
  statnNm: string;           // 역명
  trainLineNm: string;       // 도착지 방면
  arvlMsg2: string;          // 도착 메시지 (예: "3분 후 도착")
  arvlMsg3: string;          // 도착 메시지 (예: "전역 출발")
  barvlDt: string;           // 도착 예정 시간(초)
  updnLine: string;          // 상하행 구분
  btrainNo: string;          // 열차 번호
  bstatnNm: string;          // 종착역명
  recptnDt: string;          // 수신 시각
  subwayId: string;          // 노선 ID (1001=1호선, 1002=2호선 등)
}

// 서울시 열린데이터광장 API
const SEOUL_API_BASE = 'http://swopenapi.seoul.go.kr/api/subway';

// 호선 ID 매핑 (서울시 API용)
export const LINE_IDS: Record<string, string> = {
  'line-1': '1호선',
  'line-2': '2호선',
  'line-3': '3호선',
  'line-4': '4호선',
  'line-5': '5호선',
  'line-6': '6호선',
  'line-7': '7호선',
  'line-8': '8호선',
  'line-arex': '공항철도', // 공항철도 추가
};

// 실시간 열차 위치 조회 (서버사이드에서만 사용)
export async function getRealtimeTrainPositions(
  apiKey: string,
  lineId: string
): Promise<TrainPosition[]> {
  const lineName = LINE_IDS[lineId];
  if (!lineName) {
    console.error(`Unknown line: ${lineId}`);
    return [];
  }

  try {
    const encodedLineName = encodeURIComponent(lineName);
    const url = `${SEOUL_API_BASE}/${apiKey}/json/realtimePosition/0/100/${encodedLineName}`;

    const response = await fetch(url, {
      next: { revalidate: 30 }, // 30초 캐시
    });

    if (!response.ok) {
      console.error('Seoul Metro API error:', response.status);
      return [];
    }

    const data = await response.json();

    // 서울시 API는 성공 시에도 errorMessage를 포함 (code: "INFO-000"이면 성공)
    if (data.errorMessage && data.errorMessage.code !== 'INFO-000') {
      console.error('Seoul Metro API error:', data.errorMessage);
      return [];
    }

    return data.realtimePositionList || [];
  } catch (error) {
    console.error('Failed to fetch train positions:', error);
    return [];
  }
}

// 실시간 도착 정보 조회 (특정 역)
export async function getRealtimeArrivals(
  apiKey: string,
  stationName: string
): Promise<RealtimeArrival[]> {
  try {
    const encodedStation = encodeURIComponent(stationName);
    const url = `${SEOUL_API_BASE}/${apiKey}/json/realtimeStationArrival/0/10/${encodedStation}`;

    const response = await fetch(url, {
      next: { revalidate: 10 }, // 10초 캐시
    });

    if (!response.ok) {
      console.error('Seoul Metro arrival API error:', response.status);
      return [];
    }

    const data = await response.json();

    // 서울시 API는 성공 시에도 errorMessage를 포함 (code: "INFO-000"이면 성공)
    if (data.errorMessage && data.errorMessage.code !== 'INFO-000') {
      console.error('Seoul Metro arrival API error:', data.errorMessage);
      return [];
    }

    return data.realtimeArrivalList || [];
  } catch (error) {
    console.error('Failed to fetch arrivals:', error);
    return [];
  }
}

// 상하행 구분을 방향으로 변환
export function getDirectionFromUpdnLine(updnLine: string, lineId: string): Direction {
  // 2호선 순환선의 경우
  if (lineId === 'line-2') {
    // 0: 내선(시계방향), 1: 외선(반시계방향)
    return updnLine === '0' ? 'inner' : 'outer';
  }
  // 일반 노선: 상행/하행
  return updnLine === '0' ? 'up' : 'down';
}

// 열차 상태 텍스트
export function getTrainStatusText(trainSttus: string): string {
  switch (trainSttus) {
    case '0': return '진입';
    case '1': return '도착';
    case '2': return '출발';
    default: return '운행중';
  }
}
