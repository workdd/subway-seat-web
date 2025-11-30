// app/api/realtime/arrivals/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getRealtimeArrivals } from '@/lib/seoulMetroApi';

// subwayId로 노선명 가져오기
function getLineName(subwayId: string): string {
  const lineNames: Record<string, string> = {
    '1001': '1호선',
    '1002': '2호선',
    '1003': '3호선',
    '1004': '4호선',
    '1005': '5호선',
    '1006': '6호선',
    '1007': '7호선',
    '1008': '8호선',
    '1063': '공항철도',
    '1065': '공항철도', // 서울시 API에서 실제로 사용하는 코드
    '1077': '신분당선',
  };
  return lineNames[subwayId] || `${subwayId}호선`;
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const stationName = searchParams.get('station');

  if (!stationName) {
    return NextResponse.json(
      { error: 'Station name is required' },
      { status: 400 }
    );
  }

  const apiKey = process.env.SEOUL_METRO_API_KEY;

  if (!apiKey) {
    // API 키가 없으면 더미 데이터 반환 (개발용)
    return NextResponse.json({
      success: true,
      data: {
        arrivals: getDummyArrivals(stationName),
        updatedAt: Date.now(),
        isDummy: true,
      },
    });
  }

  try {
    const arrivals = await getRealtimeArrivals(apiKey, stationName);

    // subwayId를 lineId로 변환하는 맵
    const subwayIdToLineId: Record<string, string> = {
      '1001': 'line-1',
      '1002': 'line-2',
      '1003': 'line-3',
      '1004': 'line-4',
      '1005': 'line-5',
      '1006': 'line-6',
      '1007': 'line-7',
      '1008': 'line-8',
      '1063': 'line-arex', // 공항철도
      '1065': 'line-arex', // 공항철도 (서울시 API에서 실제로 사용하는 코드)
      '1077': 'line-sinbundang', // 신분당선
    };

    const formattedArrivals = arrivals.map(arrival => ({
      stationName: arrival.statnNm,
      destination: arrival.bstatnNm,
      direction: arrival.trainLineNm,
      updnLine: arrival.updnLine, // 상행/하행/내선/외선
      message: arrival.arvlMsg2,
      detailMessage: arrival.arvlMsg3,
      arrivalSeconds: parseInt(arrival.barvlDt) || 0,
      trainNo: arrival.btrainNo,
      subwayId: arrival.subwayId, // 노선 ID (1002 = 2호선)
      lineId: subwayIdToLineId[arrival.subwayId] || 'line-2',
      lineName: getLineName(arrival.subwayId),
      updatedAt: arrival.recptnDt,
    }));

    // 도착 시간순으로 정렬
    formattedArrivals.sort((a, b) => a.arrivalSeconds - b.arrivalSeconds);

    return NextResponse.json({
      success: true,
      data: {
        arrivals: formattedArrivals,
        updatedAt: Date.now(),
        isDummy: false,
      },
    });
  } catch (error) {
    console.error('Realtime arrivals API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch arrival data' },
      { status: 500 }
    );
  }
}

// 개발용 더미 데이터
function getDummyArrivals(stationName: string) {
  // 메시지와 상세 메시지 조합
  const messageOptions = [
    { message: '곧 도착', detail: '도착' },
    { message: '[1]번째 전역', detail: '을지로3가 출발' },
    { message: '[2]번째 전역', detail: '신당 출발' },
    { message: '[3]번째 전역', detail: '상왕십리 출발' },
  ];

  const msg1 = messageOptions[Math.floor(Math.random() * messageOptions.length)];
  const msg2 = messageOptions[Math.floor(Math.random() * messageOptions.length)];

  return [
    {
      stationName,
      destination: '성수',
      direction: '내선순환',
      updnLine: '내선',
      message: msg1.message,
      detailMessage: msg1.detail,
      arrivalSeconds: Math.floor(Math.random() * 300),
      trainNo: '2191',
      subwayId: '1002',
      lineId: 'line-2',
      lineName: '2호선',
      updatedAt: new Date().toISOString(),
    },
    {
      stationName,
      destination: '신도림',
      direction: '외선순환',
      updnLine: '외선',
      message: msg2.message,
      detailMessage: msg2.detail,
      arrivalSeconds: Math.floor(Math.random() * 300),
      trainNo: '2292',
      subwayId: '1002',
      lineId: 'line-2',
      lineName: '2호선',
      updatedAt: new Date().toISOString(),
    },
  ];
}
