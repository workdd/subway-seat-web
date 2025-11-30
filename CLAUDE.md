# CLAUDE.md - Subway Seat Web Project

이 프로젝트는 지하철 좌석 공유 서비스 MVP입니다.

## 프로젝트 구조

```
subway-seat-web/
├── app/                    # Next.js App Router
│   ├── api/               # API Routes
│   │   ├── seats/         # 좌석 CRUD
│   │   └── realtime/      # 실시간 도착정보
│   └── page.tsx           # 메인 페이지
├── components/            # React 컴포넌트
├── lib/                   # 유틸리티, 타입, API
├── store/                 # Zustand 상태 관리
└── public/                # 정적 파일
```

## 주요 기술 스택

- **Frontend**: Next.js 14 (App Router), React, TypeScript, Tailwind CSS
- **State**: Zustand (localStorage 연동)
- **Backend**: Next.js API Routes
- **Database**: Upstash Redis (Serverless) - 필수!
- **Deploy**: Vercel

## 중요 규칙

### 1. Git 커밋 규칙
**모든 기능 변경 후 반드시 Git 커밋을 생성해야 합니다!**

- 기능 추가/수정이 완료되면 즉시 커밋
- 커밋 메시지는 한글로 작성 가능
- 형식: `feat:`, `fix:`, `refactor:`, `style:`, `docs:` 접두사 사용

```bash
# 예시
git add .
git commit -m "feat: 실시간 폴링 기능 추가"
```

### 2. Upstash Redis 필수
Vercel Serverless 환경에서는 인메모리 스토리지가 인스턴스 간 공유되지 않습니다.
반드시 Upstash Redis를 설정해야 유저 간 데이터 동기화가 됩니다.

환경변수 필요:
```
UPSTASH_REDIS_REST_URL=https://xxx.upstash.io
UPSTASH_REDIS_REST_TOKEN=AXxx...
```

### 3. 배포
Vercel에 자동 배포됩니다. 커밋 후 푸시하면 자동 빌드/배포.

```bash
git push origin main
```

## API 엔드포인트

- `GET /api/seats` - 좌석 목록 조회
- `POST /api/seats` - 좌석 등록
- `DELETE /api/seats/[id]` - 좌석 삭제
- `GET /api/realtime/arrivals` - 실시간 도착정보

## 개발 명령어

```bash
cd subway-seat-web
npm run dev      # 개발 서버 (localhost:3000)
npm run build    # 프로덕션 빌드
npm run lint     # ESLint 검사
```

## 환경변수

`.env.local` 파일에 다음 설정 필요:
```
SEOUL_METRO_API_KEY=xxx          # 서울 지하철 실시간 API
UPSTASH_REDIS_REST_URL=xxx       # Upstash Redis URL
UPSTASH_REDIS_REST_TOKEN=xxx     # Upstash Redis Token
```
