import { getWeeklyPulseData } from '@/lib/notion';
import { NextResponse } from 'next/server';

export const revalidate = 0; // No caching - always fresh

export async function GET() {
  try {
    const data = await getWeeklyPulseData();
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch data' },
      { status: 500 }
    );
  }
}
