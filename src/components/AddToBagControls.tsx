'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Product } from '@/lib/types';
import { useCart } from './CartProvider';

export function AddToBagControls({ product }: { product: Product }) {
  const router = useRouter();
  const { addItem } = useCart();
  const [qty, setQty] = useState(1);
  const [feedback, setFeedback] = useState('');

  if (product.stock <= 0) {
    return (
      <div className="stock-card">
        <p className="pencilled">Esta pieza se encuentra agotada en el banco actual.</p>
      </div>
    );
  }

  const handleAdd = (goCheckout: boolean) => {
    addItem(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        brand: product.brand,
        priceCents: product.priceCents,
        imageUrl: product.imageUrl,
        maxStock: product.stock,
      },
      qty
    );
    if (goCheckout) {
      router.push('/checkout');
    } else {
      setFeedback(`Se agregaron ${qty} ${qty === 1 ? 'unidad' : 'unidades'} a tu bolsa.`);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', gap: 'var(--space-md)' }}>
        <div className="field-group">
          <label htmlFor="detail-qty" className="field-label">
            Cantidad (máx. {product.stock})
          </label>
          <select
            id="detail-qty"
            className="field-select"
            value={qty}
            onChange={(e) => setQty(Number(e.target.value))}
          >
            {Array.from({ length: product.stock }, (_, idx) => idx + 1).map((n) => (
              <option key={n} value={n}>
                {n} {n === 1 ? 'pieza' : 'piezas'}
              </option>
            ))}
          </select>
        </div>

        <button type="button" className="btn" onClick={() => handleAdd(false)}>
          Agregar a la bolsa
        </button>

        <button type="button" className="btn--quiet" onClick={() => handleAdd(true)}>
          Comprar ahora
        </button>
      </div>

      <p className="field-help field-help--success" aria-live="polite">
        {feedback}
      </p>
    </div>
  );
}
