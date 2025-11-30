// app/api/seats/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { redis, getSeatsByCarKey, setSeatsByCarKey } from '@/lib/redis';
import {
  getStation,
  calculateStops,
  estimateMinutes,
  getUrgency
} from '@/lib/subwayData';
import { CreateSeatRequest, SeatInfo } from '@/lib/types';
import { v4 as uuidv4 } from 'uuid';

export async function POST(request: NextRequest) {
  try {
    const body: CreateSeatRequest = await request.json();
    const { lineId, direction, carNumber, seatPosition, currentStation, exitStation } = body;

    // Validation
    if (!lineId || !direction || !carNumber || !seatPosition || !currentStation || !exitStation) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    if (carNumber < 1 || carNumber > 10) {
      return NextResponse.json(
        { error: 'Invalid car number (1-10)' },
        { status: 400 }
      );
    }

    // 정거장 수 계산 (방향 포함)
    const stops = calculateStops(lineId, currentStation, exitStation, direction);
    const minutes = estimateMinutes(stops);
    const urgency = getUrgency(stops);
    const exitStationData = getStation(lineId, exitStation);

    // 좌석 정보 생성
    const seat: SeatInfo = {
      sessionId: uuidv4(),
      lineId,
      direction,
      carNumber,
      seatPosition,
      currentStation,
      exitStation,
      exitStationName: exitStationData?.name || 'Unknown',
      stopsUntilExit: stops,
      estimatedMinutes: minutes,
      urgency,
      createdAt: Date.now(),
      expiresAt: Date.now() + 2 * 60 * 60 * 1000, // 2시간
      thanksCount: 0,
    };

    // Redis에 저장
    const seats = await getSeatsByCarKey(lineId, carNumber);
    seats.push(seat);
    await setSeatsByCarKey(lineId, carNumber, seats);

    return NextResponse.json({
      success: true,
      data: {
        sessionId: seat.sessionId,
        stopsUntilExit: stops,
        estimatedMinutes: minutes,
        expiresAt: seat.expiresAt,
      },
    });
  } catch (error) {
    console.error('POST /api/seats error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const lineId = searchParams.get('lineId');
    const carNumber = searchParams.get('carNumber');
    const direction = searchParams.get('direction') as 'inner' | 'outer' | 'up' | 'down' | null;

    if (!lineId || !carNumber) {
      return NextResponse.json(
        { error: 'Missing lineId or carNumber' },
        { status: 400 }
      );
    }

    const seats = await getSeatsByCarKey(lineId, parseInt(carNumber));

    // 만료된 좌석 필터링
    const now = Date.now();
    let validSeats = seats.filter(seat => seat.expiresAt > now);

    // 방향 필터링 (선택적)
    if (direction) {
      validSeats = validSeats.filter(seat => seat.direction === direction);
    }

    // Redis 업데이트 (만료된 것 제거)
    const allValidSeats = seats.filter(seat => seat.expiresAt > now);
    if (allValidSeats.length !== seats.length) {
      await setSeatsByCarKey(lineId, parseInt(carNumber), allValidSeats);
    }

    return NextResponse.json({
      success: true,
      data: {
        lineId,
        carNumber: parseInt(carNumber),
        direction,
        seats: validSeats,
        totalSeats: validSeats.length,
        updatedAt: Date.now(),
      },
    });
  } catch (error) {
    console.error('GET /api/seats error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
