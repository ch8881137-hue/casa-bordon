import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getOrderByNumber } from '@/lib/db';
import { formatMoney, formatShortDate, orderStatusLabel } from '@/lib/format';

export const dynamic = 'force-dynamic';

export default async function OrderReceiptPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;
  const order = getOrderByNumber(orderNumber);

  if (!order) {
    notFound();
  }

  return (
    <section className="page-shell">
      <div className="container">
        <div className="page-header">
          <div>
            <h1>Orden {order.orderNumber} confirmada</h1>
            <p className="lead" style={{ marginTop: 'var(--space-sm)' }}>
              Recibimos tu pago simulado y registramos la orden en el banco de calibración.
            </p>
          </div>
          <span className="status-chip status-chip--ok">
            {orderStatusLabel(order.status)}
          </span>
        </div>

        <div className="checkout-grid">
          <div className="stock-card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
            <h2 style={{ fontSize: 'var(--text-title)' }}>Desglose de instrumentos</h2>

            <div className="atelier-table-wrap">
              <table className="atelier-table">
                <thead>
                  <tr>
                    <th scope="col">Instrumento</th>
                    <th scope="col">Cantidad</th>
                    <th scope="col">Precio unitario</th>
                    <th scope="col">Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items.map((item) => (
                    <tr key={item.id}>
                      <td data-label="Instrumento">{item.productName}</td>
                      <td data-label="Cantidad" className="num">
                        {item.quantity}
                      </td>
                      <td data-label="Unitario" className="num">
                        {formatMoney(item.unitPriceCents)}
                      </td>
                      <td data-label="Subtotal" className="num">
                        {formatMoney(item.unitPriceCents * item.quantity)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <dl className="spec-dl">
              <dt>Subtotal</dt>
              <dd className="num">{formatMoney(order.subtotalCents)}</dd>

              {order.discountCents > 0 ? (
                <>
                  <dt>Descuento ({order.couponCode})</dt>
                  <dd className="num">-{formatMoney(order.discountCents)}</dd>
                </>
              ) : null}

              <dt>Envío ({order.shippingMethod})</dt>
              <dd className="num">
                {order.shippingCents === 0
                  ? 'Sin cargo'
                  : formatMoney(order.shippingCents)}
              </dd>

              <dt style={{ color: 'var(--color-ink)' }}>Total pagado</dt>
              <dd className="price-figure">{formatMoney(order.totalCents)}</dd>
            </dl>
          </div>

          <aside className="stock-card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
            <h2 style={{ fontSize: 'var(--text-title)' }}>Comprobante y envío</h2>

            <dl className="spec-dl">
              <dt>Cliente</dt>
              <dd>{order.customerName}</dd>

              <dt>Correo</dt>
              <dd>{order.customerEmail}</dd>

              <dt>Dirección</dt>
              <dd>
                {order.shippingAddress}, {order.shippingCity}
              </dd>

              <dt>Método de pago</dt>
              <dd className="num">
                {order.paymentBrand} terminación {order.paymentLast4}
              </dd>

              <dt>Referencia pasarela</dt>
              <dd className="num">{order.paymentRef}</dd>

              <dt>Fecha</dt>
              <dd>{formatShortDate(order.createdAt)}</dd>
            </dl>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-md)' }}>
              <Link href="/correos" className="btn">
                Ver recibo en bandeja Resend
              </Link>
              <Link href="/catalogo" className="btn--quiet">
                Seguir explorando
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
