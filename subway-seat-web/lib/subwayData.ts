// lib/subwayData.ts
import { SubwayLine, Direction } from './types';

// 서울 지하철 노선 데이터
export const SUBWAY_LINES: SubwayLine[] = [
  // 1호선 (소요산 ~ 인천/신창 방면 - 주요 구간만)
  {
    id: 'line-1',
    name: '1호선',
    color: '#0052A4',
    isCircular: false,
    upTerminal: '소요산',
    downTerminal: '인천/신창',
    stations: [
      { id: 'station-101', name: '서울역', order: 1, coordinates: { lat: 37.5547, lng: 126.9707 } },
      { id: 'station-102', name: '시청', order: 2, coordinates: { lat: 37.5657, lng: 126.9770 } },
      { id: 'station-103', name: '종각', order: 3, coordinates: { lat: 37.5702, lng: 126.9830 } },
      { id: 'station-104', name: '종로3가', order: 4, coordinates: { lat: 37.5713, lng: 126.9920 } },
      { id: 'station-105', name: '종로5가', order: 5, coordinates: { lat: 37.5705, lng: 126.9997 } },
      { id: 'station-106', name: '동대문', order: 6, coordinates: { lat: 37.5712, lng: 127.0094 } },
      { id: 'station-107', name: '동묘앞', order: 7, coordinates: { lat: 37.5722, lng: 127.0166 } },
      { id: 'station-108', name: '신설동', order: 8, coordinates: { lat: 37.5747, lng: 127.0248 } },
      { id: 'station-109', name: '제기동', order: 9, coordinates: { lat: 37.5785, lng: 127.0347 } },
      { id: 'station-110', name: '청량리', order: 10, coordinates: { lat: 37.5807, lng: 127.0470 } },
      { id: 'station-111', name: '회기', order: 11, coordinates: { lat: 37.5896, lng: 127.0579 } },
      { id: 'station-112', name: '외대앞', order: 12, coordinates: { lat: 37.5976, lng: 127.0643 } },
      { id: 'station-113', name: '신이문', order: 13, coordinates: { lat: 37.5966, lng: 127.0756 } },
      { id: 'station-114', name: '석계', order: 14, coordinates: { lat: 37.6022, lng: 127.0669 } },
      { id: 'station-115', name: '광운대', order: 15, coordinates: { lat: 37.6207, lng: 127.0588 } },
      { id: 'station-116', name: '월계', order: 16, coordinates: { lat: 37.6286, lng: 127.0579 } },
      { id: 'station-117', name: '녹천', order: 17, coordinates: { lat: 37.6429, lng: 127.0546 } },
      { id: 'station-118', name: '창동', order: 18, coordinates: { lat: 37.6535, lng: 127.0472 } },
      { id: 'station-119', name: '방학', order: 19, coordinates: { lat: 37.6595, lng: 127.0433 } },
      { id: 'station-120', name: '도봉', order: 20, coordinates: { lat: 37.6658, lng: 127.0435 } },
      { id: 'station-121', name: '도봉산', order: 21, coordinates: { lat: 37.6889, lng: 127.0448 } },
      { id: 'station-122', name: '망월사', order: 22, coordinates: { lat: 37.6978, lng: 127.0442 } },
      { id: 'station-123', name: '회룡', order: 23, coordinates: { lat: 37.7137, lng: 127.0472 } },
      { id: 'station-124', name: '의정부', order: 24, coordinates: { lat: 37.7385, lng: 127.0458 } },
    ],
  },
  // 2호선 (순환선)
  {
    id: 'line-2',
    name: '2호선',
    color: '#00A84D',
    isCircular: true,
    stations: [
      { id: 'station-201', name: '시청', order: 1, coordinates: { lat: 37.5657, lng: 126.9769 } },
      { id: 'station-202', name: '을지로입구', order: 2, coordinates: { lat: 37.5660, lng: 126.9824 } },
      { id: 'station-203', name: '을지로3가', order: 3, coordinates: { lat: 37.5663, lng: 126.9920 } },
      { id: 'station-204', name: '을지로4가', order: 4, coordinates: { lat: 37.5670, lng: 126.9981 } },
      { id: 'station-205', name: '동대문역사문화공원', order: 5, coordinates: { lat: 37.5653, lng: 127.0093 } },
      { id: 'station-206', name: '신당', order: 6, coordinates: { lat: 37.5659, lng: 127.0175 } },
      { id: 'station-207', name: '상왕십리', order: 7, coordinates: { lat: 37.5647, lng: 127.0297 } },
      { id: 'station-208', name: '왕십리', order: 8, coordinates: { lat: 37.5614, lng: 127.0378 } },
      { id: 'station-209', name: '한양대', order: 9, coordinates: { lat: 37.5556, lng: 127.0443 } },
      { id: 'station-210', name: '뚝섬', order: 10, coordinates: { lat: 37.5474, lng: 127.0473 } },
      { id: 'station-211', name: '성수', order: 11, coordinates: { lat: 37.5446, lng: 127.0558 } },
      { id: 'station-212', name: '건대입구', order: 12, coordinates: { lat: 37.5403, lng: 127.0694 } },
      { id: 'station-213', name: '구의', order: 13, coordinates: { lat: 37.5355, lng: 127.0863 } },
      { id: 'station-214', name: '강변', order: 14, coordinates: { lat: 37.5351, lng: 127.0945 } },
      { id: 'station-215', name: '잠실나루', order: 15, coordinates: { lat: 37.5212, lng: 127.0958 } },
      { id: 'station-216', name: '잠실', order: 16, coordinates: { lat: 37.5133, lng: 127.1001 } },
      { id: 'station-217', name: '잠실새내', order: 17, coordinates: { lat: 37.5117, lng: 127.0864 } },
      { id: 'station-218', name: '종합운동장', order: 18, coordinates: { lat: 37.5109, lng: 127.0737 } },
      { id: 'station-219', name: '삼성', order: 19, coordinates: { lat: 37.5088, lng: 127.0632 } },
      { id: 'station-220', name: '선릉', order: 20, coordinates: { lat: 37.5046, lng: 127.0492 } },
      { id: 'station-221', name: '역삼', order: 21, coordinates: { lat: 37.5007, lng: 127.0367 } },
      { id: 'station-222', name: '강남', order: 22, coordinates: { lat: 37.4979, lng: 127.0276 } },
      { id: 'station-223', name: '교대', order: 23, coordinates: { lat: 37.4934, lng: 127.0146 } },
      { id: 'station-224', name: '서초', order: 24, coordinates: { lat: 37.4917, lng: 127.0078 } },
      { id: 'station-225', name: '방배', order: 25, coordinates: { lat: 37.4813, lng: 126.9976 } },
      { id: 'station-226', name: '사당', order: 26, coordinates: { lat: 37.4766, lng: 126.9816 } },
      { id: 'station-227', name: '낙성대', order: 27, coordinates: { lat: 37.4767, lng: 126.9636 } },
      { id: 'station-228', name: '서울대입구', order: 28, coordinates: { lat: 37.4812, lng: 126.9527 } },
      { id: 'station-229', name: '봉천', order: 29, coordinates: { lat: 37.4828, lng: 126.9417 } },
      { id: 'station-230', name: '신림', order: 30, coordinates: { lat: 37.4842, lng: 126.9296 } },
      { id: 'station-231', name: '신대방', order: 31, coordinates: { lat: 37.4877, lng: 126.9133 } },
      { id: 'station-232', name: '구로디지털단지', order: 32, coordinates: { lat: 37.4852, lng: 126.9015 } },
      { id: 'station-233', name: '대림', order: 33, coordinates: { lat: 37.4927, lng: 126.8968 } },
      { id: 'station-234', name: '신도림', order: 34, coordinates: { lat: 37.5088, lng: 126.8912 } },
      { id: 'station-235', name: '문래', order: 35, coordinates: { lat: 37.5177, lng: 126.8954 } },
      { id: 'station-236', name: '영등포구청', order: 36, coordinates: { lat: 37.5247, lng: 126.8962 } },
      { id: 'station-237', name: '당산', order: 37, coordinates: { lat: 37.5350, lng: 126.9026 } },
      { id: 'station-238', name: '합정', order: 38, coordinates: { lat: 37.5495, lng: 126.9139 } },
      { id: 'station-239', name: '홍대입구', order: 39, coordinates: { lat: 37.5571, lng: 126.9239 } },
      { id: 'station-240', name: '신촌', order: 40, coordinates: { lat: 37.5552, lng: 126.9367 } },
      { id: 'station-241', name: '이대', order: 41, coordinates: { lat: 37.5568, lng: 126.9459 } },
      { id: 'station-242', name: '아현', order: 42, coordinates: { lat: 37.5573, lng: 126.9565 } },
      { id: 'station-243', name: '충정로', order: 43, coordinates: { lat: 37.5600, lng: 126.9636 } },
    ]
  },
  // 공항철도 (서울역 ~ 인천공항)
  {
    id: 'line-arex',
    name: '공항철도',
    color: '#0090D2',
    isCircular: false,
    upTerminal: '서울역',
    downTerminal: '인천공항',
    stations: [
      { id: 'station-arex-01', name: '서울역', order: 1, coordinates: { lat: 37.5547, lng: 126.9707 } },
      { id: 'station-arex-02', name: '공덕', order: 2, coordinates: { lat: 37.5440, lng: 126.9516 } },
      { id: 'station-arex-03', name: '홍대입구', order: 3, coordinates: { lat: 37.5571, lng: 126.9239 } },
      { id: 'station-arex-04', name: '디지털미디어시티', order: 4, coordinates: { lat: 37.5770, lng: 126.8996 } },
      { id: 'station-arex-05', name: '김포공항', order: 5, coordinates: { lat: 37.5625, lng: 126.8010 } },
      { id: 'station-arex-06', name: '계양', order: 6, coordinates: { lat: 37.5372, lng: 126.7411 } },
      { id: 'station-arex-07', name: '검암', order: 7, coordinates: { lat: 37.5479, lng: 126.6830 } },
      { id: 'station-arex-08', name: '청라국제도시', order: 8, coordinates: { lat: 37.5351, lng: 126.6506 } },
      { id: 'station-arex-09', name: '영종', order: 9, coordinates: { lat: 37.4959, lng: 126.5285 } },
      { id: 'station-arex-10', name: '운서', order: 10, coordinates: { lat: 37.4929, lng: 126.4934 } },
      { id: 'station-arex-11', name: '공항화물청사', order: 11, coordinates: { lat: 37.4691, lng: 126.4599 } },
      { id: 'station-arex-12', name: '인천공항1터미널', order: 12, coordinates: { lat: 37.4492, lng: 126.4503 } },
      { id: 'station-arex-13', name: '인천공항2터미널', order: 13, coordinates: { lat: 37.4673, lng: 126.4429 } },
    ]
  },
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
  exitStationId: string,
  direction: Direction = 'inner'
): number {
  const line = getLine(lineId);
  if (!line) return 0;

  const currentIndex = line.stations.findIndex(s => s.id === currentStationId);
  const exitIndex = line.stations.findIndex(s => s.id === exitStationId);

  if (currentIndex === -1 || exitIndex === -1) return 0;

  // 일반 노선 (1호선, 공항철도 등): 단순 차이 계산
  // up/down 방향은 일반 노선에서 사용되므로 여기서 처리
  if (!line.isCircular) {
    return Math.abs(exitIndex - currentIndex);
  }

  // 순환선 (2호선): 방향에 따라 계산
  const totalStations = line.stations.length;

  if (direction === 'inner') {
    // 내선 (시계방향): order 증가 방향
    if (exitIndex >= currentIndex) {
      return exitIndex - currentIndex;
    } else {
      // 순환: 시청 → 충정로 → 시청
      return totalStations - currentIndex + exitIndex;
    }
  } else {
    // 외선 (반시계방향): order 감소 방향
    if (exitIndex <= currentIndex) {
      return currentIndex - exitIndex;
    } else {
      // 순환
      return currentIndex + (totalStations - exitIndex);
    }
  }
}

// 방향 자동 추천 (더 빠른 방향)
export function getRecommendedDirection(
  lineId: string,
  currentStationId: string,
  exitStationId: string
): 'inner' | 'outer' {
  const innerStops = calculateStops(lineId, currentStationId, exitStationId, 'inner');
  const outerStops = calculateStops(lineId, currentStationId, exitStationId, 'outer');
  return innerStops <= outerStops ? 'inner' : 'outer';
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
