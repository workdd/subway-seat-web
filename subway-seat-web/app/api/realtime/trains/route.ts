// app/api/realtime/trains/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getRealtimeTrainPositions, getDirectionFromUpdnLine, getTrainStatusText } from '@/lib/seoulMetroApi';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const lineId = searchParams.get('lineId') || 'line-2';

  const apiKey = process.env.SEOUL_METRO_API_KEY;

  if (!apiKey) {
    // API 키가 없으면 더미 데이터 반환 (개발용)
    return NextResponse.json({
      success: true,
      data: {
        trains: getDummyTrains(lineId),
        updatedAt: Date.now(),
        isDummy: true,
      },
    });
  }

  try {
    const trains = await getRealtimeTrainPositions(apiKey, lineId);

    const formattedTrains = trains.map(train => ({
      trainNo: train.trainNo,
      currentStation: train.statnNm,
      destinationStation: train.statnTnm,
      direction: getDirectionFromUpdnLine(train.updnLine, lineId),
      status: getTrainStatusText(train.trainSttus),
      isExpress: train.directAt === '1',
      isLastTrain: train.lstcarAt === '1',
      updatedAt: train.recptnDt,
    }));

    return NextResponse.json({
      success: true,
      data: {
        trains: formattedTrains,
        updatedAt: Date.now(),
        isDummy: false,
      },
    });
  } catch (error) {
    console.error('Realtime trains API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch train data' },
      { status: 500 }
    );
  }
}

// 개발용 더미 데이터
function getDummyTrains(lineId: string) {
  const stations2Line = [
    '시청', '을지로입구', '을지로3가', '을지로4가', '동대문역사문화공원',
    '신당', '상왕십리', '왕십리', '한양대', '뚝섬', '성수', '건대입구',
    '구의', '강변', '잠실나루', '잠실', '잠실새내', '종합운동장', '삼성',
    '선릉', '역삼', '강남', '교대', '서초', '방배', '사당', '낙성대',
    '서울대입구', '봉천', '신림', '신대방', '구로디지털단지', '대림',
    '신도림', '문래', '영등포구청', '당산', '합정', '홍대입구', '신촌',
    '이대', '아현', '충정로'
  ];

  // 현재 운행 중인 열차 시뮬레이션
  const trains = [];
  const now = new Date();

  // 내선 열차 5대
  for (let i = 0; i < 5; i++) {
    const stationIndex = (i * 8 + Math.floor(now.getMinutes() / 2)) % stations2Line.length;
    trains.push({
      trainNo: `21${90 + i}`,
      currentStation: stations2Line[stationIndex],
      destinationStation: '성수종착',
      direction: 'inner' as const,
      status: ['진입', '도착', '출발'][Math.floor(Math.random() * 3)],
      isExpress: false,
      isLastTrain: false,
      updatedAt: now.toISOString(),
    });
  }

  // 외선 열차 5대
  for (let i = 0; i < 5; i++) {
    const stationIndex = (stations2Line.length - 1 - (i * 8 + Math.floor(now.getMinutes() / 2))) % stations2Line.length;
    trains.push({
      trainNo: `22${90 + i}`,
      currentStation: stations2Line[Math.abs(stationIndex)],
      destinationStation: '신도림종착',
      direction: 'outer' as const,
      status: ['진입', '도착', '출발'][Math.floor(Math.random() * 3)],
      isExpress: false,
      isLastTrain: false,
      updatedAt: now.toISOString(),
    });
  }

  return trains;
}
