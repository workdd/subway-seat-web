// app/api/seats/[id]/location/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getSeatsByCarKey, setSeatsByCarKey } from '@/lib/redis';
import {
  getStation,
  calculateStops,
  estimateMinutes,
  getUrgency,
} from '@/lib/subwayData';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: sessionId } = await params;
    const body = await request.json();
    const { currentStation } = body;

    if (!currentStation) {
      return NextResponse.json(
        { error: 'Missing currentStation' },
        { status: 400 }
      );
    }

    // 모든 호차를 검색해서 해당 세션 찾기
    const lines = ['line-1', 'line-2'];
    let found = false;
    let updatedSeat = null;

    for (const lineId of lines) {
      for (let carNumber = 1; carNumber <= 10; carNumber++) {
        const seats = await getSeatsByCarKey(lineId, carNumber);
        const seatIndex = seats.findIndex((s) => s.sessionId === sessionId);

        if (seatIndex !== -1) {
          const seat = seats[seatIndex];

          // 하차역까지 남은 정거장 수 재계산
          const stops = calculateStops(lineId, currentStation, seat.exitStation);
          const minutes = estimateMinutes(stops);
          const urgency = getUrgency(stops);

          // 좌석 정보 업데이트
          seats[seatIndex] = {
            ...seat,
            lastKnownStation: currentStation,
            lastLocationUpdate: Date.now(),
            stopsUntilExit: stops,
            estimatedMinutes: minutes,
            urgency,
          };

          await setSeatsByCarKey(lineId, carNumber, seats);
          updatedSeat = seats[seatIndex];
          found = true;
          break;
        }
      }
      if (found) break;
    }

    if (!found) {
      return NextResponse.json({ error: 'Seat not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      data: {
        sessionId,
        lastKnownStation: currentStation,
        stopsUntilExit: updatedSeat?.stopsUntilExit,
        estimatedMinutes: updatedSeat?.estimatedMinutes,
        urgency: updatedSeat?.urgency,
      },
    });
  } catch (error) {
    console.error('PATCH /api/seats/[id]/location error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
