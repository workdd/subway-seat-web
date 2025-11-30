# 지하철 좌석 탐색 웹앱 - 바이브코딩 구현 프롬프트

> **목표**: 지하철에서 좌석 정보를 실시간으로 공유하는 웹 프로토타입 제작
> **기술 스택**: Next.js 14 (App Router) + TypeScript + Tailwind CSS + Redis (Upstash)
> **예상 시간**: 2-3시간

---

## 📋 프로젝트 개요

### 핵심 기능
사용자가 지하철에 앉아있을 때 자신의 하차 예정역을 공유하면, 서 있는 사람들이 언제 어떤 좌석이 비는지 알 수 있는 웹앱입니다.

### 사용자 시나리오

**시나리오 A - 앉아있는 사람:**
1. 웹앱 접속
2. "앉았어요" 버튼 클릭
3. 노선 선택 (예: 2호선)
4. 호차 선택 (1-10호차)
5. 좌석 위치 선택 (문 근처/중간/끝, 왼쪽/오른쪽)
6. 하차역 선택
7. 등록 완료 → 정보 공유됨

**시나리오 B - 서 있는 사람:**
1. 웹앱 접속
2. "서있어요" 버튼 클릭 (또는 기본 화면)
3. 노선/호차 선택
4. 좌석 맵에서 색상으로 하차 시점 확인:
   - 🟢 녹색: 다음 역 하차 (1-2분 후)
   - 🟡 노란색: 2-3정거장 후 하차 (3-5분 후)
   - 🔵 파란색: 4정거장 이상 (5분+ 후)
   - ⚪ 회색: 정보 없음

---

## 🏗️ 기술 스택

```json
{
  "프레임워크": "Next.js 14 (App Router)",
  "언어": "TypeScript",
  "스타일링": "Tailwind CSS",
  "상태관리": "Zustand (간단한 전역 상태)",
  "실시간 DB": "Upstash Redis (서버리스)",
  "실시간 통신": "Server-Sent Events (SSE) 또는 polling",
  "배포": "Vercel"
}
```

### 왜 이 스택인가?

- **Next.js 14**: 빠른 개발, API Routes 내장, SSR 지원
- **Upstash Redis**: 무료, 서버리스, 설정 간단
- **Tailwind CSS**: 빠른 UI 개발
- **SSE/Polling**: WebSocket 없이도 실시간 업데이트 가능
- **Vercel**: 원클릭 배포

---

## 📁 프로젝트 구조

```
subway-seat-web/
├── src/
│   ├── app/
│   │   ├── layout.tsx           # 루트 레이아웃
│   │   ├── page.tsx             # 메인 페이지 (좌석 조회)
│   │   ├── register/
│   │   │   └── page.tsx         # 좌석 등록 페이지
│   │   ├── api/
│   │   │   ├── seats/
│   │   │   │   ├── route.ts     # POST, GET /api/seats
│   │   │   │   └── [id]/
│   │   │   │       └── route.ts # DELETE /api/seats/[id]
│   │   │   └── lines/
│   │   │       └── route.ts     # GET /api/lines
│   │   └── globals.css          # Tailwind CSS
│   │
│   ├── components/
│   │   ├── SeatMap.tsx          # 좌석 맵 컴포넌트
│   │   ├── SeatMarker.tsx       # 개별 좌석 마커
│   │   ├── LineSelector.tsx     # 노선 선택
│   │   ├── CarSelector.tsx      # 호차 선택
│   │   └── StationSelector.tsx  # 역 선택
│   │
│   ├── lib/
│   │   ├── redis.ts             # Redis 클라이언트
│   │   ├── subwayData.ts        # 노선/역 정보 (정적 데이터)
│   │   └── types.ts             # TypeScript 타입
│   │
│   └── store/
│       └── seatStore.ts         # Zustand 스토어
│
├── public/
│   └── subway-icon.svg
│
├── .env.local                   # 환경 변수
├── next.config.js
├── tailwind.config.js
├── tsconfig.json
└── package.json
```

---

## 📝 상세 구현 명세

### 1. 프로젝트 초기화

```bash
# Next.js 프로젝트 생성
npx create-next-app@latest subway-seat-web --typescript --tailwind --app --no-src-dir

cd subway-seat-web

# 필요한 패키지 설치
npm install @upstash/redis zustand date-fns

# 개발 서버 실행
npm run dev
```

### 2. 환경 변수 설정 (.env.local)

```bash
# Upstash Redis (https://upstash.com/ 에서 무료 생성)
UPSTASH_REDIS_REST_URL=https://your-redis-url.upstash.io
UPSTASH_REDIS_REST_TOKEN=your-token-here

# 앱 URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

**Upstash Redis 설정 방법:**
1. https://upstash.com/ 접속
2. 무료 계정 생성
3. "Create Database" 클릭
4. REST URL과 Token 복사하여 .env.local에 붙여넣기

### 3. TypeScript 타입 정의 (src/lib/types.ts)

```typescript
// src/lib/types.ts

