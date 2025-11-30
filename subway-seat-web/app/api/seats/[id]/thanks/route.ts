// app/api/seats/[id]/thanks/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getSeatsByCarKey, setSeatsByCarKey } from '@/lib/redis';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: sessionId } = await params;

    const lines = ['line-1', 'line-2'];
    let found = false;
    let thanksCount = 0;

    for (const lineId of lines) {
      for (let carNumber = 1; carNumber <= 10; carNumber++) {
        const seats = await getSeatsByCarKey(lineId, carNumber);
        const seatIndex = seats.findIndex((s) => s.sessionId === sessionId);

        if (seatIndex !== -1) {
          const seat = seats[seatIndex];
          thanksCount = (seat.thanksCount || 0) + 1;

          seats[seatIndex] = {
            ...seat,
            thanksCount,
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

    return NextResponse.json({
      success: true,
      data: { thanksCount },
    });
  } catch (error) {
    console.error('POST /api/seats/[id]/thanks error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
