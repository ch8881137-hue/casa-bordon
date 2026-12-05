'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { ShoppingBag, Trash2, X } from 'lucide-react';
import { useCart } from './CartProvider';
import { formatMoney } from '@/lib/format';

export function CartDrawer() {
  const {
    items,
    totalCount,
    subtotalCents,
    drawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
  } = useCart();

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDrawer();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerOpen, closeDrawer]);

  if (!drawerOpen) return null;

  return (
    <div className="drawer-backdrop" onClick={closeDrawer} role="presentation">
      <aside
        className="cart-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Tu bolsa de instrumentos"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="cart-drawer__head">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <ShoppingBag size={20} />
            <strong>Tu Bolsa ({totalCount})</strong>
          </div>
          <button
            type="button"
            className="icon-close-btn"
            onClick={closeDrawer}
            aria-label="Cerrar bolsa"
          >
            <X size={20} />
          </button>
        </div>

        <div className="cart-drawer__promo">
          <span>Envío térmico asegurado incluido · Usa el cupón <strong>ESTUDIO10</strong> al pagar</span>
        </div>

        <div className="cart-drawer__body">
          {items.length === 0 ? (
            <div className="cart-drawer__empty">
              <p>Tu bolsa está vacía por ahora.</p>
              <Link href="/catalogo" className="gold-btn" onClick={closeDrawer}>
                Explorar instrumentos
              </Link>
            </div>
          ) : (
            <ul className="cart-drawer__list">
              {items.map((item) => (
                <li key={item.productId} className="cart-drawer__item">
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="cart-drawer__thumb"
                  />
                  <div className="cart-drawer__info">
                    <Link
                      href={`/instrumento/${item.slug}`}
                      className="cart-drawer__title"
                      onClick={closeDrawer}
                    >
                      {item.name}
                    </Link>
                    <span className="cart-drawer__brand">{item.brand}</span>
                    <div className="cart-drawer__row">
                      <div className="qty-stepper">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                          aria-label="Menos"
                        >
                          −
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          type="button"
                          disabled={item.quantity >= item.maxStock}
                          onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                          aria-label="Más"
                        >
                          +
                        </button>
                      </div>
                      <strong className="num">
                        {formatMoney(item.priceCents * item.quantity)}
                      </strong>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="cart-drawer__remove"
                    onClick={() => removeItem(item.productId)}
                    aria-label={`Quitar ${item.name}`}
                  >
                    <Trash2 size={16} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 ? (
          <div className="cart-drawer__foot">
            <div className="cart-drawer__subtotal">
              <span>Subtotal estimado</span>
              <strong className="num">{formatMoney(subtotalCents)}</strong>
            </div>
            <Link
              href="/checkout"
              className="gold-btn gold-btn--block"
              onClick={closeDrawer}
            >
              Ir a caja y pagar ahora
            </Link>
          </div>
        ) : null}
      </aside>
    </div>
  );
}