export interface SubwayLine {
  id: string;              // 'line-2'
  name: string;            // '2호선'
  color: string;           // '#00A84D'
  stations: Station[];
}

export interface Station {
  id: string;              // 'station-201'
  name: string;            // '시청'
  order: number;           // 노선 내 순서
}

export interface SeatPosition {
  zone: 'door' | 'middle' | 'end';
  side: 'left' | 'right';
}

export interface SeatInfo {
  sessionId: string;       // UUID
  lineId: string;          // 'line-2'
  carNumber: number;       // 1-10
  seatPosition: SeatPosition;
  currentStation: string;  // 'station-201'
  exitStation: string;     // 'station-205'
  exitStationName: string; // '강남'
  stopsUntilExit: number;  // 4
  estimatedMinutes: number;// 10
  urgency: 'high' | 'medium' | 'low';  // 🟢🟡🔵
  createdAt: number;       // timestamp
  expiresAt: number;       // timestamp (2시간 후)
}

export interface CreateSeatRequest {
  lineId: string;
  carNumber: number;
  seatPosition: SeatPosition;
  currentStation: string;
  exitStation: string;
}

export interface GetSeatsResponse {
  lineId: string;
  carNumber: number;
  seats: SeatInfo[];
  totalSeats: number;
  updatedAt: number;
}
```

### 4. 지하철 노선 데이터 (src/lib/subwayData.ts)

```typescript
// src/lib/subwayData.ts
import { SubwayLine } from './types';

// MVP: 2호선만 구현 (순환선)
export const SUBWAY_LINES: SubwayLine[] = [
  {
    id: 'line-2',
    name: '2호선',
    color: '#00A84D',
    stations: [
      { id: 'station-201', name: '시청', order: 1 },
      { id: 'station-202', name: '을지로입구', order: 2 },
      { id: 'station-203', name: '을지로3가', order: 3 },
      { id: 'station-204', name: '을지로4가', order: 4 },
      { id: 'station-205', name: '동대문역사문화공원', order: 5 },
      { id: 'station-206', name: '신당', order: 6 },
      { id: 'station-207', name: '상왕십리', order: 7 },
      { id: 'station-208', name: '왕십리', order: 8 },
      { id: 'station-209', name: '한양대', order: 9 },
      { id: 'station-210', name: '뚝섬', order: 10 },
      { id: 'station-211', name: '성수', order: 11 },
      { id: 'station-212', name: '건대입구', order: 12 },
      { id: 'station-213', name: '구의', order: 13 },
      { id: 'station-214', name: '강변', order: 14 },
      { id: 'station-215', name: '잠실나루', order: 15 },
      { id: 'station-216', name: '잠실', order: 16 },
      { id: 'station-217', name: '잠실새내', order: 17 },
      { id: 'station-218', name: '종합운동장', order: 18 },
      { id: 'station-219', name: '삼성', order: 19 },
      { id: 'station-220', name: '선릉', order: 20 },
      { id: 'station-221', name: '역삼', order: 21 },
      { id: 'station-222', name: '강남', order: 22 },
      { id: 'station-223', name: '교대', order: 23 },
      { id: 'station-224', name: '서초', order: 24 },
      { id: 'station-225', name: '방배', order: 25 },
      { id: 'station-226', name: '사당', order: 26 },
      { id: 'station-227', name: '낙성대', order: 27 },
      { id: 'station-228', name: '서울대입구', order: 28 },
      { id: 'station-229', name: '봉천', order: 29 },
      { id: 'station-230', name: '신림', order: 30 },
      // ... (총 51개 역, 필요시 추가)
    ]
  },
  // 나중에 다른 노선 추가 가능
];

export function getLine(lineId: string): SubwayLine | undefined {
  return SUBWAY_LINES.find(line => line.id === lineId);
}

export function getStation(lineId: string, stationId: string) {
  const line = getLine(lineId);
  return line?.stations.find(s => s.id === stationId);
}

export function calculateStops(
  lineId: string,
  currentStationId: string,
  exitStationId: string
): number {
  const line = getLine(lineId);
  if (!line) return 0;

  const currentIndex = line.stations.findIndex(s => s.id === currentStationId);
  const exitIndex = line.stations.findIndex(s => s.id === exitStationId);

  if (currentIndex === -1 || exitIndex === -1) return 0;

  // 순환선 처리 (2호선)
  if (exitIndex <= currentIndex) {
    // 반대 방향 또는 순환
    return line.stations.length - (currentIndex - exitIndex);
  }

  return exitIndex - currentIndex;
}

