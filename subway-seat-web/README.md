# 🚇 지하철 좌석 찾기 (Subway Seat Finder)

실시간 지하철 좌석 정보 공유 서비스

## 📋 프로젝트 개요

지하철에서 좌석 정보를 실시간으로 공유하는 웹 애플리케이션입니다. 앉아있는 사람이 하차 예정역을 등록하면, 서 있는 사람들이 언제 어떤 좌석이 비는지 확인할 수 있습니다.

## 🛠️ 기술 스택

- **프레임워크**: Next.js 14 (App Router)
- **언어**: TypeScript
- **스타일링**: Tailwind CSS
- **상태관리**: Zustand
- **데이터베이스**: Upstash Redis (서버리스)
- **배포**: Vercel

## 🚀 시작하기

### 1. 의존성 설치

```bash
npm install
```

### 2. Upstash Redis 설정

1. [Upstash](https://upstash.com/)에서 무료 계정 생성
2. 새 Redis 데이터베이스 생성
3. REST URL과 Token 복사

### 3. 환경 변수 설정

`.env.local` 파일 생성:

```bash
cp env.example .env.local
```

`.env.local` 파일 편집:

```env
UPSTASH_REDIS_REST_URL=https://your-redis-url.upstash.io
UPSTASH_REDIS_REST_TOKEN=your-token-here
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 4. 개발 서버 실행

```bash
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000) 접속

## 📱 사용 방법

### 앉아있는 사람

1. **"앉았어요"** 버튼 클릭
2. 노선 선택 (현재 2호선만 지원)
3. 호차 선택 (1-10호차)
4. 좌석 위치 선택:
   - 위치: 문 근처 / 중간 / 끝
   - 방향: 왼쪽 / 오른쪽
5. 현재 역과 하차 예정역 선택
6. 등록 완료!

### 서 있는 사람

1. 메인 페이지에서 호차 선택
2. 좌석 맵에서 색상으로 하차 시점 확인:
   - 🟢 **녹색**: 다음 역 하차 (1-2분 후)
   - 🟡 **노란색**: 2-3정거장 후 하차 (3-5분 후)
   - 🔵 **파란색**: 4정거장 이상 (5분+ 후)
   - ⚪ **회색**: 정보 없음
3. 좌석에 마우스를 올려 상세 정보 확인
4. 10초마다 자동 업데이트

## 🏗️ 프로젝트 구조

```
subway-seat-web/
├── app/
│   ├── api/              # API Routes
│   │   ├── lines/        # 노선 정보
│   │   └── seats/        # 좌석 CRUD
│   ├── register/         # 좌석 등록 페이지
│   ├── layout.tsx        # 루트 레이아웃
│   └── page.tsx          # 메인 페이지
├── components/
│   ├── SeatMap.tsx       # 좌석 맵
│   └── SeatMarker.tsx    # 좌석 마커
├── lib/
│   ├── types.ts          # TypeScript 타입
│   ├── subwayData.ts     # 지하철 데이터
│   └── redis.ts          # Redis 클라이언트
└── store/
    └── seatStore.ts      # Zustand 스토어
```

## 🎯 주요 기능

- ✅ 실시간 좌석 정보 공유
- ✅ 색상 코딩으로 직관적인 하차 시점 표시
- ✅ 자동 새로고침 (10초마다)
- ✅ 만료된 정보 자동 삭제 (2시간 TTL)
- ✅ 로컬 스토리지 세션 관리
- ✅ 모바일 반응형 디자인

## 🔧 개발 명령어

```bash
# 개발 서버 실행
npm run dev

# 프로덕션 빌드
npm run build

# 프로덕션 서버 실행
npm start

# 린트 검사
npm run lint
```

## 📦 배포 (Vercel)

1. GitHub에 코드 푸시
2. [Vercel](https://vercel.com)에서 프로젝트 import
3. 환경 변수 설정:
   - `UPSTASH_REDIS_REST_URL`
   - `UPSTASH_REDIS_REST_TOKEN`
4. Deploy!

## 🎨 MVP 범위

현재 버전은 **서울 지하철 2호선**만 지원합니다 (43개 역).

### 지원 역 목록

시청, 을지로입구, 을지로3가, 을지로4가, 동대문역사문화공원, 신당, 상왕십리, 왕십리, 한양대, 뚝섬, 성수, 건대입구, 구의, 강변, 잠실나루, 잠실, 잠실새내, 종합운동장, 삼성, 선릉, 역삼, 강남, 교대, 서초, 방배, 사당, 낙성대, 서울대입구, 봉천, 신림, 신대방, 구로디지털단지, 대림, 신도림, 문래, 영등포구청, 당산, 합정, 홍대입구, 신촌, 이대, 아현, 충정로

## 🚀 향후 계획 (V2)

- [ ] WebSocket 추가 (진짜 실시간 업데이트)
- [ ] 자동 위치 감지 (Geolocation API)
- [ ] 다른 노선 추가 (1호선, 3호선, 4호선 등)
- [ ] 게임화 요소 (포인트, 배지)
- [ ] PWA 푸시 알림
- [ ] 모바일 앱 전환 (React Native)

## 📄 라이선스

MIT

## 👨‍💻 개발자

바이브코딩으로 제작됨 🚀

---

**문제가 있나요?** 이슈를 등록해주세요!
