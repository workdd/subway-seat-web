# 지하철 좌석 탐색 앱 - 상세 구현 명세서

> **Version**: 1.0
> **Last Updated**: 2025-11-27
> **Target Platform**: React Native (iOS + Android)

---

## 📋 목차

1. [프로젝트 개요](#1-프로젝트-개요)
2. [핵심 기능](#2-핵심-기능)
3. [기술 스택](#3-기술-스택)
4. [데이터 모델](#4-데이터-모델)
5. [API 명세](#5-api-명세)
6. [UI/UX 명세](#6-uiux-명세)
7. [위치 감지 알고리즘](#7-위치-감지-알고리즘)
8. [실시간 통신](#8-실시간-통신)
9. [보안 및 프라이버시](#9-보안-및-프라이버시)
10. [게임화 요소](#10-게임화-요소)
11. [알림 시스템](#11-알림-시스템)
12. [엣지 케이스 처리](#12-엣지-케이스-처리)
13. [성능 최적화](#13-성능-최적화)
14. [테스트 전략](#14-테스트-전략)
15. [배포 계획](#15-배포-계획)

---

## 1. 프로젝트 개요

### 1.1 문제 정의

**사용자 페인 포인트:**
- 지하철에서 서 있는 사람들은 누가 언제 내릴지 알 수 없어 앉을 기회를 놓침
- 출퇴근 시간 장시간 서 있으면 피로도가 높음
- 빈 좌석을 찾아 헤매는 시간 낭비

### 1.2 솔루션

**핵심 아이디어:**
- 앉아있는 사람이 하차 예정 정보를 실시간으로 공유
- 서 있는 사람은 어떤 좌석이 언제 비는지 미리 파악
- 해당 좌석 앞에 미리 대기하여 착석 확률 증가

**가치 제안:**
- 🪑 **앉을 확률 증가**: 정보 기반 전략적 위치 선정
- ⏱️ **시간 절약**: 빈 좌석 찾아 헤매지 않음
- 🤝 **상호 도움**: 커뮤니티 기여를 통한 보람
- 🎮 **재미 요소**: 게임화를 통한 참여 동기 부여

### 1.3 타겟 사용자

**주요 사용자:**
- 출퇴근족 (20-40대)
- 지하철 이용 빈도: 주 5회 이상
- 스마트폰 활용도 높음
- 효율성과 편의성 중시

**사용 시나리오:**
1. **출근길**: 강남까지 8정거장, 앉아서 가고 싶음
2. **퇴근길**: 피곤해서 반드시 앉아야 함
3. **장거리**: 1시간 이상 이동 시 앉는 것이 필수

---

## 2. 핵심 기능

### 2.1 MVP 기능 (Phase 1)

#### 2.1.1 좌석 정보 등록 (앉은 사람)

**사용자 플로우:**
```
1. 앱 실행
2. "앉았어요" 버튼 탭
3. 노선 선택 (예: 2호선)
4. 호차 선택 (1-10호차)
5. 좌석 위치 선택 (문 근처/중간/끝, 왼쪽/오른쪽)
6. 하차역 선택
7. 등록 완료 → 백그라운드 실행
```

**필수 정보:**
- 노선 ID
- 호차 번호 (1-10)
- 좌석 위치 (zone + side)
- 현재 역
- 하차 예정역

**자동 기능:**
- GPS 기반 현재 노선 추천
- 최근 이용 역 우선 표시
- 하차 시 자동 정보 삭제

#### 2.1.2 좌석 정보 조회 (서 있는 사람)

**사용자 플로우:**
```
1. 앱 실행
2. "서 있어요" 버튼 탭 (또는 자동 감지)
3. 현재 노선/호차 자동 감지
4. 좌석 맵 표시
   - 🟢 다음 역 하차 (긴급!)
   - 🟡 2-3정거장 후 하차
   - 🔵 4정거장 이상
   - ⚪ 정보 없음
5. 특정 좌석 탭 → 상세 정보
```

**표시 정보:**
- 좌석별 하차 예정 정거장 수
- 예상 대기 시간 (분)
- 좌석 위치 (시각적 맵)

#### 2.1.3 자동 하차 감지

**감지 방법:**
- GPS 좌표 기반 역 감지
- 가속도계 기반 정차 감지
- 하차역 도착 → 자동 정보 삭제
- 푸시 알림: "하차하셨나요?"

**백업 방법:**
- 수동 "하차 완료" 버튼
- 2시간 후 자동 만료

### 2.2 Phase 2 기능 (베타)

- ✅ 전체 노선 지원 (1-9호선, 공항철도, 신분당선 등)
- ✅ 게임화 요소 (포인트, 배지, 리더보드)
- ✅ 푸시 알림 (좌석 곧 비움, 하차 리마인더)
- ✅ 칸 이동 추천 ("6호차로 이동하면 2분 내 착석 가능")
- ✅ 사용자 통계 대시보드

### 2.3 Phase 3 기능 (V1.0)

- ✅ 자동 노선/호차 감지 (블루투스 비콘 또는 크라우드소싱)
- ✅ 혼잡도 예측 (시간대/역별 통계 기반)
- ✅ 사용자 프로필 (선택적 로그인)
- ✅ 즐겨찾기 노선/역
- ✅ 오프라인 모드

---

## 3. 기술 스택

### 3.1 프론트엔드

```json
{
  "framework": "React Native 0.72+",
  "language": "TypeScript 5.0+",
  "state": "Redux Toolkit + RTK Query",
  "navigation": "React Navigation 6",
  "realtime": "Socket.io-client",
  "location": "react-native-geolocation-service",
  "maps": "react-native-maps (선택적)",
  "storage": "AsyncStorage",
  "notifications": "Firebase Cloud Messaging",
  "ui": "React Native Paper (Material Design)",
  "animations": "React Native Reanimated 3"
}
```

### 3.2 백엔드

```json
{
  "runtime": "Node.js 18+",
  "framework": "Express 4.18+",
  "language": "TypeScript 5.0+",
  "database": "PostgreSQL 15 (노선 정보, 통계)",
  "cache": "Redis 7 (실시간 좌석 데이터)",
  "realtime": "Socket.io 4.6+",
  "validation": "Zod",
  "orm": "Prisma 5",
  "monitoring": "Sentry",
  "logging": "Winston + Morgan"
}
```

### 3.3 인프라

```yaml
hosting:
  backend: AWS EC2 / Google Cloud Run
  database: AWS RDS PostgreSQL
  redis: AWS ElastiCache / Redis Cloud
  storage: AWS S3 (정적 파일)
  cdn: CloudFront

ci_cd:
  ios: Fastlane + TestFlight
  android: Fastlane + Google Play Console
  backend: GitHub Actions

monitoring:
  errors: Sentry
  analytics: Google Analytics 4
  performance: Firebase Performance
```

### 3.4 외부 서비스

- **FCM**: 푸시 알림
- **Sentry**: 에러 추적
- **Google Analytics**: 사용자 행동 분석
- **지하철 공공 데이터**: 노선/역 정보 (서울교통공사 API)

---

## 4. 데이터 모델

### 4.1 데이터베이스 스키마 (PostgreSQL)

#### 4.1.1 SubwayLine (노선 정보)

```sql
CREATE TABLE subway_lines (
  id VARCHAR(20) PRIMARY KEY,        -- 'line-2'
  name VARCHAR(50) NOT NULL,         -- '2호선'
  color VARCHAR(7) NOT NULL,         -- '#00A84D'
  operator VARCHAR(100),             -- '서울교통공사'
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_line_name ON subway_lines(name);
```

#### 4.1.2 Station (역 정보)

```sql
CREATE TABLE stations (
  id VARCHAR(30) PRIMARY KEY,        -- 'station-201'
  name VARCHAR(100) NOT NULL,        -- '시청'
  line_id VARCHAR(20) REFERENCES subway_lines(id),
  station_order INT NOT NULL,        -- 노선 내 순서
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_station_line ON stations(line_id);
CREATE INDEX idx_station_coords ON stations(latitude, longitude);
```

#### 4.1.3 UserSession (사용자 세션)

```sql
CREATE TABLE user_sessions (
  session_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id VARCHAR(100),            -- 기기 고유 ID (선택적)
  sharing_count INT DEFAULT 0,
  points INT DEFAULT 0,
  accurate_exits INT DEFAULT 0,      -- 정확한 하차 횟수
  first_seen_at TIMESTAMP DEFAULT NOW(),
  last_seen_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_session_device ON user_sessions(device_id);
```

#### 4.1.4 UserBadge (사용자 배지)

```sql
CREATE TABLE user_badges (
  id SERIAL PRIMARY KEY,
  session_id UUID REFERENCES user_sessions(session_id) ON DELETE CASCADE,
  badge_id VARCHAR(50) NOT NULL,     -- 'helper_bronze'
  earned_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(session_id, badge_id)
);
```

#### 4.1.5 Analytics (통계 데이터)

```sql
CREATE TABLE seat_analytics (
  id SERIAL PRIMARY KEY,
  date DATE NOT NULL,
  hour INT NOT NULL,                 -- 0-23
  line_id VARCHAR(20),
  seats_shared INT DEFAULT 0,
  seats_found INT DEFAULT 0,
  success_rate DECIMAL(5, 2),        -- 실제 착석 비율 (%)
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_analytics_date ON seat_analytics(date, hour);
CREATE INDEX idx_analytics_line ON seat_analytics(line_id);
```

### 4.2 Redis 데이터 구조

#### 4.2.1 좌석 정보 (실시간, 휘발성)

```typescript
// Key: seats:{lineId}:car{carNumber}
// Value: JSON Array
// TTL: 7200 seconds (2시간)

interface SeatInfo {
  sessionId: string;              // UUID
  lineId: string;                 // 'line-2'
  trainId?: string;               // 열차 고유 ID (선택적)
  carNumber: number;              // 1-10
  seatPosition: {
    zone: 'door' | 'middle' | 'end';
    side: 'left' | 'right';
    number?: number;              // 선택적 좌석 번호
  };
  currentStation: string;         // 'station-201'
  exitStation: string;            // 'station-205'
  stopsUntilExit: number;         // 4
  createdAt: number;              // timestamp
  lastUpdated: number;            // timestamp
  expiresAt: number;              // timestamp
}

// Example:
// Key: seats:line-2:car4
// Value: [
//   {
//     sessionId: "550e8400-e29b-41d4-a716-446655440000",
//     lineId: "line-2",
//     carNumber: 4,
//     seatPosition: { zone: "door", side: "left" },
//     currentStation: "station-201",
//     exitStation: "station-205",
//     stopsUntilExit: 4,
//     createdAt: 1700000000000,
//     lastUpdated: 1700000000000,
//     expiresAt: 1700007200000
//   }
// ]
```

#### 4.2.2 활성 세션 카운트

```
Key: active_sessions:{lineId}:{carNumber}
Value: Integer
TTL: 60 seconds
```

#### 4.2.3 리더보드 (주간)

```
Key: leaderboard:weekly:{YYYY-WW}
Type: Sorted Set
Score: Points
Member: SessionID
```

---

## 5. API 명세

### 5.1 RESTful API

**Base URL**: `https://api.subway-seat.app/v1`

#### 5.1.1 좌석 등록

```http
POST /api/seats
Content-Type: application/json
Authorization: Bearer {sessionToken} (선택적)

Request Body:
{
  "lineId": "line-2",
  "carNumber": 4,
  "seatPosition": {
    "zone": "door",
    "side": "left",
    "number": null
  },
  "currentStation": "station-201",
  "exitStation": "station-205"
}

Response: 201 Created
{
  "success": true,
  "data": {
    "sessionId": "550e8400-e29b-41d4-a716-446655440000",
    "stopsUntilExit": 4,
    "expiresAt": 1700007200000,
    "points": {
      "earned": 10,
      "total": 520,
      "reason": "SHARE_SEAT"
    }
  }
}

Errors:
400 Bad Request - 잘못된 요청 (필수 필드 누락)
429 Too Many Requests - 너무 많은 등록 (스팸 방지)
```

#### 5.1.2 좌석 정보 조회

```http
GET /api/seats/{lineId}/{carNumber}
Query Parameters:
  - currentStation (optional): station-201
  - includeExpired (optional): false

Response: 200 OK
{
  "success": true,
  "data": {
    "lineId": "line-2",
    "carNumber": 4,
    "currentStation": "station-201",
    "seats": [
      {
        "seatPosition": {
          "zone": "door",
          "side": "left"
        },
        "exitStation": "station-205",
        "exitStationName": "강남",
        "stopsUntilExit": 4,
        "estimatedMinutes": 8,
        "urgency": "medium"  // low | medium | high
      }
    ],
    "totalSeats": 12,
    "updatedAt": 1700000000000
  }
}
```

#### 5.1.3 좌석 정보 업데이트

```http
PATCH /api/seats/{sessionId}
Content-Type: application/json

Request Body:
{
  "currentStation": "station-202",
  "stopsUntilExit": 3
}

Response: 200 OK
{
  "success": true,
  "data": {
    "sessionId": "550e8400-e29b-41d4-a716-446655440000",
    "stopsUntilExit": 3,
    "updatedAt": 1700000100000
  }
}
```

#### 5.1.4 좌석 삭제 (하차)

```http
DELETE /api/seats/{sessionId}

Response: 200 OK
{
  "success": true,
  "data": {
    "pointsEarned": 15,
    "helpedUsers": 2,
    "accuracyBonus": 5,
    "message": "2명이 당신의 정보로 자리를 찾았어요!"
  }
}
```

#### 5.1.5 노선 정보 조회

```http
GET /api/lines

Response: 200 OK
{
  "success": true,
  "data": [
    {
      "id": "line-2",
      "name": "2호선",
      "color": "#00A84D",
      "totalStations": 51
    }
  ]
}
```

```http
GET /api/lines/{lineId}/stations

Response: 200 OK
{
  "success": true,
  "data": {
    "lineId": "line-2",
    "lineName": "2호선",
    "stations": [
      {
        "id": "station-201",
        "name": "시청",
        "order": 1,
        "latitude": 37.5663,
        "longitude": 126.9779
      }
    ]
  }
}
```

#### 5.1.6 사용자 통계 조회

```http
GET /api/users/me/stats
Authorization: Bearer {sessionToken}

Response: 200 OK
{
  "success": true,
  "data": {
    "sessionId": "550e8400...",
    "sharingCount": 47,
    "helpedUsers": 23,
    "points": 520,
    "streak": 5,
    "accurateExits": 40,
    "badges": [
      {
        "id": "helper_bronze",
        "name": "착한 사마리아인",
        "earnedAt": 1700000000000
      }
    ],
    "ranking": {
      "weekly": 127,
      "total": 1523
    }
  }
}
```

#### 5.1.7 리더보드 조회

```http
GET /api/leaderboard
Query Parameters:
  - period: weekly | monthly | all-time
  - limit: 100 (default: 50)

Response: 200 OK
{
  "success": true,
  "data": {
    "period": "weekly",
    "leaderboard": [
      {
        "rank": 1,
        "anonymousId": "익명1234",  // 익명 처리
        "points": 520,
        "sharingCount": 47
      }
    ],
    "myRank": {
      "rank": 127,
      "points": 150
    }
  }
}
```

### 5.2 WebSocket API (Socket.io)

**연결 URL**: `wss://api.subway-seat.app`

#### 5.2.1 클라이언트 → 서버 이벤트

```typescript
// 특정 호차 정보 구독
socket.emit('subscribe', {
  lineId: 'line-2',
  carNumber: 4
});

// 구독 해제
socket.emit('unsubscribe', {
  lineId: 'line-2',
  carNumber: 4
});

// 위치 업데이트 (실시간)
socket.emit('updatePosition', {
  sessionId: '550e8400-...',
  currentStation: 'station-202',
  stopsUntilExit: 3
});

// 하차 완료
socket.emit('exitComplete', {
  sessionId: '550e8400-...'
});
```

#### 5.2.2 서버 → 클라이언트 이벤트

```typescript
// 좌석 정보 업데이트
socket.on('seatsUpdated', (data) => {
  console.log(data);
  // {
  //   lineId: 'line-2',
  //   carNumber: 4,
  //   seats: [...],
  //   updatedAt: 1700000100000
  // }
});

// 좌석 곧 비움 알림 (다음 역 하차)
socket.on('seatSoonAvailable', (data) => {
  console.log(data);
  // {
  //   seatPosition: { zone: 'door', side: 'left' },
  //   exitStation: 'station-202',
  //   exitStationName: '을지로입구',
  //   estimatedSeconds: 90
  // }
});

// 좌석 만료 (하차 완료)
socket.on('seatExpired', (data) => {
  console.log(data);
  // {
  //   sessionId: '550e8400-...',
  //   reason: 'exit_confirmed' | 'timeout' | 'station_passed'
  // }
});

// 연결 성공
socket.on('connect', () => {
  console.log('Connected to server');
});

// 연결 끊김
socket.on('disconnect', (reason) => {
  console.log('Disconnected:', reason);
});
```

---

## 6. UI/UX 명세

### 6.1 화면 구조

#### 6.1.1 메인 화면 (Home)

```
┌─────────────────────────────────┐
│  🚇 지하철 좌석 찾기            │ ← Header
├─────────────────────────────────┤
│                                 │
│  📍 현재 위치 자동 감지         │
│  2호선 시청 → 강남 방면         │
│  4호차                          │
│  [위치 변경]                    │
│                                 │
│  ┌───────────────────────────┐  │
│  │    [앉았어요]  [서있어요] │  │ ← 주요 액션
│  └───────────────────────────┘  │
│                                 │
│  ┌─ 실시간 좌석 정보 ─────────┐ │
│  │                             │ │
│  │  좌석 맵                    │ │
│  │  ┌─────────────────────┐   │ │
│  │  │ 🟢🟢⚪⚪🟡🟡🔵🔵   │   │ │
│  │  │                       │   │ │
│  │  │ ⚪🟢⚪🟡🟡⚪🔵⚪   │   │ │
│  │  └─────────────────────┘   │ │
│  │                             │ │
│  │  🟢 다음 역 하차 (2명)     │ │
│  │  🟡 2-3정거장 후 (4명)     │ │
│  │  🔵 4정거장 이상 (2명)     │ │
│  │  ⚪ 정보 없음              │ │
│  │                             │ │
│  │  💡 문 왼쪽에 2명이         │ │
│  │     다음 역에서 내립니다    │ │
│  └─────────────────────────────┘ │
│                                 │
│  [칸 이동 추천]  [새로고침]    │
│                                 │
└─────────────────────────────────┘
 [홈] [통계] [설정]               ← Bottom Tab
```

#### 6.1.2 좌석 등록 플로우

**Step 1: 노선 선택**
```
┌─────────────────────────────────┐
│  ← 좌석 정보 등록               │
├─────────────────────────────────┤
│                                 │
│  현재 위치 추천:                │
│  ┌───────────────────────────┐  │
│  │ ✓ 2호선                   │  │
│  │   (GPS 기반 자동 감지)    │  │
│  └───────────────────────────┘  │
│                                 │
│  다른 노선:                     │
│  ○ 1호선                        │
│  ○ 3호선                        │
│  ○ 4호선                        │
│  ○ 5호선                        │
│  ...                            │
│                                 │
│            [다음]               │
└─────────────────────────────────┘
```

**Step 2: 호차 선택**
```
┌─────────────────────────────────┐
│  ← 2호선                        │
├─────────────────────────────────┤
│                                 │
│  몇 호차에 계시나요?            │
│                                 │
│  ┌───────────────────────────┐  │
│  │ [1] [2] [3] [4] [5]       │  │
│  │ [6] [7] [8] [9] [10]      │  │
│  └───────────────────────────┘  │
│                                 │
│  💡 Tip: 문 근처 번호판을       │
│     확인하세요                  │
│                                 │
│            [다음]               │
└─────────────────────────────────┘
```

**Step 3: 좌석 위치**
```
┌─────────────────────────────────┐
│  ← 4호차                        │
├─────────────────────────────────┤
│                                 │
│  좌석 위치를 선택하세요         │
│                                 │
│  ┌ 위치 ─────────────────────┐  │
│  │  ○ 🚪 문 근처             │  │
│  │  ○ 중간                    │  │
│  │  ○ 끝                      │  │
│  └─────────────────────────────┘ │
│                                 │
│  ┌ 방향 ─────────────────────┐  │
│  │  [왼쪽]     [오른쪽]       │  │
│  └─────────────────────────────┘ │
│                                 │
│  좌석 번호 (선택):              │
│  [ 직접 입력 ]                  │
│                                 │
│            [다음]               │
└─────────────────────────────────┘
```

**Step 4: 하차역 선택**
```
┌─────────────────────────────────┐
│  ← 하차역 선택                  │
├─────────────────────────────────┤
│                                 │
│  🔍 [역 이름 검색]              │
│                                 │
│  최근 이용역:                   │
│  • 강남 (4정거장, 8분)          │
│  • 잠실 (8정거장, 16분)         │
│                                 │
│  전체 역 (시청 → 강남 방면):    │
│  • 을지로입구 (1정거장, 2분)    │
│  • 을지로3가 (2정거장, 4분)     │
│  • 을지로4가 (3정거장, 6분)     │
│  • 동대문역사문화공원 (4정거장) │
│  • 신당 (5정거장)               │
│  ...                            │
│                                 │
└─────────────────────────────────┘
```

**Step 5: 확인**
```
┌─────────────────────────────────┐
│  ← 정보 확인                    │
├─────────────────────────────────┤
│                                 │
│  등록할 정보를 확인하세요       │
│                                 │
│  ┌───────────────────────────┐  │
│  │ 노선: 2호선               │  │
│  │ 호차: 4호차               │  │
│  │ 위치: 문 근처 왼쪽        │  │
│  │ 하차역: 강남 (4정거장)    │  │
│  │                           │  │
│  │ 예상 +10 포인트           │  │
│  └───────────────────────────┘  │
│                                 │
│  ┌───────────────────────────┐  │
│  │     [등록하기] ✓          │  │ ← Primary CTA
│  └───────────────────────────┘  │
│                                 │
│            [취소]               │
│                                 │
└─────────────────────────────────┘
```

**등록 완료**
```
┌─────────────────────────────────┐
│                                 │
│         ✅ 등록 완료!           │
│                                 │
│  2명이 이 정보를 보고 ���어요    │
│                                 │
│  🎁 +10 포인트 획득             │
│     (총 520점)                  │
│                                 │
│  앱을 종료해도 백그라운드에서   │
│  자동으로 위치를 업데이트해요   │
│                                 │
│  강남역 도착 시 자동으로        │
│  정보가 삭제됩니다              │
│                                 │
│  ┌───────────────────────────┐  │
│  │   [확인]                  │  │
│  └───────────────────────────┘  │
│                                 │
└─────────────────────────────────┘
```

#### 6.1.3 좌석 조회 화면 (서 있는 사람)

```
┌─────────────────────────────────┐
│  🚇 좌석 찾기                   │
├─────────────────────────────────┤
│                                 │
│  📍 2호선 4호차 (시청역)        │
│  → 강남 방면                    │
│                                 │
│  ┌─ 좌석 맵 ──────────────────┐ │
│  │                             │ │
│  │   문      좌석      문      │ │
│  │   │    ┌──────┐    │       │ │
│  │   🚪   │🟢🟢⚪⚪│   🚪      │ │
│  │        │🟡🟡🔵⚪│          │ │
│  │        │⚪⚪🟢🟡│          │ │
│  │        │🔵⚪⚪⚪│          │ │
│  │        └──────┘             │ │
│  │                             │ │
│  │  탭하여 상세 정보 보기      │ │
│  └─────────────────────────────┘ │
│                                 │
│  📊 통계:                       │
│  • 총 12개 좌석 중 7개 정보 있음│
│  • 🟢 다음 역: 2명              │
│  • 🟡 2-3정거장: 4명            │
│  • 🔵 4정거장+: 1명             │
│                                 │
│  💡 추천:                       │
│  문 왼쪽 앞에 서면 1분 내       │
│  착석 가능해요!                 │
│                                 │
│  [다른 호차 보기]  [새로고침]  │
│                                 │
└─────────────────────────────────┘
```

**좌석 상세 정보 (모달)**
```
┌─────────────────────────────────┐
│  좌석 상세 정보                 │
├─────────────────────────────────┤
│                                 │
│  위치: 문 근처 왼쪽             │
│                                 │
│  하차 예정: 을지로입구          │
│  (다음 역, 약 2분 후)           │
│                                 │
│  ┌───────────────────────────┐  │
│  │                           │  │
│  │      ⏱️ 곧 비어요!        │  │
│  │                           │  │
│  │   이 좌석 앞에서 대기하세요│  │
│  │                           │  │
│  └───────────────────────────┘  │
│                                 │
│  🚨 실시간 알림 받기            │
│  [ ON  ] 이 좌석 비면 알림     │
│                                 │
│            [닫기]               │
│                                 │
└─────────────────────────────────┘
```

#### 6.1.4 통계 화면

```
┌─────────────────────────────────┐
│  📊 나의 기록                   │
├─────────────────────────────────┤
│                                 │
│  ┌─ 이번 주 ──────────────────┐ │
│  │  🎯 정보 공유: 12회        │ │
│  │  🪑 도움준 사람: 7명       │ │
│  │  ⭐ 포인트: +140점         │ │
│  │  🔥 연속 공유: 5일         │ │
│  └─────────────────────────────┘ │
│                                 │
│  ┌─ 전체 통계 ─────────────────┐ │
│  │  총 공유: 47회             │ │
│  │  총 포인트: 520점          │ │
│  │  정확도: 85% (40/47)       │ │
│  │  가입일: 2024-11-01        │ │
│  └─────────────────────────────┘ │
│                                 │
│  ┌─ 배지 ──────────────────────┐ │
│  │  🥉 착한 사마리아인        │ │
│  │  🎯 정확왕                 │ │
│  │  🔥 일주일 챌린저          │ │
│  │                             │ │
│  │  [모든 배지 보기]          │ │
│  └─────────────────────────────┘ │
│                                 │
│  ┌─ 리더보드 ──────────────────┐ │
│  │  이번 주 랭킹: 127위       │ │
│  │  [전체 순위 보기]          │ │
│  └─────────────────────────────┘ │
│                                 │
│  💬 "당신의 도움으로 총 23명이" │
│      "편하게 앉을 수 있었어요!" │
│                                 │
└─────────────────────────────────┘
```

#### 6.1.5 설정 화면

```
┌─────────────────────────────────┐
│  ⚙️ 설정                        │
├─────────────────────────────────┤
│                                 │
│  ┌─ 알림 설정 ─────────────────┐ │
│  │  🔔 좌석 곧 비움  [ON ]    │ │
│  │  🔔 하차 리마인더 [ON ]    │ │
│  │  🔔 배지/포인트   [OFF]    │ │
│  │  🔔 주간 리포트   [ON ]    │ │
│  └─────────────────────────────┘ │
│                                 │
│  ┌─ 위치 설정 ─────────────────┐ │
│  │  📍 자동 위치 감지 [ON ]   │ │
│  │  📍 백그라운드 추적 [ON ]  │ │
│  │  💡 배터리 절약을 위해      │ │
│  │     백그라운드 추적을       │ │
│  │     끌 수 있습니다          │ │
│  └─────────────────────────────┘ │
│                                 │
│  ┌─ 개인정보 ──────────────────┐ │
│  │  익명 모드: ON             │ │
│  │  세션 ID: 550e84...        │ │
│  │  [개인정보 처리방침]       │ │
│  │  [서비스 이용약관]         │ │
│  └─────────────────────────────┘ │
│                                 │
│  ┌─ 기타 ──────────────────────┐ │
│  │  [피드백 보내기]           │ │
│  │  [자주 묻는 질문]          │ │
│  │  [앱 정보]                 │ │
│  │  [데이터 삭제]             │ │
│  └─────────────────────────────┘ │
│                                 │
│  버전: 1.0.0                    │
│                                 │
└─────────────────────────────────┘
```

### 6.2 디자인 시스템

#### 6.2.1 컬러 팔레트

```typescript
const colors = {
  // Primary
  primary: '#2E86DE',        // 메인 블루
  primaryDark: '#1E5FA8',
  primaryLight: '#5FA3E8',

  // Urgency (좌석 상태)
  urgent: '#10AC84',         // 🟢 다음 역 (초록)
  medium: '#F39C12',         // 🟡 2-3정거장 (노랑)
  low: '#3498DB',            // 🔵 4정거장+ (파랑)
  unknown: '#BDC3C7',        // ⚪ 정보 없음 (회색)

  // Semantic
  success: '#10AC84',
  warning: '#F39C12',
  error: '#E74C3C',
  info: '#3498DB',

  // Neutrals
  background: '#FFFFFF',
  surface: '#F8F9FA',
  border: '#E0E0E0',
  text: {
    primary: '#2C3E50',
    secondary: '#7F8C8D',
    disabled: '#BDC3C7',
  },

  // Overlay
  overlay: 'rgba(0, 0, 0, 0.5)',
  backdrop: 'rgba(0, 0, 0, 0.3)',
};
```

#### 6.2.2 타이포그래피

```typescript
const typography = {
  h1: {
    fontSize: 28,
    fontWeight: '700',
    lineHeight: 36,
  },
  h2: {
    fontSize: 24,
    fontWeight: '700',
    lineHeight: 32,
  },
  h3: {
    fontSize: 20,
    fontWeight: '600',
    lineHeight: 28,
  },
  body1: {
    fontSize: 16,
    fontWeight: '400',
    lineHeight: 24,
  },
  body2: {
    fontSize: 14,
    fontWeight: '400',
    lineHeight: 20,
  },
  caption: {
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 16,
  },
  button: {
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 24,
  },
};
```

#### 6.2.3 간격 (Spacing)

```typescript
const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};
```

#### 6.2.4 애니메이션

```typescript
const animations = {
  // 좌석 맵 실시간 업데이트
  seatUpdate: {
    duration: 300,
    easing: 'ease-in-out',
  },

  // 좌석 곧 비움 펄스 효과
  seatPulse: {
    duration: 1000,
    repeat: -1,  // infinite
    easing: 'ease-in-out',
  },

  // 화면 전환
  screenTransition: {
    duration: 250,
    easing: 'ease-out',
  },
};
```

---

## 7. 위치 감지 알고리즘

### 7.1 노선 감지

```typescript
/**
 * GPS 좌표로 가장 가까운 노선 감지
 */
async function detectSubwayLine(
  latitude: number,
  longitude: number
): Promise<SubwayLine | null> {
  // 1. 모든 역과의 거리 계산
  const stations = await db.station.findMany({
    include: { line: true }
  });

  const distances = stations.map(station => ({
    station,
    distance: calculateHaversineDistance(
      latitude,
      longitude,
      station.latitude,
      station.longitude
    )
  }));

  // 2. 가장 가까운 역 찾기
  distances.sort((a, b) => a.distance - b.distance);
  const nearest = distances[0];

  // 3. 임계값 체크 (500m 이내)
  if (nearest.distance > 500) {
    return null;  // 지하철 근처 아님
  }

  return nearest.station.line;
}

/**
 * Haversine 공식으로 거리 계산 (미터 단위)
 */
function calculateHaversineDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371e3; // 지구 반지름 (미터)
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}
```

### 7.2 역 감지 (정차 감지)

```typescript
import { accelerometer } from 'react-native-sensors';

/**
 * 가속도계로 정차 감지
 */
class StationDetector {
  private isMoving: boolean = true;
  private lastStation: Station | null = null;
  private accelerometerSubscription: any;

  start() {
    // 가속도계 구독
    this.accelerometerSubscription = accelerometer.subscribe(({ x, y, z }) => {
      const magnitude = Math.sqrt(x * x + y * y + z * z);

      // 중력 가속도 (9.8) 제외한 순수 움직임
      const movement = Math.abs(magnitude - 9.8);

      // 임계값: 0.5 m/s²
      this.isMoving = movement > 0.5;
    });

    // 1초마다 역 감지
    setInterval(() => {
      this.detectStationIfStopped();
    }, 1000);
  }

  async detectStationIfStopped() {
    if (this.isMoving) return;

    // GPS로 현재 위치 가져오기
    const position = await getCurrentPosition();
    const { latitude, longitude } = position.coords;

    // 가장 가까운 역 찾기
    const station = await findNearestStation(latitude, longitude);

    // 새로운 역이면 업데이트
    if (station && station.id !== this.lastStation?.id) {
      this.onStationDetected(station);
      this.lastStation = station;
    }
  }

  onStationDetected(station: Station) {
    // 좌석 정보 업데이트
    updateSeatPosition(station);

    // 하차역 도착 확인
    if (station.id === currentSeat.exitStation) {
      this.onExitStationReached();
    }
  }

  onExitStationReached() {
    // 자동 하차 처리
    deleteSeat(currentSeat.sessionId);

    // 푸시 알림
    showNotification({
      title: '하차 완료!',
      body: '정보가 자동으로 삭제되었습니다. 감사합니다!'
    });
  }

  stop() {
    this.accelerometerSubscription?.unsubscribe();
  }
}
```

### 7.3 호차 감지 (수동 + 미래 자동화)

```typescript
/**
 * MVP: 사용자 수동 입력
 */
function getCarNumberManually(): Promise<number> {
  return showCarNumberPicker();  // UI에서 선택
}

/**
 * V2: 자동 감지 시도 (여러 방법)
 */
class CarNumberDetector {
  /**
   * 방법 1: 블루투스 비콘 (인프라 필요)
   * - 각 호차에 BLE 비콘 설치
   * - UUID로 호차 식별
   */
  async detectByBluetooth(): Promise<number | null> {
    const beacons = await scanBluetoothBeacons();
    const subwayBeacon = beacons.find(b =>
      b.uuid.startsWith('SUBWAY-')
    );

    if (subwayBeacon) {
      // UUID 형식: SUBWAY-LINE2-CAR4
      const parts = subwayBeacon.uuid.split('-');
      return parseInt(parts[2].replace('CAR', ''));
    }

    return null;
  }

  /**
   * 방법 2: 와이파이 SSID 패턴
   * - 일부 지하철은 호차별로 다른 SSID 사용
   */
  async detectByWiFi(): Promise<number | null> {
    const networks = await scanWiFiNetworks();
    const subwayNetwork = networks.find(n =>
      n.ssid.match(/Subway_Car_(\d+)/)
    );

    if (subwayNetwork) {
      const match = subwayNetwork.ssid.match(/Subway_Car_(\d+)/);
      return parseInt(match![1]);
    }

    return null;
  }

  /**
   * 방법 3: 크라우드소싱 추정
   * - 같은 노선/역/시간에 있는 다른 사용자들의 호차 정보
   * - 사용자가 수동 입력 시 다른 사람에게도 도움
   */
  async detectByCrowdsourcing(
    lineId: string,
    stationId: string
  ): Promise<number | null> {
    // 최근 1분 내 같은 역에서 등록된 호차들
    const recentSeats = await redis.get(
      `recent_cars:${lineId}:${stationId}`
    );

    if (recentSeats && recentSeats.length > 0) {
      // 가장 많이 등록된 호차 반환 (추측)
      const carCounts = countBy(recentSeats, 'carNumber');
      return maxBy(Object.entries(carCounts), ([_, count]) => count)[0];
    }

    return null;
  }
}
```

### 7.4 남은 정거장 수 계산

```typescript
/**
 * 현재 역과 하차역 사이 정거장 수 계산
 */
async function calculateStops(
  lineId: string,
  currentStationId: string,
  exitStationId: string
): Promise<number> {
  // 노선의 모든 역을 순서대로 가져오기
  const stations = await db.station.findMany({
    where: { lineId },
    orderBy: { stationOrder: 'asc' }
  });

  const currentIndex = stations.findIndex(s => s.id === currentStationId);
  const exitIndex = stations.findIndex(s => s.id === exitStationId);

  if (currentIndex === -1 || exitIndex === -1) {
    throw new Error('Invalid station');
  }

  // 순환선 처리 (2호선 등)
  if (exitIndex < currentIndex) {
    // 반대 방향이면 역순
    // 또는 순환선이면 전체 - (currentIndex - exitIndex)
    const isCircularLine = checkIfCircularLine(lineId);

    if (isCircularLine) {
      return stations.length - (currentIndex - exitIndex);
    } else {
      // 반대 방향 열차 (현재 구현에서는 방향 정보 필요)
      throw new Error('Wrong direction');
    }
  }

  return exitIndex - currentIndex;
}

/**
 * 예상 도착 시간 계산 (분)
 */
function estimateArrivalMinutes(stops: number): number {
  const AVG_STATION_INTERVAL = 2.5;  // 평균 2.5분
  return Math.ceil(stops * AVG_STATION_INTERVAL);
}
```

---

## 8. 실시간 통신

### 8.1 WebSocket 서버 구현

```typescript
import { Server } from 'socket.io';
import { createServer } from 'http';
import express from 'express';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: '*',  // 프로덕션에서는 특정 도메인만 허용
    methods: ['GET', 'POST']
  }
});

// 네임스페이스: /seats
const seatsNamespace = io.of('/seats');

seatsNamespace.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  // 특정 호차 구독
  socket.on('subscribe', async ({ lineId, carNumber }) => {
    const room = `${lineId}:car${carNumber}`;
    await socket.join(room);

    console.log(`${socket.id} subscribed to ${room}`);

    // 현재 좌석 정보 즉시 전송
    const seats = await getSeatsByCarKey(lineId, carNumber);
    socket.emit('seatsUpdated', {
      lineId,
      carNumber,
      seats,
      updatedAt: Date.now()
    });
  });

  // 구독 해제
  socket.on('unsubscribe', async ({ lineId, carNumber }) => {
    const room = `${lineId}:car${carNumber}`;
    await socket.leave(room);
    console.log(`${socket.id} unsubscribed from ${room}`);
  });

  // 위치 업데이트
  socket.on('updatePosition', async ({ sessionId, currentStation }) => {
    try {
      const seat = await updateSeatPosition(sessionId, currentStation);

      // 해당 호차 룸에 브로드캐스트
      const room = `${seat.lineId}:car${seat.carNumber}`;
      seatsNamespace.to(room).emit('seatsUpdated', {
        lineId: seat.lineId,
        carNumber: seat.carNumber,
        seats: await getSeatsByCarKey(seat.lineId, seat.carNumber),
        updatedAt: Date.now()
      });

      // 다음 역 하차면 특별 알림
      if (seat.stopsUntilExit === 0) {
        seatsNamespace.to(room).emit('seatSoonAvailable', {
          seatPosition: seat.seatPosition,
          exitStation: seat.exitStation,
          estimatedSeconds: 90  // 1.5분
        });
      }
    } catch (error) {
      socket.emit('error', { message: 'Failed to update position' });
    }
  });

  // 하차 완료
  socket.on('exitComplete', async ({ sessionId }) => {
    try {
      const seat = await getSeat(sessionId);
      await deleteSeat(sessionId);

      // 브로드캐스트
      const room = `${seat.lineId}:car${seat.carNumber}`;
      seatsNamespace.to(room).emit('seatExpired', {
        sessionId,
        reason: 'exit_confirmed'
      });

      seatsNamespace.to(room).emit('seatsUpdated', {
        lineId: seat.lineId,
        carNumber: seat.carNumber,
        seats: await getSeatsByCarKey(seat.lineId, seat.carNumber),
        updatedAt: Date.now()
      });
    } catch (error) {
      socket.emit('error', { message: 'Failed to complete exit' });
    }
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

httpServer.listen(3000, () => {
  console.log('WebSocket server running on :3000');
});
```

### 8.2 클라이언트 WebSocket 연결

```typescript
import io from 'socket.io-client';

class RealtimeSeatService {
  private socket: any;
  private currentRoom: string | null = null;

  connect() {
    this.socket = io('wss://api.subway-seat.app/seats', {
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    this.socket.on('connect', () => {
      console.log('Connected to WebSocket');
      this.onConnect();
    });

    this.socket.on('disconnect', (reason) => {
      console.log('Disconnected:', reason);
      this.onDisconnect(reason);
    });

    this.socket.on('seatsUpdated', (data) => {
      this.onSeatsUpdated(data);
    });

    this.socket.on('seatSoonAvailable', (data) => {
      this.onSeatSoonAvailable(data);
    });

    this.socket.on('seatExpired', (data) => {
      this.onSeatExpired(data);
    });
  }

  subscribe(lineId: string, carNumber: number) {
    const room = `${lineId}:car${carNumber}`;

    // 이전 룸에서 나가기
    if (this.currentRoom) {
      this.unsubscribe();
    }

    this.socket.emit('subscribe', { lineId, carNumber });
    this.currentRoom = room;
  }

  unsubscribe() {
    if (this.currentRoom) {
      const [lineId, carPart] = this.currentRoom.split(':');
      const carNumber = parseInt(carPart.replace('car', ''));

      this.socket.emit('unsubscribe', { lineId, carNumber });
      this.currentRoom = null;
    }
  }

  updatePosition(sessionId: string, currentStation: string) {
    this.socket.emit('updatePosition', { sessionId, currentStation });
  }

  exitComplete(sessionId: string) {
    this.socket.emit('exitComplete', { sessionId });
  }

  // 콜백 함수들 (Redux 액션 디스패치)
  onConnect() {
    store.dispatch(setConnectionStatus('connected'));
  }

  onDisconnect(reason: string) {
    store.dispatch(setConnectionStatus('disconnected'));

    // 자동 재연결 로직
    if (reason === 'io server disconnect') {
      this.socket.connect();
    }
  }

  onSeatsUpdated(data: any) {
    store.dispatch(updateSeats(data));
  }

  onSeatSoonAvailable(data: any) {
    // 푸시 알림
    showLocalNotification({
      title: '좌석이 곧 비어요!',
      body: `${data.exitStationName}에서 하차 예정 (약 ${data.estimatedSeconds}초 후)`,
      priority: 'high'
    });

    // UI 업데이트 (펄스 효과)
    store.dispatch(highlightSeat(data.seatPosition));
  }

  onSeatExpired(data: any) {
    store.dispatch(removeSeat(data.sessionId));
  }

  disconnect() {
    this.unsubscribe();
    this.socket.disconnect();
  }
}

export const realtimeSeatService = new RealtimeSeatService();
```

---

## 9. 보안 및 프라이버시

### 9.1 개인정보 보호 원칙

**최소 수집:**
- ✅ 수집: 노선, 호차, 좌석 위치, 하차역
- ❌ 미수집: 이름, 전화번호, 이메일, 정확한 GPS 좌표, 승차역, 사진

**익명성:**
- 모든 사용자는 랜덤 UUID로 식별
- 세션 ID는 앱 재설치 시 변경
- 로그인 불필요 (선택적)

**데이터 휘발성:**
- 좌석 정보는 하차 즉시 삭제
- Redis TTL: 2시간 (자동 만료)
- 서버에 24시간 이상 보관 안함

### 9.2 보안 조치

#### 9.2.1 API 보안

```typescript
// Rate Limiting (DDoS 방지)
import rateLimit from 'express-rate-limit';

const createSeatLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,  // 15분
  max: 20,  // 최대 20회
  message: '너무 많은 요청입니다. 잠시 후 다시 시도하세요.',
  standardHeaders: true,
  legacyHeaders: false,
});

app.post('/api/seats', createSeatLimiter, async (req, res) => {
  // ...
});

// Input Validation (Zod)
import { z } from 'zod';

const CreateSeatSchema = z.object({
  lineId: z.string().regex(/^line-\d+$/),
  carNumber: z.number().int().min(1).max(10),
  seatPosition: z.object({
    zone: z.enum(['door', 'middle', 'end']),
    side: z.enum(['left', 'right']),
    number: z.number().optional(),
  }),
  currentStation: z.string().regex(/^station-\d+$/),
  exitStation: z.string().regex(/^station-\d+$/),
});

app.post('/api/seats', async (req, res) => {
  try {
    const data = CreateSeatSchema.parse(req.body);
    // ...
  } catch (error) {
    return res.status(400).json({ error: 'Invalid input' });
  }
});

// SQL Injection 방지 (Prisma ORM 사용)
// XSS 방지 (입력 sanitization)
import DOMPurify from 'isomorphic-dompurify';

const sanitizedInput = DOMPurify.sanitize(userInput);
```

#### 9.2.2 HTTPS Only

```typescript
// 프로덕션에서는 HTTPS만 허용
if (process.env.NODE_ENV === 'production') {
  app.use((req, res, next) => {
    if (req.header('x-forwarded-proto') !== 'https') {
      return res.redirect(`https://${req.header('host')}${req.url}`);
    }
    next();
  });
}
```

#### 9.2.3 악용 방지

```typescript
/**
 * 스팸 등록 감지 및 차단
 */
async function detectSpam(deviceId: string): Promise<boolean> {
  // 1분 내 5회 이상 등록 시 스팸으로 간주
  const recentRegistrations = await redis.get(`registrations:${deviceId}`);

  if (recentRegistrations >= 5) {
    // 10분 차단
    await redis.setex(`blocked:${deviceId}`, 600, '1');
    return true;
  }

  await redis.incr(`registrations:${deviceId}`);
  await redis.expire(`registrations:${deviceId}`, 60);

  return false;
}

/**
 * 비정상 패턴 감지
 */
async function detectAnomalies(seat: SeatInfo): Promise<boolean> {
  // 1. 동일 좌석에 중복 등록
  const existingSeats = await getSeatsByCarKey(seat.lineId, seat.carNumber);
  const duplicate = existingSeats.find(s =>
    s.seatPosition.zone === seat.seatPosition.zone &&
    s.seatPosition.side === seat.seatPosition.side
  );

  if (duplicate) {
    return true;  // 의심스러운 활동
  }

  // 2. 불가능한 이동 (순간이동)
  // TODO: 이전 위치와 비교하여 물리적으로 불가능한 이동 감지

  return false;
}
```

### 9.3 개인정보 처리방침

```markdown
# 개인정보 처리방침

## 1. 수집하는 정보
- 익명 세션 ID (UUID)
- 기기 ID (선택적, 통계 목적)
- 위치 정보 (노선, 역, 호차만 수집, 정확한 GPS 좌표 미수집)
- 사용 통계 (공유 횟수, 포인트)

## 2. 정보 사용 목적
- 좌석 정보 실시간 제공
- 서비스 개선 및 통계 분석
- 게임화 요소 (포인트, 배지)

## 3. 정보 보관 기간
- 좌석 정보: 하차 즉시 삭제 (최대 2시간)
- 사용자 통계: 익명화하여 보관

## 4. 제3자 제공
- 개인정보를 제3자에게 제공하지 않습니다

## 5. 사용자 권리
- 언제든지 데이터 삭제 요청 가능
- 설정에서 위치 추적 비활성화 가능
```

---

## 10. 게임화 요소

### 10.1 포인트 시스템

```typescript
enum PointAction {
  SHARE_SEAT = 'SHARE_SEAT',
  ACCURATE_EXIT = 'ACCURATE_EXIT',
  DAILY_FIRST_SHARE = 'DAILY_FIRST_SHARE',
  HELP_OTHERS = 'HELP_OTHERS',
  STREAK_7 = 'STREAK_7',
}

const POINT_RULES: Record<PointAction, number> = {
  [PointAction.SHARE_SEAT]: 10,
  [PointAction.ACCURATE_EXIT]: 5,
  [PointAction.DAILY_FIRST_SHARE]: 20,
  [PointAction.HELP_OTHERS]: 15,
  [PointAction.STREAK_7]: 50,
};

/**
 * 포인트 지급
 */
async function awardPoints(
  sessionId: string,
  action: PointAction
): Promise<number> {
  const points = POINT_RULES[action];

  await db.userSession.update({
    where: { sessionId },
    data: {
      points: { increment: points }
    }
  });

  // 리더보드 업데이트
  const weekKey = `leaderboard:weekly:${getWeekKey()}`;
  await redis.zincrby(weekKey, points, sessionId);

  return points;
}

/**
 * 정확도 체크 (하차 시간 예측 vs 실제)
 */
async function checkAccuracy(seat: SeatInfo): Promise<boolean> {
  const predictedTime = seat.createdAt + (seat.stopsUntilExit * 2.5 * 60 * 1000);
  const actualTime = Date.now();
  const diff = Math.abs(predictedTime - actualTime);

  // ±1분 이내면 정확
  return diff < 60 * 1000;
}
```

### 10.2 배지 시스템

```typescript
interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  requirement: BadgeRequirement;
}

interface BadgeRequirement {
  shareCount?: number;
  accurateExits?: number;
  streak?: number;
  helpedUsers?: number;
}

const BADGES: Badge[] = [
  {
    id: 'helper_bronze',
    name: '착한 사마리아인',
    description: '10회 정보 공유',
    icon: '🥉',
    requirement: { shareCount: 10 }
  },
  {
    id: 'helper_silver',
    name: '지하철 천사',
    description: '50회 정보 공유',
    icon: '🥈',
    requirement: { shareCount: 50 }
  },
  {
    id: 'helper_gold',
    name: '좌석 마스터',
    description: '200회 정보 공유',
    icon: '🥇',
    requirement: { shareCount: 200 }
  },
  {
    id: 'accurate',
    name: '정확왕',
    description: '정확한 하차 50회',
    icon: '🎯',
    requirement: { accurateExits: 50 }
  },
  {
    id: 'streak_7',
    name: '일주일 챌린저',
    description: '7일 연속 공유',
    icon: '🔥',
    requirement: { streak: 7 }
  },
  {
    id: 'helpful',
    name: '베스트 헬퍼',
    description: '100명에게 도움',
    icon: '🌟',
    requirement: { helpedUsers: 100 }
  },
];

/**
 * 배지 획득 체크
 */
async function checkBadges(sessionId: string): Promise<Badge[]> {
  const session = await db.userSession.findUnique({
    where: { sessionId },
    include: { badges: true }
  });

  const earnedBadgeIds = session.badges.map(b => b.badgeId);
  const newBadges: Badge[] = [];

  for (const badge of BADGES) {
    // 이미 획득한 배지는 스킵
    if (earnedBadgeIds.includes(badge.id)) continue;

    // 요구사항 체크
    const req = badge.requirement;
    const qualified =
      (!req.shareCount || session.sharingCount >= req.shareCount) &&
      (!req.accurateExits || session.accurateExits >= req.accurateExits) &&
      (!req.helpedUsers || session.helpedUsers >= req.helpedUsers);

    if (qualified) {
      // 배지 지급
      await db.userBadge.create({
        data: {
          sessionId,
          badgeId: badge.id
        }
      });

      newBadges.push(badge);

      // 푸시 알림
      showNotification({
        title: '새 배지 획득! 🏆',
        body: `${badge.name} 배지를 받았습니다`,
        data: { badgeId: badge.id }
      });
    }
  }

  return newBadges;
}
```

### 10.3 리더보드

```typescript
/**
 * 주간 리더보드 조회
 */
async function getWeeklyLeaderboard(limit: number = 50) {
  const weekKey = `leaderboard:weekly:${getWeekKey()}`;

  // Redis Sorted Set에서 top N 가져오기
  const topUsers = await redis.zrevrange(weekKey, 0, limit - 1, 'WITHSCORES');

  const leaderboard = [];
  for (let i = 0; i < topUsers.length; i += 2) {
    const sessionId = topUsers[i];
    const points = parseInt(topUsers[i + 1]);

    // 익명화 처리
    const anonymousId = anonymizeSessionId(sessionId);

    leaderboard.push({
      rank: i / 2 + 1,
      anonymousId,
      points
    });
  }

  return leaderboard;
}

/**
 * 내 순위 조회
 */
async function getMyRank(sessionId: string): Promise<{ rank: number, points: number }> {
  const weekKey = `leaderboard:weekly:${getWeekKey()}`;

  const rank = await redis.zrevrank(weekKey, sessionId);
  const points = await redis.zscore(weekKey, sessionId);

  return {
    rank: rank !== null ? rank + 1 : 0,
    points: points ? parseInt(points) : 0
  };
}

/**
 * 세션 ID 익명화
 */
function anonymizeSessionId(sessionId: string): string {
  // UUID의 앞 4자리만 사용 + "익명" 접두사
  const shortId = sessionId.substring(0, 4);
  return `익명${shortId}`;
}

/**
 * 주차 키 생성 (YYYY-WW)
 */
function getWeekKey(): string {
  const now = new Date();
  const year = now.getFullYear();
  const week = getWeekNumber(now);
  return `${year}-${String(week).padStart(2, '0')}`;
}

function getWeekNumber(date: Date): number {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
}
```

---

## 11. 알림 시스템

### 11.1 푸시 알림 (FCM)

```typescript
import admin from 'firebase-admin';

// Firebase Admin SDK 초기화
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

/**
 * 푸시 알림 전송
 */
async function sendPushNotification(
  deviceToken: string,
  notification: {
    title: string;
    body: string;
    data?: any;
    priority?: 'high' | 'normal';
  }
) {
  try {
    const message = {
      token: deviceToken,
      notification: {
        title: notification.title,
        body: notification.body,
      },
      data: notification.data || {},
      android: {
        priority: notification.priority || 'normal',
        notification: {
          sound: 'default',
          channelId: 'seat_alerts',
        }
      },
      apns: {
        payload: {
          aps: {
            sound: 'default',
            badge: 1,
          }
        }
      }
    };

    const response = await admin.messaging().send(message);
    console.log('Notification sent:', response);
  } catch (error) {
    console.error('Failed to send notification:', error);
  }
}

/**
 * 알림 시나리오
 */

// 1. 좌석 곧 비움 (서 있는 사람에게)
async function notifySeatSoonAvailable(
  deviceToken: string,
  seat: SeatInfo
) {
  await sendPushNotification(deviceToken, {
    title: '좌석이 곧 비어요!',
    body: `${seat.carNumber}호차 ${seat.seatPosition.zone} 좌석이 다음 역에서 비어요`,
    priority: 'high',
    data: {
      type: 'SEAT_SOON_AVAILABLE',
      lineId: seat.lineId,
      carNumber: String(seat.carNumber),
      seatPosition: JSON.stringify(seat.seatPosition)
    }
  });
}

// 2. 하차 리마인더 (앉은 사람에게)
async function notifyExitReminder(
  deviceToken: string,
  exitStationName: string
) {
  await sendPushNotification(deviceToken, {
    title: '곧 하차하실 시간이에요',
    body: `다음 역은 ${exitStationName}입니다`,
    priority: 'normal',
    data: {
      type: 'EXIT_REMINDER'
    }
  });
}

// 3. 하차 후 감사 메시지
async function notifyThankYou(
  deviceToken: string,
  helpedCount: number,
  pointsEarned: number
) {
  await sendPushNotification(deviceToken, {
    title: '감사합니다! 🎉',
    body: `${helpedCount}명이 당신의 정보로 자리를 찾았어요 (+${pointsEarned} 포인트)`,
    priority: 'normal',
    data: {
      type: 'THANK_YOU',
      pointsEarned: String(pointsEarned)
    }
  });
}

// 4. 배지 획득
async function notifyBadgeEarned(
  deviceToken: string,
  badge: Badge
) {
  await sendPushNotification(deviceToken, {
    title: '새 배지를 획득했어요! 🏆',
    body: `${badge.icon} ${badge.name} 배지를 받았습니다`,
    priority: 'normal',
    data: {
      type: 'BADGE_EARNED',
      badgeId: badge.id
    }
  });
}

// 5. 주간 리포트
async function notifyWeeklyReport(
  deviceToken: string,
  stats: {
    sharingCount: number;
    helpedUsers: number;
    pointsEarned: number;
  }
) {
  await sendPushNotification(deviceToken, {
    title: '이번 주 활동 리포트',
    body: `${stats.sharingCount}회 공유, ${stats.helpedUsers}명 도움, +${stats.pointsEarned}점`,
    priority: 'normal',
    data: {
      type: 'WEEKLY_REPORT'
    }
  });
}
```

### 11.2 로컬 알림 (앱 내)

```typescript
import PushNotification from 'react-native-push-notification';

/**
 * 로컬 알림 설정
 */
PushNotification.configure({
  onNotification: function (notification) {
    console.log('LOCAL NOTIFICATION:', notification);

    // 알림 탭 시 처리
    if (notification.userInteraction) {
      handleNotificationTap(notification.data);
    }
  },
  permissions: {
    alert: true,
    badge: true,
    sound: true,
  },
  popInitialNotification: true,
  requestPermissions: true,
});

/**
 * 로컬 알림 생성 (인터넷 없어도 동작)
 */
function showLocalNotification(config: {
  title: string;
  message: string;
  priority?: 'high' | 'low';
  vibrate?: boolean;
  playSound?: boolean;
}) {
  PushNotification.localNotification({
    channelId: 'seat_alerts',
    title: config.title,
    message: config.message,
    priority: config.priority || 'high',
    vibrate: config.vibrate !== false,
    playSound: config.playSound !== false,
    soundName: 'default',
  });
}

/**
 * 알림 채널 생성 (Android)
 */
PushNotification.createChannel(
  {
    channelId: 'seat_alerts',
    channelName: '좌석 알림',
    channelDescription: '좌석 정보 및 하차 알림',
    playSound: true,
    soundName: 'default',
    importance: 4,  // HIGH
    vibrate: true,
  },
  (created) => console.log(`Channel created: ${created}`)
);
```

### 11.3 알림 설정 (사용자 제어)

```typescript
interface NotificationSettings {
  seatSoonAvailable: boolean;
  exitReminder: boolean;
  badgePoints: boolean;
  weeklyReport: boolean;
}

/**
 * 알림 설정 저장
 */
async function saveNotificationSettings(
  sessionId: string,
  settings: NotificationSettings
) {
  await AsyncStorage.setItem(
    `notification_settings:${sessionId}`,
    JSON.stringify(settings)
  );
}

/**
 * 알림 설정 로드
 */
async function loadNotificationSettings(
  sessionId: string
): Promise<NotificationSettings> {
  const stored = await AsyncStorage.getItem(`notification_settings:${sessionId}`);

  if (stored) {
    return JSON.parse(stored);
  }

  // 기본값
  return {
    seatSoonAvailable: true,
    exitReminder: true,
    badgePoints: false,
    weeklyReport: true,
  };
}

/**
 * 알림 전송 전 설정 체크
 */
async function shouldSendNotification(
  sessionId: string,
  type: keyof NotificationSettings
): Promise<boolean> {
  const settings = await loadNotificationSettings(sessionId);
  return settings[type];
}
```

---

## 12. 엣지 케이스 처리

### 12.1 사용자가 하차역을 지나침

```typescript
/**
 * 역 지나침 감지
 */
async function checkStationPassed(
  seat: SeatInfo,
  currentStation: string
): Promise<boolean> {
  const stations = await getStationsInOrder(seat.lineId);

  const currentIndex = stations.findIndex(s => s.id === currentStation);
  const exitIndex = stations.findIndex(s => s.id === seat.exitStation);

  // 현재 역이 하차역보다 앞에 있으면 지나친 것
  if (currentIndex > exitIndex) {
    // 자동 삭제
    await deleteSeat(seat.sessionId);

    // 알림
    showLocalNotification({
      title: '하차역을 지나쳤어요',
      message: '정보가 자동으로 삭제되었습니다.',
    });

    return true;
  }

  return false;
}
```

### 12.2 호차 이동

```typescript
/**
 * 호차 변경 기능
 */
async function changeCar(
  sessionId: string,
  newCarNumber: number
): Promise<void> {
  const seat = await getSeat(sessionId);

  // 기존 정보 삭제
  await deleteSeat(sessionId);

  // 새 호차에 재등록
  await createSeat({
    ...seat,
    carNumber: newCarNumber,
    sessionId: generateUUID(),  // 새 세션 ID
  });

  showLocalNotification({
    title: '호차가 변경되었습니다',
    message: `${newCarNumber}호차로 이동했어요`,
  });
}
```

### 12.3 GPS 신호 없음 (지하)

```typescript
/**
 * 마지막 위치 + 시간 기반 추정
 */
class LocationEstimator {
  private lastKnownStation: string | null = null;
  private lastUpdateTime: number = 0;

  updateLocation(stationId: string) {
    this.lastKnownStation = stationId;
    this.lastUpdateTime = Date.now();
  }

  async estimateCurrentStation(lineId: string): Promise<string | null> {
    if (!this.lastKnownStation) return null;

    const minutesPassed = (Date.now() - this.lastUpdateTime) / 60000;
    const AVG_STATION_INTERVAL = 2.5;  // 평균 2.5분
    const estimatedStops = Math.floor(minutesPassed / AVG_STATION_INTERVAL);

    if (estimatedStops === 0) {
      return this.lastKnownStation;
    }

    // 다음 역들 가져오기
    const stations = await getStationsInOrder(lineId);
    const currentIndex = stations.findIndex(s => s.id === this.lastKnownStation);

    const estimatedIndex = Math.min(
      currentIndex + estimatedStops,
      stations.length - 1
    );

    return stations[estimatedIndex].id;
  }
}
```

### 12.4 앱 갑자기 종료

```typescript
/**
 * 백그라운드 위치 추적
 */
import BackgroundGeolocation from 'react-native-background-geolocation';

BackgroundGeolocation.ready({
  desiredAccuracy: BackgroundGeolocation.DESIRED_ACCURACY_MEDIUM,
  distanceFilter: 100,  // 100m마다 업데이트
  stopTimeout: 1,
  stopOnTerminate: false,
  startOnBoot: true,
}).then((state) => {
  if (!state.enabled) {
    BackgroundGeolocation.start();
  }
});

BackgroundGeolocation.onLocation((location) => {
  // 백그라운드에서도 위치 업데이트
  updateSeatLocationInBackground(location);
});

/**
 * 앱 종료 시 정리 (iOS App Delegate, Android Service)
 */
async function cleanupOnAppKill() {
  const activeSeat = await getActiveSeat();

  if (activeSeat) {
    // 서버에 "앱 종료" 이벤트 전송
    await api.post('/api/seats/app-killed', {
      sessionId: activeSeat.sessionId
    });

    // 서버는 2시간 후 자동 삭제 (TTL)
  }
}
```

### 12.5 네트워크 끊김

```typescript
/**
 * 오프라인 큐
 */
import NetInfo from '@react-native-community/netinfo';

class OfflineQueue {
  private queue: any[] = [];
  private isOnline: boolean = true;

  constructor() {
    NetInfo.addEventListener(state => {
      this.isOnline = state.isConnected || false;

      if (this.isOnline) {
        this.processQueue();
      }
    });
  }

  async add(operation: () => Promise<any>) {
    if (this.isOnline) {
      try {
        await operation();
      } catch (error) {
        this.queue.push(operation);
      }
    } else {
      this.queue.push(operation);
    }
  }

  async processQueue() {
    while (this.queue.length > 0 && this.isOnline) {
      const operation = this.queue.shift();

      try {
        await operation();
      } catch (error) {
        console.error('Failed to process queued operation:', error);
        this.queue.unshift(operation);  // 다시 큐에 넣기
        break;
      }
    }
  }
}

const offlineQueue = new OfflineQueue();

// 사용 예시
async function updateSeatPosition(sessionId: string, currentStation: string) {
  offlineQueue.add(async () => {
    await api.patch(`/api/seats/${sessionId}`, { currentStation });
  });
}
```

### 12.6 환승

```typescript
/**
 * 환승 감지 (노선 변경)
 */
async function detectTransfer(
  currentSeat: SeatInfo,
  newLineId: string
): Promise<boolean> {
  if (newLineId !== currentSeat.lineId) {
    // 환승 감지
    showDialog({
      title: '환승하셨나요?',
      message: '새로운 좌석 정보를 등록하세요.',
      buttons: [
        {
          text: '아니요',
          onPress: () => {}
        },
        {
          text: '네, 등록할게요',
          onPress: async () => {
            await deleteSeat(currentSeat.sessionId);
            navigateToSeatRegistration();
          }
        }
      ]
    });

    return true;
  }

  return false;
}
```

---

## 13. 성능 최적화

### 13.1 Redis 캐싱 전략

```typescript
/**
 * 좌석 데이터 캐싱
 */
class SeatCacheService {
  // 호차별 좌석 정보 (TTL: 2시간)
  async getSeats(lineId: string, carNumber: number): Promise<SeatInfo[]> {
    const key = `seats:${lineId}:car${carNumber}`;
    const cached = await redis.get(key);

    if (cached) {
      return JSON.parse(cached);
    }

    return [];
  }

  async setSeats(lineId: string, carNumber: number, seats: SeatInfo[]): Promise<void> {
    const key = `seats:${lineId}:car${carNumber}`;
    await redis.setex(key, 7200, JSON.stringify(seats));
  }

  // 특정 좌석 추가
  async addSeat(seat: SeatInfo): Promise<void> {
    const seats = await this.getSeats(seat.lineId, seat.carNumber);
    seats.push(seat);
    await this.setSeats(seat.lineId, seat.carNumber, seats);
  }

  // 특정 좌석 삭제
  async removeSeat(sessionId: string): Promise<void> {
    // 모든 호차 검색 (비효율적이므로 세션-호차 매핑 추가 필요)
    // TODO: session:{sessionId} -> {lineId}:{carNumber} 매핑 추가
  }

  // 만료된 좌석 정리 (Cron Job)
  async cleanupExpiredSeats(): Promise<void> {
    const keys = await redis.keys('seats:*');

    for (const key of keys) {
      const seats = await redis.get(key);
      if (!seats) continue;

      const parsed: SeatInfo[] = JSON.parse(seats);
      const validSeats = parsed.filter(s => s.expiresAt > Date.now());

      if (validSeats.length !== parsed.length) {
        await redis.set(key, JSON.stringify(validSeats));
      }
    }
  }
}
```

### 13.2 데이터베이스 최적화

```sql
-- 인덱스 추가
CREATE INDEX idx_station_line ON stations(line_id);
CREATE INDEX idx_station_coords ON stations(latitude, longitude);
CREATE INDEX idx_session_device ON user_sessions(device_id);
CREATE INDEX idx_analytics_date ON seat_analytics(date, hour);

-- 쿼리 최적화 (N+1 문제 해결)
-- Prisma에서 include 사용
const session = await prisma.userSession.findUnique({
  where: { sessionId },
  include: {
    badges: true  // JOIN으로 한 번에 가져오기
  }
});
```

### 13.3 프론트엔드 최적화

```typescript
// React.memo로 불필요한 리렌더링 방지
const SeatMap = React.memo(({ seats }: { seats: SeatInfo[] }) => {
  return (
    <View>
      {seats.map(seat => (
        <SeatMarker key={seat.sessionId} seat={seat} />
      ))}
    </View>
  );
}, (prevProps, nextProps) => {
  // seats 배열이 동일하면 리렌더링 안함
  return JSON.stringify(prevProps.seats) === JSON.stringify(nextProps.seats);
});

// useMemo로 비용 큰 계산 캐싱
const sortedSeats = useMemo(() => {
  return seats.sort((a, b) => a.stopsUntilExit - b.stopsUntilExit);
}, [seats]);

// useCallback으로 함수 재생성 방지
const handleSeatPress = useCallback((seat: SeatInfo) => {
  navigation.navigate('SeatDetail', { seat });
}, [navigation]);

// FlatList로 긴 리스트 최적화
<FlatList
  data={seats}
  keyExtractor={(item) => item.sessionId}
  renderItem={({ item }) => <SeatItem seat={item} />}
  removeClippedSubviews={true}
  maxToRenderPerBatch={10}
  windowSize={5}
/>
```

### 13.4 배터리 절약

```typescript
/**
 * 위치 추적 간격 조절
 */
class AdaptiveLocationTracking {
  private trackingInterval: number = 30000;  // 기본 30초

  adjustInterval(seat: SeatInfo) {
    // 하차역 가까우면 더 자주 체크
    if (seat.stopsUntilExit <= 1) {
      this.trackingInterval = 10000;  // 10초
    } else if (seat.stopsUntilExit <= 3) {
      this.trackingInterval = 20000;  // 20초
    } else {
      this.trackingInterval = 60000;  // 1분
    }

    this.restartTracking();
  }

  restartTracking() {
    clearInterval(this.intervalId);
    this.intervalId = setInterval(() => {
      this.updateLocation();
    }, this.trackingInterval);
  }
}

/**
 * 배터리 상태에 따라 기능 조절
 */
import { getBatteryLevelAsync } from 'expo-battery';

async function checkBatteryAndAdjust() {
  const batteryLevel = await getBatteryLevelAsync();

  if (batteryLevel < 0.2) {  // 20% 미만
    // 배터리 절약 모드
    disableBackgroundTracking();
    showNotification({
      title: '배터리 절약 모드',
      message: '배터리가 부족하여 백그라운드 추적이 비활성화되었습니다.',
    });
  }
}
```

---

## 14. 테스트 전략

### 14.1 단위 테스트 (Jest)

```typescript
// tests/unit/seat.service.test.ts
import { calculateStops, estimateArrivalMinutes } from '@/services/seat';

describe('SeatService', () => {
  describe('calculateStops', () => {
    it('should calculate stops correctly', async () => {
      const stops = await calculateStops('line-2', 'station-201', 'station-205');
      expect(stops).toBe(4);
    });

    it('should throw error for invalid stations', async () => {
      await expect(
        calculateStops('line-2', 'invalid', 'station-205')
      ).rejects.toThrow('Invalid station');
    });
  });

  describe('estimateArrivalMinutes', () => {
    it('should estimate time correctly', () => {
      expect(estimateArrivalMinutes(4)).toBe(10);  // 4 * 2.5 = 10
      expect(estimateArrivalMinutes(1)).toBe(3);   // 1 * 2.5 = 2.5 -> 3
    });
  });
});

// tests/unit/location.test.ts
import { calculateHaversineDistance } from '@/utils/location';

describe('Location Utils', () => {
  it('should calculate distance correctly', () => {
    // 시청역 - 을지로입구역 거리 (약 600m)
    const distance = calculateHaversineDistance(
      37.5663, 126.9779,  // 시청
      37.5660, 126.9825   // 을지로입구
    );

    expect(distance).toBeGreaterThan(500);
    expect(distance).toBeLessThan(700);
  });
});
```

### 14.2 통합 테스트 (Supertest)

```typescript
// tests/integration/api.test.ts
import request from 'supertest';
import app from '@/app';

describe('Seat API', () => {
  let sessionId: string;

  it('POST /api/seats - should create seat', async () => {
    const response = await request(app)
      .post('/api/seats')
      .send({
        lineId: 'line-2',
        carNumber: 4,
        seatPosition: { zone: 'door', side: 'left' },
        currentStation: 'station-201',
        exitStation: 'station-205'
      })
      .expect(201);

    expect(response.body.success).toBe(true);
    expect(response.body.data.sessionId).toBeDefined();

    sessionId = response.body.data.sessionId;
  });

  it('GET /api/seats/:lineId/:carNumber - should retrieve seats', async () => {
    const response = await request(app)
      .get('/api/seats/line-2/4')
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.data.seats).toBeInstanceOf(Array);
    expect(response.body.data.seats.length).toBeGreaterThan(0);
  });

  it('DELETE /api/seats/:sessionId - should delete seat', async () => {
    const response = await request(app)
      .delete(`/api/seats/${sessionId}`)
      .expect(200);

    expect(response.body.success).toBe(true);
  });
});
```

### 14.3 E2E 테스트 (Detox)

```typescript
// e2e/seatRegistration.test.ts
import { device, element, by, expect as detoxExpect } from 'detox';

describe('Seat Registration Flow', () => {
  beforeAll(async () => {
    await device.launchApp();
  });

  beforeEach(async () => {
    await device.reloadReactNative();
  });

  it('should register seat successfully', async () => {
    // 1. "앉았어요" 버튼 탭
    await element(by.id('seat-button')).tap();

    // 2. 노선 선택
    await element(by.id('line-2')).tap();

    // 3. 호차 선택
    await element(by.id('car-4')).tap();

    // 4. 좌석 위치 선택
    await element(by.id('zone-door')).tap();
    await element(by.id('side-left')).tap();
    await element(by.text('다음')).tap();

    // 5. 하차역 선택
    await element(by.text('강남')).tap();

    // 6. 등록 확인
    await element(by.id('submit')).tap();

    // 7. 성공 메시지 확인
    await detoxExpect(element(by.text('등록 완료!'))).toBeVisible();
  });

  it('should view seat map', async () => {
    // "서있어요" 버튼 탭
    await element(by.id('standing-button')).tap();

    // 좌석 맵 보이는지 확인
    await detoxExpect(element(by.id('seat-map'))).toBeVisible();

    // 좌석 탭
    await element(by.id('seat-0')).tap();

    // 상세 정보 모달 확인
    await detoxExpect(element(by.text('좌석 상세 정보'))).toBeVisible();
  });
});
```

### 14.4 실제 환경 테스트

**베타 테스터 모집:**
```
📋 베타 테스터 모집 (20명)

조건:
- 지하철 출퇴근 빈도: 주 5회 이상
- 테스트 기간: 2주
- 피드백 제출 필수

테스트 항목:
✅ 좌석 등록 및 조회 기능
✅ 실시간 업데이트 정확도
✅ GPS 위치 감지 정확도
✅ 배터리 소모량
✅ 네트워크 불안정 상황
✅ UI/UX 사용성
✅ 버그 리포트

보상:
- 정식 출시 후 프리미엄 1개월 무료
- 베타 테스터 전용 배지
```

**테스트 체크리스트:**
```typescript
const testChecklist = [
  '다양한 노선 테스트 (1,2,3,4호선 등)',
  '다양한 시간대 (출퇴근, 평시, 주말)',
  '환승역에서의 동작',
  '순환선 (2호선) 테스트',
  '지하 구간 GPS 끊김 상황',
  '앱 백그라운드 → 포그라운드 전환',
  '배터리 20% 이하 상황',
  '네트워크 끊김 → 재연결',
  '여러 사용자 동시 접속 (혼잡 시간)',
];
```

---

## 15. 배포 계획

### 15.1 개발 환경 분리

```typescript
// .env.development
API_URL=http://localhost:3000
WS_URL=ws://localhost:3000
REDIS_URL=redis://localhost:6379
DB_URL=postgresql://localhost:5432/subway_dev

// .env.staging
API_URL=https://staging-api.subway-seat.app
WS_URL=wss://staging-api.subway-seat.app
REDIS_URL=redis://staging-redis:6379
DB_URL=postgresql://staging-db:5432/subway_staging

// .env.production
API_URL=https://api.subway-seat.app
WS_URL=wss://api.subway-seat.app
REDIS_URL=redis://prod-redis:6379
DB_URL=postgresql://prod-db:5432/subway_prod
```

### 15.2 CI/CD (GitHub Actions)

```yaml
# .github/workflows/ci.yml
name: CI/CD

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18

      - name: Install dependencies
        run: npm ci

      - name: Run tests
        run: npm test

      - name: Lint
        run: npm run lint

  deploy-backend:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v3

      - name: Deploy to production
        run: |
          # AWS EC2 또는 Cloud Run에 배포
          # TODO: 배포 스크립트 추가

  deploy-mobile:
    needs: test
    runs-on: macos-latest
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v3

      - name: Install dependencies
        run: npm ci

      - name: Build iOS
        run: |
          cd ios
          pod install
          fastlane beta

      - name: Build Android
        run: |
          cd android
          fastlane beta
```

### 15.3 앱스토어 출시

**iOS (App Store Connect):**
```
1. Apple Developer 계정 등록
2. 앱 ID 생성
3. Provisioning Profile 설정
4. Xcode에서 Archive 빌드
5. TestFlight 베타 테스트 (2주)
6. App Store 제출
   - 스크린샷 (6.5", 5.5")
   - 앱 설명
   - 키워드
   - 개인정보 처리방침 URL
   - 심사 노트
7. 심사 대기 (1-3일)
8. 출시!
```

**Android (Google Play Console):**
```
1. Google Play Developer 계정 등록 ($25)
2. 앱 생성
3. AAB 파일 업로드
4. 내부 테스트 (베타 테스터)
5. 프로덕션 트랙 출시
   - 스크린샷
   - 앱 설명
   - 개인정보 처리방침
   - 콘텐츠 등급
6. 심사 대기 (1-3일)
7. 출시!
```

### 15.4 모니터링

```typescript
// Sentry 에러 추적
import * as Sentry from '@sentry/react-native';

Sentry.init({
  dsn: 'https://your-dsn@sentry.io/project',
  environment: process.env.NODE_ENV,
  tracesSampleRate: 1.0,
});

// 커스텀 에러 로깅
Sentry.captureException(new Error('Seat registration failed'), {
  extra: {
    lineId: 'line-2',
    carNumber: 4,
  },
});

// 성능 모니터링
const transaction = Sentry.startTransaction({
  name: 'seat_registration',
});

// ... 코드 실행

transaction.finish();
```

---

## 16. 부록

### 16.1 프로젝트 구조

```
subway-seat-app/
├── mobile/                   # React Native 앱
│   ├── src/
│   │   ├── components/       # UI 컴포넌트
│   │   │   ├── SeatMap.tsx
│   │   │   ├── SeatMarker.tsx
│   │   │   └── ...
│   │   ├── screens/          # 화면
│   │   │   ├── HomeScreen.tsx
│   │   │   ├── SeatRegistrationScreen.tsx
│   │   │   ├── StatsScreen.tsx
│   │   │   └── SettingsScreen.tsx
│   │   ├── services/         # 비즈니스 로직
│   │   │   ├── api.ts
│   │   │   ├── realtime.ts
│   │   │   ├── location.ts
│   │   │   └── notification.ts
│   │   ├── store/            # Redux 스토어
│   │   │   ├── slices/
│   │   │   └── store.ts
│   │   ├── utils/
│   │   └── types/
│   ├── ios/
│   ├── android/
│   └── package.json
│
├── backend/                  # Node.js 백엔드
│   ├── src/
│   │   ├── routes/           # API 라우트
│   │   │   ├── seats.ts
│   │   │   ├── users.ts
│   │   │   └── lines.ts
│   │   ├── services/         # 비즈니스 로직
│   │   │   ├── seatService.ts
│   │   │   ├── pointService.ts
│   │   │   └── badgeService.ts
│   │   ├── models/           # DB 모델 (Prisma)
│   │   ├── websocket/        # Socket.io
│   │   ├── utils/
│   │   └── app.ts
│   ├── prisma/
│   │   └── schema.prisma
│   ├── tests/
│   └── package.json
│
└── docs/
    ├── SPECIFICATION.md      # 이 문서
    ├── API.md
    └── DEPLOYMENT.md
```

### 16.2 환경 변수

**백엔드 (.env):**
```bash
NODE_ENV=production
PORT=3000

# Database
DATABASE_URL=postgresql://user:pass@host:5432/subway_prod

# Redis
REDIS_URL=redis://host:6379

# Firebase
FIREBASE_PROJECT_ID=subway-seat-app
FIREBASE_CLIENT_EMAIL=...
FIREBASE_PRIVATE_KEY=...

# Sentry
SENTRY_DSN=https://...@sentry.io/...

# JWT (선택적)
JWT_SECRET=your-secret-key
```

**모바일 (.env):**
```bash
API_URL=https://api.subway-seat.app
WS_URL=wss://api.subway-seat.app
SENTRY_DSN=https://...@sentry.io/...
```

### 16.3 참고 자료

**오픈 데이터:**
- 서울교통공사 Open API: https://www.seoulmetro.co.kr/
- 공공데이터포털: https://www.data.go.kr/

**기술 문서:**
- React Native: https://reactnative.dev/
- Socket.io: https://socket.io/
- Prisma: https://www.prisma.io/
- Redis: https://redis.io/

**디자인 참고:**
- Material Design: https://m3.material.io/
- iOS Human Interface Guidelines: https://developer.apple.com/design/

---

## 📞 연락처

프로젝트 관련 문의:
- Email: [your-email]
- GitHub: [repository-url]

---

**이 문서는 LLM(바이브코딩)이 정확히 이해하고 구현할 수 있도록 최대한 상세하게 작성되었습니다.**

**구현 시작 전 체크리스트:**
- [ ] 기술 스택 결정 완료
- [ ] 개발 환경 셋업
- [ ] 데이터베이스 스키마 생성
- [ ] API 명세 검토
- [ ] UI 디자인 확정
- [ ] 테스트 계획 수립
- [ ] 배포 전략 확정

**Good luck! 🚀**