export function estimateMinutes(stops: number): number {
  const AVG_INTERVAL = 2.5; // 평균 2.5분
  return Math.ceil(stops * AVG_INTERVAL);
}

export function getUrgency(stops: number): 'high' | 'medium' | 'low' {
  if (stops <= 1) return 'high';    // 🟢
  if (stops <= 3) return 'medium';  // 🟡
  return 'low';                     // 🔵
}
```

### 5. Redis 클라이언트 (src/lib/redis.ts)

```typescript
// src/lib/redis.ts
import { Redis } from '@upstash/redis';

if (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN) {
  throw new Error('Missing Upstash Redis credentials');
}

export const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN,
});

// Helper functions
export async function getSeatsByCarKey(
  lineId: string,
  carNumber: number
): Promise<any[]> {
  const key = `seats:${lineId}:car${carNumber}`;
  const data = await redis.get(key);
  return data ? (data as any[]) : [];
}

export async function setSeatsByCarKey(
  lineId: string,
  carNumber: number,
  seats: any[]
): Promise<void> {
  const key = `seats:${lineId}:car${carNumber}`;
  // TTL: 2시간 (7200초)
  await redis.setex(key, 7200, seats);
}
```

### 6. API Routes

#### 6.1 POST /api/seats (좌석 등록)

```typescript
// src/app/api/seats/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { redis, getSeatsByCarKey, setSeatsByCarKey } from '@/lib/redis';
import {
  getStation,
  calculateStops,
  estimateMinutes,
  getUrgency
} from '@/lib/subwayData';
import { CreateSeatRequest, SeatInfo } from '@/lib/types';
import { v4 as uuidv4 } from 'uuid';

