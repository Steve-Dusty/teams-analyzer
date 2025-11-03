import { NextResponse } from 'next/server';

// Store active connections
const connections = new Set<ReadableStreamDefaultController>();

export function notifyClients(data: any) {
  const message = `data: ${JSON.stringify(data)}\n\n`;
  connections.forEach(controller => {
    try {
      controller.enqueue(new TextEncoder().encode(message));
    } catch (error) {
      connections.delete(controller);
    }
  });
}

export async function GET() {
  const stream = new ReadableStream({
    start(controller) {
      connections.add(controller);

      // Send initial connection message
      controller.enqueue(
        new TextEncoder().encode(`data: ${JSON.stringify({ type: 'connected' })}\n\n`)
      );
    },
    cancel() {
      connections.forEach(c => connections.delete(c));
    }
  });

  return new NextResponse(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  });
}
