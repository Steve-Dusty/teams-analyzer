import { NextResponse } from 'next/server';
import { addMetrics, clearMetrics } from '@/lib/storage';
import { generateHistoricalData } from '@/lib/data-generator';
import { DEMO_TEAMS } from '@/lib/constants';

export async function POST() {
  try {
    // Clear existing data
    clearMetrics();

    // Generate 7 days of historical data
    const historicalData = generateHistoricalData(DEMO_TEAMS, 7);

    // Add to storage
    addMetrics(historicalData);

    return NextResponse.json({
      success: true,
      count: historicalData.length
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to seed data' },
      { status: 500 }
    );
  }
}