export async function POST(request: NextRequest) {
  try {
    const body: CreateSeatRequest = await request.json();
    const { lineId, carNumber, seatPosition, currentStation, exitStation } = body;

    // Validation
    if (!lineId || !carNumber || !seatPosition || !currentStation || !exitStation) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    if (carNumber < 1 || carNumber > 10) {
      return NextResponse.json(
        { error: 'Invalid car number (1-10)' },
        { status: 400 }
      );
    }

    // 정거장 수 계산
    const stops = calculateStops(lineId, currentStation, exitStation);
    const minutes = estimateMinutes(stops);
    const urgency = getUrgency(stops);
    const exitStationData = getStation(lineId, exitStation);

    // 좌석 정보 생성
    const seat: SeatInfo = {
      sessionId: uuidv4(),
      lineId,
      carNumber,
      seatPosition,
      currentStation,
      exitStation,
      exitStationName: exitStationData?.name || 'Unknown',
      stopsUntilExit: stops,
      estimatedMinutes: minutes,
      urgency,
      createdAt: Date.now(),
      expiresAt: Date.now() + 2 * 60 * 60 * 1000, // 2시간
    };

    // Redis에 저장
    const seats = await getSeatsByCarKey(lineId, carNumber);
    seats.push(seat);
    await setSeatsByCarKey(lineId, carNumber, seats);

    return NextResponse.json({
      success: true,
      data: {
        sessionId: seat.sessionId,
        stopsUntilExit: stops,
        estimatedMinutes: minutes,
        expiresAt: seat.expiresAt,
      },
    });
  } catch (error) {
    console.error('POST /api/seats error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const lineId = searchParams.get('lineId');
    const carNumber = searchParams.get('carNumber');

    if (!lineId || !carNumber) {
      return NextResponse.json(
        { error: 'Missing lineId or carNumber' },
        { status: 400 }
      );
    }

    const seats = await getSeatsByCarKey(lineId, parseInt(carNumber));

    // 만료된 좌석 필터링
    const now = Date.now();
    const validSeats = seats.filter(seat => seat.expiresAt > now);

    // Redis 업데이트 (만료된 것 제거)
    if (validSeats.length !== seats.length) {
      await setSeatsByCarKey(lineId, parseInt(carNumber), validSeats);
    }

    return NextResponse.json({
      success: true,
      data: {
        lineId,
        carNumber: parseInt(carNumber),
        seats: validSeats,
        totalSeats: validSeats.length,
        updatedAt: Date.now(),
      },
    });
  } catch (error) {
    console.error('GET /api/seats error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
```

#### 6.2 DELETE /api/seats/[id] (좌석 삭제)

```typescript
// src/app/api/seats/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getSeatsByCarKey, setSeatsByCarKey } from '@/lib/redis';

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const sessionId = params.id;

    // 모든 호차를 검색해서 해당 세션 찾기 (비효율적이지만 MVP용)
    // TODO: 세션-호차 매핑 추가
    const lines = ['line-2'];
    let found = false;

    for (const lineId of lines) {
      for (let carNumber = 1; carNumber <= 10; carNumber++) {
        const seats = await getSeatsByCarKey(lineId, carNumber);
        const filtered = seats.filter(s => s.sessionId !== sessionId);

        if (filtered.length !== seats.length) {
          await setSeatsByCarKey(lineId, carNumber, filtered);
          found = true;
          break;
        }
      }
      if (found) break;
    }

    if (!found) {
      return NextResponse.json(
        { error: 'Seat not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        message: 'Seat deleted successfully',
      },
    });
  } catch (error) {
    console.error('DELETE /api/seats error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
```

#### 6.3 GET /api/lines (노선 정보)

```typescript
// src/app/api/lines/route.ts
import { NextResponse } from 'next/server';
import { SUBWAY_LINES } from '@/lib/subwayData';

export async function GET() {
  return NextResponse.json({
    success: true,
    data: SUBWAY_LINES,
  });
}
```

### 7. Zustand 스토어 (src/store/seatStore.ts)

```typescript
// src/store/seatStore.ts
import { create } from 'zustand';
import { SeatInfo } from '@/lib/types';

interface SeatStore {
  // 선택된 노선/호차
  selectedLine: string;
  selectedCar: number;

  // 좌석 데이터
  seats: SeatInfo[];
  loading: boolean;

  // 내 세션 ID (등록한 경우)
  mySessionId: string | null;

  // Actions
  setSelectedLine: (lineId: string) => void;
  setSelectedCar: (carNumber: number) => void;
  setSeats: (seats: SeatInfo[]) => void;
  setLoading: (loading: boolean) => void;
  setMySessionId: (sessionId: string | null) => void;

  // API calls
  fetchSeats: () => Promise<void>;
  registerSeat: (data: any) => Promise<void>;
  deleteSeat: (sessionId: string) => Promise<void>;
}

export const useSeatStore = create<SeatStore>((set, get) => ({
  selectedLine: 'line-2',
  selectedCar: 4,
  seats: [],
  loading: false,
  mySessionId: null,

  setSelectedLine: (lineId) => set({ selectedLine: lineId }),
  setSelectedCar: (carNumber) => set({ selectedCar: carNumber }),
  setSeats: (seats) => set({ seats }),
  setLoading: (loading) => set({ loading }),
  setMySessionId: (sessionId) => set({ mySessionId: sessionId }),

  fetchSeats: async () => {
    const { selectedLine, selectedCar } = get();
    set({ loading: true });

    try {
      const response = await fetch(
        `/api/seats?lineId=${selectedLine}&carNumber=${selectedCar}`
      );
      const result = await response.json();

      if (result.success) {
        set({ seats: result.data.seats });
      }
    } catch (error) {
      console.error('Failed to fetch seats:', error);
    } finally {
      set({ loading: false });
    }
  },

  registerSeat: async (data) => {
    try {
      const response = await fetch('/api/seats', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (result.success) {
        set({ mySessionId: result.data.sessionId });
        // 로컬 스토리지에 저장 (페이지 새로고침 대비)
        localStorage.setItem('mySessionId', result.data.sessionId);

        // 좌석 목록 새로고침
        get().fetchSeats();
      }
    } catch (error) {
      console.error('Failed to register seat:', error);
      throw error;
    }
  },

  deleteSeat: async (sessionId) => {
    try {
      await fetch(`/api/seats/${sessionId}`, {
        method: 'DELETE',
      });

      set({ mySessionId: null });
      localStorage.removeItem('mySessionId');

      // 좌석 목록 새로고침
      get().fetchSeats();
    } catch (error) {
      console.error('Failed to delete seat:', error);
      throw error;
    }
  },
}));
```

### 8. UI 컴포넌트

#### 8.1 좌석 맵 (src/components/SeatMap.tsx)

```typescript
// src/components/SeatMap.tsx
'use client';

import { SeatInfo } from '@/lib/types';
import { SeatMarker } from './SeatMarker';

interface SeatMapProps {
  seats: SeatInfo[];
  carNumber: number;
}

export function SeatMap({ seats, carNumber }: SeatMapProps) {
  // 좌석을 위치별로 그룹화
  const getSeatsByPosition = (zone: string, side: string) => {
    return seats.filter(
      s => s.seatPosition.zone === zone && s.seatPosition.side === side
    );
  };

  const urgencyCounts = {
    high: seats.filter(s => s.urgency === 'high').length,
    medium: seats.filter(s => s.urgency === 'medium').length,
    low: seats.filter(s => s.urgency === 'low').length,
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-xl font-bold mb-4 text-center">
          {carNumber}호차 좌석 현황
        </h2>

        {/* 좌석 맵 시각화 */}
        <div className="relative bg-gray-100 rounded-lg p-6 mb-6">
          {/* 상단 (문 근처) */}
          <div className="mb-8">
            <div className="text-sm text-gray-600 text-center mb-2">🚪 문 근처</div>
            <div className="flex justify-between gap-4">
              <div className="flex-1">
                <div className="text-xs text-gray-500 mb-1">왼쪽</div>
                <div className="grid grid-cols-4 gap-2">
                  {getSeatsByPosition('door', 'left').map((seat, idx) => (
                    <SeatMarker key={seat.sessionId} seat={seat} />
                  ))}
                  {/* 빈 좌석 */}
                  {Array.from({
                    length: Math.max(0, 4 - getSeatsByPosition('door', 'left').length)
                  }).map((_, idx) => (
                    <div key={`empty-dl-${idx}`} className="w-12 h-12 bg-gray-300 rounded" />
                  ))}
                </div>
              </div>
              <div className="flex-1">
                <div className="text-xs text-gray-500 mb-1">오른쪽</div>
                <div className="grid grid-cols-4 gap-2">
                  {getSeatsByPosition('door', 'right').map((seat) => (
                    <SeatMarker key={seat.sessionId} seat={seat} />
                  ))}
                  {Array.from({
                    length: Math.max(0, 4 - getSeatsByPosition('door', 'right').length)
                  }).map((_, idx) => (
                    <div key={`empty-dr-${idx}`} className="w-12 h-12 bg-gray-300 rounded" />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 중간 */}
          <div className="mb-8">
            <div className="text-sm text-gray-600 text-center mb-2">중간</div>
            <div className="flex justify-between gap-4">
              <div className="flex-1">
                <div className="text-xs text-gray-500 mb-1">왼쪽</div>
                <div className="grid grid-cols-4 gap-2">
                  {getSeatsByPosition('middle', 'left').map((seat) => (
                    <SeatMarker key={seat.sessionId} seat={seat} />
                  ))}
                  {Array.from({
                    length: Math.max(0, 4 - getSeatsByPosition('middle', 'left').length)
                  }).map((_, idx) => (
                    <div key={`empty-ml-${idx}`} className="w-12 h-12 bg-gray-300 rounded" />
                  ))}
                </div>
              </div>
              <div className="flex-1">
                <div className="text-xs text-gray-500 mb-1">오른쪽</div>
                <div className="grid grid-cols-4 gap-2">
                  {getSeatsByPosition('middle', 'right').map((seat) => (
                    <SeatMarker key={seat.sessionId} seat={seat} />
                  ))}
                  {Array.from({
                    length: Math.max(0, 4 - getSeatsByPosition('middle', 'right').length)
                  }).map((_, idx) => (
                    <div key={`empty-mr-${idx}`} className="w-12 h-12 bg-gray-300 rounded" />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 끝 */}
          <div>
            <div className="text-sm text-gray-600 text-center mb-2">끝</div>
            <div className="flex justify-between gap-4">
              <div className="flex-1">
                <div className="text-xs text-gray-500 mb-1">왼쪽</div>
                <div className="grid grid-cols-4 gap-2">
                  {getSeatsByPosition('end', 'left').map((seat) => (
                    <SeatMarker key={seat.sessionId} seat={seat} />
                  ))}
                  {Array.from({
                    length: Math.max(0, 4 - getSeatsByPosition('end', 'left').length)
                  }).map((_, idx) => (
                    <div key={`empty-el-${idx}`} className="w-12 h-12 bg-gray-300 rounded" />
                  ))}
                </div>
              </div>
              <div className="flex-1">
                <div className="text-xs text-gray-500 mb-1">오른쪽</div>
                <div className="grid grid-cols-4 gap-2">
                  {getSeatsByPosition('end', 'right').map((seat) => (
                    <SeatMarker key={seat.sessionId} seat={seat} />
                  ))}
                  {Array.from({
                    length: Math.max(0, 4 - getSeatsByPosition('end', 'right').length)
                  }).map((_, idx) => (
                    <div key={`empty-er-${idx}`} className="w-12 h-12 bg-gray-300 rounded" />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 범례 */}
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-green-500 rounded"></div>
            <span>다음 역 하차 ({urgencyCounts.high}명)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-yellow-500 rounded"></div>
            <span>2-3정거장 후 ({urgencyCounts.medium}명)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-blue-500 rounded"></div>
            <span>4정거장 이상 ({urgencyCounts.low}명)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-gray-300 rounded"></div>
            <span>정보 없음</span>
          </div>
        </div>

        {urgencyCounts.high > 0 && (
          <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-sm text-green-800">
              💡 <strong>{urgencyCounts.high}명</strong>이 다음 역에서 내립니다!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
```

#### 8.2 좌석 마커 (src/components/SeatMarker.tsx)

```typescript
// src/components/SeatMarker.tsx
'use client';

import { SeatInfo } from '@/lib/types';
import { useState } from 'react';

interface SeatMarkerProps {
  seat: SeatInfo;
}

export function SeatMarker({ seat }: SeatMarkerProps) {
  const [showTooltip, setShowTooltip] = useState(false);

  const colorClass = {
    high: 'bg-green-500',
    medium: 'bg-yellow-500',
    low: 'bg-blue-500',
  }[seat.urgency];

  return (
    <div className="relative">
      <button
        className={`w-12 h-12 ${colorClass} rounded shadow hover:scale-110 transition-transform cursor-pointer`}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        onClick={() => setShowTooltip(!showTooltip)}
      />

      {showTooltip && (
        <div className="absolute z-10 bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-48 p-3 bg-gray-900 text-white text-xs rounded shadow-lg">
          <div className="font-bold mb-1">하차 예정: {seat.exitStationName}</div>
          <div>{seat.stopsUntilExit}정거장 후</div>
          <div>약 {seat.estimatedMinutes}분 후</div>
          <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-900"></div>
        </div>
      )}
    </div>
  );
}
```

#### 8.3 메인 페이지 (src/app/page.tsx)

```typescript
// src/app/page.tsx
'use client';

import { useEffect } from 'react';
import { useSeatStore } from '@/store/seatStore';
import { SeatMap } from '@/components/SeatMap';
import Link from 'next/link';

export default function Home() {
  const {
    selectedLine,
    selectedCar,
    seats,
    loading,
    mySessionId,
    setSelectedCar,
    fetchSeats,
    deleteSeat,
  } = useSeatStore();

  useEffect(() => {
    // 로컬 스토리지에서 세션 ID 복원
    const savedSessionId = localStorage.getItem('mySessionId');
    if (savedSessionId) {
      useSeatStore.setState({ mySessionId: savedSessionId });
    }

    // 초기 좌석 데이터 로드
    fetchSeats();

    // 10초마다 자동 새로고침
    const interval = setInterval(() => {
      fetchSeats();
    }, 10000);

    return () => clearInterval(interval);
  }, [selectedCar, fetchSeats]);

  const handleDeleteMySeat = async () => {
    if (mySessionId && confirm('등록한 좌석 정보를 삭제하시겠습니까?')) {
      await deleteSeat(mySessionId);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-blue-50 to-white py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* 헤더 */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            🚇 지하철 좌석 찾기
          </h1>
          <p className="text-gray-600">
            실시간 좌석 정보를 공유하고 편하게 앉아가세요
          </p>
        </div>

        {/* 내 등록 정보 */}
        {mySessionId && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex justify-between items-center">
              <div>
                <p className="font-semibold text-green-800">✅ 좌석 정보 등록됨</p>
                <p className="text-sm text-green-600">다른 사람들이 당신의 정보를 보고 있어요</p>
              </div>
              <button
                onClick={handleDeleteMySeat}
                className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition"
              >
                하차 완료
              </button>
            </div>
          </div>
        )}

        {/* 액션 버튼 */}
        <div className="flex gap-4 mb-8">
          <Link
            href="/register"
            className="flex-1 py-4 bg-blue-600 text-white rounded-lg text-center font-semibold hover:bg-blue-700 transition shadow-lg"
          >
            🪑 앉았어요
          </Link>
          <button
            onClick={() => fetchSeats()}
            className="flex-1 py-4 bg-gray-600 text-white rounded-lg font-semibold hover:bg-gray-700 transition shadow-lg"
          >
            🔄 새로고침
          </button>
        </div>

        {/* 호차 선택 */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            호차 선택:
          </label>
          <div className="grid grid-cols-5 gap-2">
            {Array.from({ length: 10 }, (_, i) => i + 1).map((num) => (
              <button
                key={num}
                onClick={() => setSelectedCar(num)}
                className={`py-3 rounded-lg font-semibold transition ${
                  selectedCar === num
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                }`}
              >
                {num}호차
              </button>
            ))}
          </div>
        </div>

        {/* 좌석 맵 */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">로딩 중...</p>
          </div>
        ) : (
          <SeatMap seats={seats} carNumber={selectedCar} />
        )}

        {/* 통계 */}
        <div className="mt-8 text-center text-sm text-gray-500">
          <p>총 {seats.length}개의 좌석 정보</p>
          <p className="mt-1">10초마다 자동 업데이트</p>
        </div>
      </div>
    </main>
  );
}
```

#### 8.4 좌석 등록 페이지 (src/app/register/page.tsx)

```typescript
// src/app/register/page.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSeatStore } from '@/store/seatStore';
import { SUBWAY_LINES, getLine } from '@/lib/subwayData';
import { SeatPosition } from '@/lib/types';

export default function RegisterPage() {
  const router = useRouter();
  const { registerSeat } = useSeatStore();

  const [step, setStep] = useState(1);
  const [lineId, setLineId] = useState('line-2');
  const [carNumber, setCarNumber] = useState(4);
  const [seatPosition, setSeatPosition] = useState<SeatPosition>({
    zone: 'door',
    side: 'left',
  });
  const [currentStation, setCurrentStation] = useState('');
  const [exitStation, setExitStation] = useState('');
  const [loading, setLoading] = useState(false);

  const selectedLine = getLine(lineId);
  const stations = selectedLine?.stations || [];

  const handleSubmit = async () => {
    if (!currentStation || !exitStation) {
      alert('모든 항목을 선택해주세요');
      return;
    }

    setLoading(true);
    try {
      await registerSeat({
        lineId,
        carNumber,
        seatPosition,
        currentStation,
        exitStation,
      });

      alert('좌석 정보가 등록되었습니다! 🎉');
      router.push('/');
    } catch (error) {
      alert('등록에 실패했습니다. 다시 시도해주세요.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-blue-50 to-white py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* 헤더 */}
        <div className="mb-8">
          <button
            onClick={() => router.back()}
            className="text-blue-600 hover:text-blue-800 mb-4"
          >
            ← 뒤로가기
          </button>
          <h1 className="text-3xl font-bold text-gray-900">좌석 정보 등록</h1>
          <p className="text-gray-600 mt-2">
            Step {step} / 4
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6">
          {/* Step 1: 노선 선택 */}
          {step === 1 && (
            <div>
              <h2 className="text-xl font-semibold mb-4">어느 노선인가요?</h2>
              <div className="space-y-2">
                {SUBWAY_LINES.map((line) => (
                  <button
                    key={line.id}
                    onClick={() => {
                      setLineId(line.id);
                      setStep(2);
                    }}
                    className="w-full py-4 px-6 text-left border-2 border-gray-300 rounded-lg hover:border-blue-500 transition"
                    style={{
                      borderColor: lineId === line.id ? line.color : undefined,
                      backgroundColor: lineId === line.id ? `${line.color}10` : undefined,
                    }}
                  >
                    <span className="font-semibold">{line.name}</span>
                    <span className="text-sm text-gray-600 ml-2">
                      ({line.stations.length}개 역)
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 2: 호차 선택 */}
          {step === 2 && (
            <div>
              <h2 className="text-xl font-semibold mb-4">몇 호차에 계시나요?</h2>
              <div className="grid grid-cols-5 gap-3 mb-6">
                {Array.from({ length: 10 }, (_, i) => i + 1).map((num) => (
                  <button
                    key={num}
                    onClick={() => setCarNumber(num)}
                    className={`py-4 rounded-lg font-semibold transition ${
                      carNumber === num
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 hover:bg-gray-200'
                    }`}
                  >
                    {num}
                  </button>
                ))}
              </div>
              <p className="text-sm text-gray-600 mb-6">
                💡 문 근처 번호판을 확인하세요
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setStep(1)}
                  className="flex-1 py-3 bg-gray-200 rounded-lg hover:bg-gray-300 transition"
                >
                  이전
                </button>
                <button
                  onClick={() => setStep(3)}
                  className="flex-1 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  다음
                </button>
              </div>
            </div>
          )}

          {/* Step 3: 좌석 위치 */}
          {step === 3 && (
            <div>
              <h2 className="text-xl font-semibold mb-4">좌석 위치를 선택하세요</h2>

              <div className="mb-6">
                <label className="block text-sm font-medium mb-2">위치:</label>
                <div className="grid grid-cols-3 gap-3">
                  {(['door', 'middle', 'end'] as const).map((zone) => (
                    <button
                      key={zone}
                      onClick={() => setSeatPosition({ ...seatPosition, zone })}
                      className={`py-3 rounded-lg font-semibold transition ${
                        seatPosition.zone === zone
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-100 hover:bg-gray-200'
                      }`}
                    >
                      {zone === 'door' && '🚪 문 근처'}
                      {zone === 'middle' && '중간'}
                      {zone === 'end' && '끝'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium mb-2">방향:</label>
                <div className="grid grid-cols-2 gap-3">
                  {(['left', 'right'] as const).map((side) => (
                    <button
                      key={side}
                      onClick={() => setSeatPosition({ ...seatPosition, side })}
                      className={`py-3 rounded-lg font-semibold transition ${
                        seatPosition.side === side
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-100 hover:bg-gray-200'
                      }`}
                    >
                      {side === 'left' ? '왼쪽' : '오른쪽'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setStep(2)}
                  className="flex-1 py-3 bg-gray-200 rounded-lg hover:bg-gray-300 transition"
                >
                  이전
                </button>
                <button
                  onClick={() => setStep(4)}
                  className="flex-1 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  다음
                </button>
              </div>
            </div>
          )}

          {/* Step 4: 하차역 선택 */}
          {step === 4 && (
            <div>
              <h2 className="text-xl font-semibold mb-4">어디서 내리시나요?</h2>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">현재 역:</label>
                <select
                  value={currentStation}
                  onChange={(e) => setCurrentStation(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg"
                >
                  <option value="">선택하세요</option>
                  {stations.map((station) => (
                    <option key={station.id} value={station.id}>
                      {station.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium mb-2">하차 예정역:</label>
                <select
                  value={exitStation}
                  onChange={(e) => setExitStation(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg"
                >
                  <option value="">선택하세요</option>
                  {stations.map((station) => (
                    <option key={station.id} value={station.id}>
                      {station.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setStep(3)}
                  className="flex-1 py-3 bg-gray-200 rounded-lg hover:bg-gray-300 transition"
                >
                  이전
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={loading || !currentStation || !exitStation}
                  className="flex-1 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                  {loading ? '등록 중...' : '✓ 등록하기'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
```

### 9. 루트 레이아웃 (src/app/layout.tsx)

```typescript
// src/app/layout.tsx
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: '지하철 좌석 찾기',
  description: '실시간 지하철 좌석 정보 공유 서비스',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
```

### 10. package.json

```json
{
  "name": "subway-seat-web",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  },
  "dependencies": {
    "@upstash/redis": "^1.28.0",
    "date-fns": "^3.0.6",
    "next": "14.1.0",
    "react": "^18",
    "react-dom": "^18",
    "uuid": "^9.0.1",
    "zustand": "^4.5.0"
  },
  "devDependencies": {
    "@types/node": "^20",
    "@types/react": "^18",
    "@types/react-dom": "^18",
    "@types/uuid": "^9.0.7",
    "autoprefixer": "^10.0.1",
    "eslint": "^8",
    "eslint-config-next": "14.1.0",
    "postcss": "^8",
    "tailwindcss": "^3.3.0",
    "typescript": "^5"
  }
}
```

---

## 🚀 실행 방법

### 1. 프로젝트 생성 및 설정

```bash
# 1. Next.js 프로젝트 생성
npx create-next-app@latest subway-seat-web --typescript --tailwind --app

cd subway-seat-web

# 2. 필요한 패키지 설치
npm install @upstash/redis zustand uuid
npm install --save-dev @types/uuid

# 3. .env.local 파일 생성
# (Upstash Redis URL과 Token 입력)

# 4. 위의 파일들을 복사하여 프로젝트에 붙여넣기

# 5. 개발 서버 실행
npm run dev
```

### 2. Upstash Redis 설정

1. https://upstash.com 접속
2. 무료 계정 생성
3. "Create Database" 클릭
4. `.env.local`에 URL과 Token 붙여넣기

### 3. 테스트

1. http://localhost:3000 접속
2. "앉았어요" 버튼 클릭하여 좌석 등록
3. 메인 페이지에서 실시간 좌석 맵 확인
4. 다른 브라우저/탭에서 열어서 실시간 업데이트 확인

---

## 📱 배포 (Vercel)

```bash
# 1. GitHub에 코드 푸시
git init
git add .
git commit -m "Initial commit"
git remote add origin <your-github-repo>
git push -u origin main

# 2. Vercel에서 배포
# - https://vercel.com 접속
# - GitHub 연동
# - 프로젝트 import
# - 환경 변수 설정 (UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN)
# - Deploy!
```

---

## ✅ 체크리스트

구현 완료 후 확인:

- [ ] 프로젝트 생성 및 패키지 설치
- [ ] Upstash Redis 설정 완료
- [ ] 모든 파일 복사 완료
- [ ] 개발 서버 실행 성공
- [ ] 좌석 등록 기능 작동
- [ ] 좌석 조회 기능 작동
- [ ] 실시간 업데이트 작동 (10초마다)
- [ ] UI/UX 정상 작동
- [ ] 모바일 반응형 확인
- [ ] Vercel 배포 성공

---

## 🎯 다음 단계 (V2)

프로토타입 검증 후:

1. **WebSocket 추가** - 진짜 실시간 업데이트
2. **자동 위치 감지** - Geolocation API
3. **게임화 요소** - 포인트, 배지
4. **푸시 알림** - PWA Notification
5. **모바일 앱 전환** - React Native

---

**이 프롬프트를 바이브코딩 LLM에 제공하면 완전히 작동하는 웹 프로토타입이 생성됩니다!** 🚀
