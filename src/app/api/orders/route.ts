import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import {
  createSimulatedOrder,
  listAllOrders,
  listOrdersForUser,
  updateOrderStatus,
} from '@/lib/db';
import { OrderStatus } from '@/lib/types';

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ orders: [] });
  }
  const orders =
    user.role === 'admin'
      ? listAllOrders()
      : listOrdersForUser(user.id, user.email);
  return NextResponse.json({ orders });
}

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    const body = await req.json();

    const customerName = String(body.customerName || '').trim();
    const customerEmail = String(body.customerEmail || '').trim();
    const shippingAddress = String(body.shippingAddress || '').trim();
    const shippingCity = String(body.shippingCity || '').trim();
    const shippingNotes = String(body.shippingNotes || '').trim();
    const shippingMethod =
      body.shippingMethod === 'express' ? 'express' : 'asegurado';
    const couponCode = body.couponCode ? String(body.couponCode) : undefined;
    const cardNumber = String(body.cardNumber || '');
    const items = Array.isArray(body.items) ? body.items : [];

    if (!customerName || !customerEmail.includes('@') || !shippingAddress || !shippingCity) {
      return NextResponse.json(
        {
          ok: false,
          error: 'Completa nombre, correo válido, dirección y ciudad de entrega.',
        },
        { status: 400 }
      );
    }

    const result = createSimulatedOrder({
      userId: user?.id ?? null,
      customerName,
      customerEmail,
      shippingAddress,
      shippingCity,
      shippingNotes,
      shippingMethod,
      couponCode,
      cardNumber,
      items,
    });

    if (!result.ok) {
      return NextResponse.json({ ok: false, error: result.error }, { status: 400 });
    }

    return NextResponse.json({ ok: true, order: result.order });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al procesar el pago.';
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
    const orderId = Number(body.orderId);
    const status = String(body.status) as OrderStatus;
    const allowed: OrderStatus[] = [
      'pagado',
      'calibracion',
      'enviado',
      'entregado',
      'cancelado',
    ];
    if (!allowed.includes(status)) {
      return NextResponse.json(
        { ok: false, error: 'Estado de orden no válido.' },
        { status: 400 }
      );
    }

    const updated = updateOrderStatus(orderId, status);
    if (!updated) {
      return NextResponse.json(
        { ok: false, error: 'Orden no encontrada.' },
        { status: 404 }
      );
    }
    return NextResponse.json({ ok: true, order: updated });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al actualizar el pedido.';
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
