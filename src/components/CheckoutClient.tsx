'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { User } from '@/lib/types';
import { formatMoney } from '@/lib/format';
import { useCart } from './CartProvider';

export function CheckoutClient({ user }: { user: User | null }) {
  const router = useRouter();
  const { items, subtotalCents, updateQuantity, removeItem, clearCart, hydrated } =
    useCart();

  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [shippingAddress, setShippingAddress] = useState(
    user ? 'Av. Álvaro Obregón 184, Col. Roma Norte' : ''
  );
  const [shippingCity, setShippingCity] = useState(user ? 'Ciudad de México' : '');
  const [shippingNotes, setShippingNotes] = useState('');
  const [shippingMethod, setShippingMethod] = useState<'asegurado' | 'express'>(
    'asegurado'
  );
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponMessage, setCouponMessage] = useState('');

  const [cardNumber, setCardNumber] = useState('4242 4242 4242 4242');
  const [cardExpiry, setCardExpiry] = useState('08/29');
  const [cardCvc, setCardCvc] = useState('424');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!hydrated) {
    return (
      <div className="stock-card">
        <p>Cargando tu bolsa…</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="stock-card">
        <h2>Tu bolsa está vacía</h2>
        <p style={{ marginTop: 'var(--space-sm)', marginBottom: 'var(--space-lg)' }}>
          Agrega guitarras, micrófonos o consolas desde el catálogo para probar el flujo completo de compra simulada.
        </p>
        <Link href="/catalogo" className="btn">
          Ir al catálogo
        </Link>
      </div>
    );
  }

  let discountCents = 0;
  if (appliedCoupon === 'ESTUDIO10') {
    discountCents = Math.round(subtotalCents * 0.1);
  } else if (appliedCoupon === 'TALLER50') {
    discountCents = Math.min(subtotalCents, 5000);
  }

  const shippingCents = shippingMethod === 'express' ? 3500 : 0;
  const totalCents = Math.max(0, subtotalCents - discountCents + shippingCents);

  const handleApplyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    if (code === 'ESTUDIO10') {
      setAppliedCoupon('ESTUDIO10');
      setCouponMessage('Cupón ESTUDIO10 aplicado: 10% de descuento de estudio.');
    } else if (code === 'TALLER50') {
      setAppliedCoupon('TALLER50');
      setCouponMessage('Cupón TALLER50 aplicado: $50.00 USD de descuento.');
    } else {
      setAppliedCoupon(null);
      setCouponMessage('Código no válido. Prueba con ESTUDIO10 o TALLER50.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          customerEmail,
          shippingAddress,
          shippingCity,
          shippingNotes,
          shippingMethod,
          couponCode: appliedCoupon,
          cardNumber,
          items: items.map((x) => ({
            productId: x.productId,
            quantity: x.quantity,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error || 'No se pudo completar el cargo simulado.');
        setSubmitting(false);
        return;
      }

      clearCart();
      router.push(`/orden/${data.order.orderNumber}`);
      router.refresh();
    } catch {
      setErrorMsg('Error de red al conectar con el servidor de pagos.');
      setSubmitting(false);
    }
  };

  return (
    <div className="checkout-grid">
      {/* Left column: Bag items + Checkout form */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xl)' }}>
        <div className="stock-card">
          <h2 style={{ fontSize: 'var(--text-title)', marginBottom: 'var(--space-md)' }}>
            Instrumentos seleccionados
          </h2>
          <div className="atelier-table-wrap">
            <table className="atelier-table">
              <thead>
                <tr>
                  <th scope="col">Instrumento</th>
                  <th scope="col">Cantidad</th>
                  <th scope="col">Importe</th>
                  <th scope="col">Acción</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.productId}>
                    <td data-label="Instrumento">
                      <div>
                        <Link
                          href={`/instrumento/${item.slug}`}
                          className="link-slate"
                          style={{ minHeight: 'auto' }}
                        >
                          {item.name}
                        </Link>
                        <div className="pencilled">{formatMoney(item.priceCents)} c/u</div>
                      </div>
                    </td>
                    <td data-label="Cantidad">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <button
                          type="button"
                          className="btn--quiet btn--compact"
                          aria-label={`Disminuir cantidad de ${item.name}`}
                          onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                        >
                          −
                        </button>
                        <span className="num" style={{ minWidth: '24px', textAlign: 'center' }}>
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          className="btn--quiet btn--compact"
                          aria-label={`Aumentar cantidad de ${item.name}`}
                          disabled={item.quantity >= item.maxStock}
                          onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td data-label="Importe" className="num">
                      {formatMoney(item.priceCents * item.quantity)}
                    </td>
                    <td data-label="Acción">
                      <button
                        type="button"
                        className="link-slate"
                        style={{ fontSize: 'var(--text-sm)', minHeight: 'auto' }}
                        onClick={() => removeItem(item.productId)}
                      >
                        Quitar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="stock-card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
          <h2 style={{ fontSize: 'var(--text-title)' }}>Datos de despacho y pago simulado</h2>

          <div className="form-grid-2">
            <div className="field-group">
              <label htmlFor="chk-name" className="field-label">
                Nombre completo
              </label>
              <input
                id="chk-name"
                name="customerName"
                type="text"
                autoComplete="name"
                required
                className="field-input"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />
            </div>

            <div className="field-group">
              <label htmlFor="chk-email" className="field-label">
                Correo para recibo (Resend simulado)
              </label>
              <input
                id="chk-email"
                name="customerEmail"
                type="email"
                autoComplete="email"
                required
                className="field-input"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div className="field-group">
              <label htmlFor="chk-address" className="field-label">
                Calle, número y colonia
              </label>
              <input
                id="chk-address"
                name="shippingAddress"
                type="text"
                autoComplete="street-address"
                required
                className="field-input"
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
              />
            </div>

            <div className="field-group">
              <label htmlFor="chk-city" className="field-label">
                Ciudad y estado
              </label>
              <input
                id="chk-city"
                name="shippingCity"
                type="text"
                autoComplete="address-level2"
                required
                className="field-input"
                value={shippingCity}
                onChange={(e) => setShippingCity(e.target.value)}
              />
            </div>
          </div>

          <div className="field-group">
            <label htmlFor="chk-shipping-method" className="field-label">
              Modalidad de envío
            </label>
            <select
              id="chk-shipping-method"
              className="field-select"
              value={shippingMethod}
              onChange={(e) =>
                setShippingMethod(e.target.value as 'asegurado' | 'express')
              }
            >
              <option value="asegurado">
                Envío terrestre asegurado con control de humedad (Sin cargo)
              </option>
              <option value="express">
                Mensajería aérea prioritaria de estudio (+$35.00 USD)
              </option>
            </select>
          </div>

          <div className="field-group">
            <label htmlFor="chk-notes" className="field-label">
              Preferencia de ajuste en banco (opcional)
            </label>
            <input
              id="chk-notes"
              name="shippingNotes"
              type="text"
              className="field-input"
              placeholder="Ej. afinar medio tono abajo, calibre .011, entregar en caseta…"
              value={shippingNotes}
              onChange={(e) => setShippingNotes(e.target.value)}
            />
          </div>

          <div
            style={{
              padding: 'var(--space-md)',
              background: 'var(--color-paper-2)',
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--space-md)',
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 'var(--space-sm)' }}>
              <strong>Pasarela de tarjetas (modo sandbox)</strong>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-xs)' }}>
                <button
                  type="button"
                  className="btn--quiet btn--compact"
                  onClick={() => setCardNumber('4242 4242 4242 4242')}
                >
                  Tarjeta aprobada (4242)
                </button>
                <button
                  type="button"
                  className="btn--quiet btn--compact"
                  onClick={() => setCardNumber('4000 0000 0000 9995')}
                >
                  Tarjeta rechazada (9995)
                </button>
              </div>
            </div>

            <div className="field-group">
              <label htmlFor="chk-card" className="field-label">
                Número de tarjeta de prueba
              </label>
              <input
                id="chk-card"
                name="cardNumber"
                type="text"
                inputMode="numeric"
                required
                className="field-input num"
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value)}
              />
            </div>

            <div className="form-grid-2">
              <div className="field-group">
                <label htmlFor="chk-exp" className="field-label">
                  Vigencia (MM/AA)
                </label>
                <input
                  id="chk-exp"
                  name="cardExpiry"
                  type="text"
                  required
                  className="field-input num"
                  value={cardExpiry}
                  onChange={(e) => setCardExpiry(e.target.value)}
                />
              </div>

              <div className="field-group">
                <label htmlFor="chk-cvc" className="field-label">
                  Código CVC
                </label>
                <input
                  id="chk-cvc"
                  name="cardCvc"
                  type="text"
                  inputMode="numeric"
                  required
                  className="field-input num"
                  value={cardCvc}
                  onChange={(e) => setCardCvc(e.target.value)}
                />
              </div>
            </div>
          </div>

          {errorMsg ? (
            <p className="field-help field-help--error" role="alert">
              {errorMsg}
            </p>
          ) : null}

          <button
            type="submit"
            className="btn"
            disabled={submitting}
            aria-busy={submitting}
          >
            {submitting
              ? 'Procesando cargo en banco…'
              : `Confirmar y pagar ${formatMoney(totalCents)}`}
          </button>
        </form>
      </div>

      {/* Right column: Summary + Coupon */}
      <aside className="stock-card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
        <h2 style={{ fontSize: 'var(--text-title)' }}>Resumen de compra</h2>

        <div className="field-group">
          <label htmlFor="chk-coupon" className="field-label">
            Cupón de taller (prueba ESTUDIO10 o TALLER50)
          </label>
          <div style={{ display: 'flex', gap: 'var(--space-xs)' }}>
            <input
              id="chk-coupon"
              type="text"
              className="field-input"
              style={{ flex: 1, minWidth: 0 }}
              placeholder="ESTUDIO10"
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value)}
            />
            <button
              type="button"
              className="btn--quiet"
              onClick={handleApplyCoupon}
            >
              Aplicar
            </button>
          </div>
          <p className="field-help" aria-live="polite">
            {couponMessage}
          </p>
        </div>

        <dl className="spec-dl">
          <dt>Subtotal ({items.length} ref.)</dt>
          <dd className="num">{formatMoney(subtotalCents)}</dd>

          <dt>Descuento</dt>
          <dd className="num">
            {discountCents > 0 ? `-${formatMoney(discountCents)}` : '$0.00'}
          </dd>

          <dt>Envío asegurado</dt>
          <dd className="num">
            {shippingCents === 0 ? 'Sin cargo' : formatMoney(shippingCents)}
          </dd>

          <dt style={{ color: 'var(--color-ink)', fontWeight: 500 }}>Total a pagar</dt>
          <dd className="price-figure">{formatMoney(totalCents)}</dd>
        </dl>

        <p className="pencilled">
          Al confirmar la orden se descuenta el stock real en SQLite y se envía un recibo HTML a la bandeja simulada de Resend.
        </p>
      </aside>
    </div>
  );
}
