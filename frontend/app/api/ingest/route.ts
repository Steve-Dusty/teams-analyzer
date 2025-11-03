import { NextResponse } from 'next/server';
import { addMetric } from '@/lib/storage';
import { Metric } from '@/lib/types';

export async function POST(request: Request) {
  try {
    const metric: Metric = await request.json();

    // Validate required fields
    if (!metric.id || !metric.timestamp || !metric.project) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    addMetric(metric);

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to ingest metric' },
      { status: 500 }
    );
  }
}
