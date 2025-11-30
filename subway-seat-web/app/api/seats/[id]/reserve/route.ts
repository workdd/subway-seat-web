// app/api/seats/[id]/reserve/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getSeatsByCarKey, setSeatsByCarKey } from '@/lib/redis';
import { v4 as uuidv4 } from 'uuid';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: sessionId } = await params;

    // 예약자 ID 생성 (실제로는 쿠키나 세션에서 가져와야 함)
    const reserverId = request.headers.get('x-reserver-id') || uuidv4();

    const lines = ['line-1', 'line-2'];
    let found = false;
    let alreadyReserved = false;

    for (const lineId of lines) {
      for (let carNumber = 1; carNumber <= 10; carNumber++) {
        const seats = await getSeatsByCarKey(lineId, carNumber);
        const seatIndex = seats.findIndex((s) => s.sessionId === sessionId);

        if (seatIndex !== -1) {
          const seat = seats[seatIndex];

          // 이미 예약된 경우
          if (seat.reservedBy) {
            alreadyReserved = true;
            found = true;
            break;
          }

          // 예약 처리
          seats[seatIndex] = {
            ...seat,
            reservedBy: reserverId,
            reservedAt: Date.now(),
          };

          await setSeatsByCarKey(lineId, carNumber, seats);
          found = true;
          break;
        }
      }
      if (found) break;
    }

    if (!found) {
      return NextResponse.json({ error: 'Seat not found' }, { status: 404 });
    }

    if (alreadyReserved) {
      return NextResponse.json(
        { error: 'Seat already reserved' },
        { status: 409 }
      );
    }

    return NextResponse.json({
      success: true,
      data: { reserverId },
    });
  } catch (error) {
    console.error('POST /api/seats/[id]/reserve error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// 예약 취소
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: sessionId } = await params;

    const lines = ['line-1', 'line-2'];
    let found = false;

    for (const lineId of lines) {
      for (let carNumber = 1; carNumber <= 10; carNumber++) {
        const seats = await getSeatsByCarKey(lineId, carNumber);
        const seatIndex = seats.findIndex((s) => s.sessionId === sessionId);

        if (seatIndex !== -1) {
          seats[seatIndex] = {
            ...seats[seatIndex],
            reservedBy: undefined,
            reservedAt: undefined,
          };

          await setSeatsByCarKey(lineId, carNumber, seats);
          found = true;
          break;
        }
      }
      if (found) break;
    }

    if (!found) {
      return NextResponse.json({ error: 'Seat not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DELETE /api/seats/[id]/reserve error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
