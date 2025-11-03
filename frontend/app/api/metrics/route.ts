import { NextResponse } from 'next/server';
import { getMetrics } from '@/lib/storage';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const project = searchParams.get('project');

    let metrics = getMetrics();

    if (project) {
      metrics = metrics.filter(m => m.project === project);
    }

    return NextResponse.json(metrics);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch metrics' },
      { status: 500 }
    );
  }
}
