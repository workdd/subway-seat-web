// app/api/seats/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getSeatsByCarKey, setSeatsByCarKey } from '@/lib/redis';

// 지원하는 모든 노선
const ALL_LINES = ['line-1', 'line-2', 'line-3', 'line-4', 'line-5', 'line-6', 'line-7', 'line-8', 'line-arex'];

// 개별 좌석 정보 조회
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: sessionId } = await params;

    // 모든 노선/호차를 검색해서 해당 세션 찾기
    for (const lineId of ALL_LINES) {
      for (let carNumber = 1; carNumber <= 10; carNumber++) {
        const seats = await getSeatsByCarKey(lineId, carNumber);
        const seat = seats.find(s => s.sessionId === sessionId);

        if (seat) {
          return NextResponse.json({
            success: true,
            data: seat,
          });
        }
      }
    }

    return NextResponse.json(
      { error: 'Seat not found' },
      { status: 404 }
    );
  } catch (error) {
    console.error('GET /api/seats/[id] error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: sessionId } = await params;

    // 모든 노선/호차를 검색해서 해당 세션 찾기
    let found = false;

    for (const lineId of ALL_LINES) {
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
