import fs from 'node:fs/promises';
import path from 'node:path';
import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { logTelemetry } from '@/lib/db';

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json(
      { ok: false, error: 'Solo el administrador puede subir archivos al bucket.' },
      { status: 403 }
    );
  }

  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file || file.size === 0) {
      return NextResponse.json(
        { ok: false, error: 'Selecciona una imagen válida para subir.' },
        { status: 400 }
      );
    }

    const ext = path.extname(file.name).toLowerCase() || '.jpg';
    const safeExt = ['.jpg', '.jpeg', '.png', '.webp'].includes(ext) ? ext : '.jpg';
    const fileName = `instrumento-${Date.now()}${safeExt}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    // In serverless read-only environments (e.g. Vercel), return a data URI so tests work without external S3 keys
    if (process.env.VERCEL) {
      const mime = file.type || 'image/jpeg';
      const dataUrl = `data:${mime};base64,${buffer.toString('base64')}`;
      logTelemetry(
        'object_uploaded',
        'info',
        'r2-storage',
        `Imagen procesada en memoria serverless (${Math.round(file.size / 1024)} KB)`,
        { sizeBytes: file.size }
      );
      return NextResponse.json({ ok: true, url: dataUrl });
    }

    const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
    await fs.mkdir(uploadsDir, { recursive: true });
    await fs.writeFile(path.join(uploadsDir, fileName), buffer);

    const publicUrl = `/uploads/${fileName}`;
    logTelemetry(
      'object_uploaded',
      'info',
      'r2-storage',
      `Imagen guardada en bucket local simulado: ${fileName} (${Math.round(file.size / 1024)} KB)`,
      { url: publicUrl, sizeBytes: file.size }
    );

    return NextResponse.json({ ok: true, url: publicUrl });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al almacenar la imagen.';
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
