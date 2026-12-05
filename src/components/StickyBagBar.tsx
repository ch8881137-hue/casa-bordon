'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCart } from './CartProvider';
import { formatMoney } from '@/lib/format';

export function StickyBagBar() {
  const pathname = usePathname();
  const { totalCount, subtotalCents } = useCart();

  if (totalCount === 0 || pathname === '/checkout') {
    return null;
  }

  return (
    <aside className="sticky-bag" aria-label="Resumen rápido de compra">
      <div className="container sticky-bag__inner">
        <p className="num">
          {totalCount} {totalCount === 1 ? 'pieza seleccionada' : 'piezas seleccionadas'} en tu bolsa ({formatMoney(subtotalCents)})
        </p>
        <Link href="/checkout" className="sticky-bag__btn">
          Revisar bolsa y pagar
        </Link>
      </div>
    </aside>
  );
}
