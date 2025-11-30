// app/api/lines/route.ts
import { NextResponse } from 'next/server';
import { SUBWAY_LINES } from '@/lib/subwayData';

export async function GET() {
  return NextResponse.json({
    success: true,
    data: SUBWAY_LINES,
  });
}
