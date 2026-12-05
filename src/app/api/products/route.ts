import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import {
  createProduct,
  listProducts,
  updateProductStockAndPrice,
} from '@/lib/db';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get('category') || undefined;
  const search = searchParams.get('search') || undefined;
  const products = listProducts({ category, search });
  return NextResponse.json({ products });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json(
      { ok: false, error: 'Se requiere sesión de administrador del taller.' },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const name = String(body.name || '').trim();
    const brand = String(body.brand || 'Casa Bordón').trim();
    const category = String(body.category || 'cuerdas');
    const priceUsd = Number(body.priceUsd || 0);
    const stock = Number(body.stock ?? 1);
    const origin = String(body.origin || 'Taller Ciudad de México').trim();
    const shortDesc = String(body.shortDesc || '').trim();
    const description = String(body.description || shortDesc).trim();
    const imageUrl =
      String(body.imageUrl || '').trim() ||
      '/images/catalog/man-playing-an-acoustic-brazilian-guitar-violao-on-marco-zer-1920.jpg';

    if (!name || priceUsd <= 0 || !shortDesc) {
      return NextResponse.json(
        { ok: false, error: 'Completa nombre, descripción breve y precio mayor a cero.' },
        { status: 400 }
      );
    }

    const specs = Array.isArray(body.specs) && body.specs.length > 0
      ? body.specs
      : [
          { label: 'Origen', value: origin },
          { label: 'Revisión', value: 'Calibrado en banco antes de envío' },
        ];

    const created = createProduct({
      name,
      brand,
      category,
      priceCents: Math.round(priceUsd * 100),
      stock: Math.max(0, Math.floor(stock)),
      origin,
      shortDesc,
      description,
      imageUrl,
      specs,
    });

    return NextResponse.json({ ok: true, product: created });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'No se pudo guardar el instrumento.';
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json(
      { ok: false, error: 'Se requiere sesión de administrador del taller.' },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const productId = Number(body.productId);
    const stock = body.stock !== undefined ? Number(body.stock) : undefined;
    const priceCents =
      body.priceUsd !== undefined ? Math.round(Number(body.priceUsd) * 100) : undefined;

    const updated = updateProductStockAndPrice(productId, { stock, priceCents });
    if (!updated) {
      return NextResponse.json(
        { ok: false, error: 'Instrumento no encontrado.' },
        { status: 404 }
      );
    }
    return NextResponse.json({ ok: true, product: updated });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al actualizar inventario.';
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
