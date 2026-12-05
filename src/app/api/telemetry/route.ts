import { NextRequest, NextResponse } from 'next/server';
import { logTelemetry } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const eventType = String(body.eventType || 'page_view');
    const summary = String(body.summary || 'Evento de cliente registrado');
    const metadata =
      typeof body.metadata === 'object' && body.metadata !== null ? body.metadata : {};

    logTelemetry(eventType, 'info', 'posthog', summary, metadata);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
